// Cinematic Donghua / Anime Procedural Web Audio Engine
// Uses a shared DynamicsCompressor master bus, pre-baked stereo temple-hall
// ConvolverNode reverb send, pre-baked pink-tinted noise buffer (zero GC),
// Japanese Yo pentatonic consonance, and layered sub-bass / taiko / gong synthesis.

export type SlashSoundStyle = 'katana' | 'yari' | 'bell' | 'kagune';
export type ShootSoundStyle = 'ofuda' | 'shuriken' | 'bow' | 'beam' | 'blade';
export type PetSoundKind = 'bijudama' | 'wyvern' | 'dragon' | 'phoenix' | 'heavy' | 'light';

// Japanese Yo / bright pentatonic frequencies across 3 octaves (always harmonically consonant!)
const PENTATONIC_HZ = [
  293.66, // D4
  329.63, // E4
  392.0,  // G4
  440.0,  // A4
  493.88, // B4
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  987.77, // B5
  1174.66, // D6
  1318.51, // E6
  1567.98, // G6
  1760.0, // A6
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  public muted = false;

  private isMobile = false;
  private activeVoices = 0;
  private maxVoices = 34;
  private lastPlayed: Record<string, number> = {};

  // Dopamine escalation state (streak pitch climbing!)
  private pickupChain = 0;
  private lastPickupMs = 0;
  private killChain = 0;
  private lastKillMs = 0;
  private hitChain = 0;
  private lastHitMs = 0;

  public setMobileMode(mobile: boolean) {
    this.isMobile = mobile;
    this.maxVoices = mobile ? 24 : 34;
    if (this.ctx && this.reverbGain) {
      this.reverbGain.gain.setValueAtTime(mobile ? 0.28 : 0.42, this.ctx.currentTime);
    }
  }

  public unlock() {
    if (this.muted) return;
    if (typeof navigator !== 'undefined' && 'userActivation' in navigator) {
      const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
      if (ua && !ua.hasBeenActive) return;
    }
    if (!this.ctx && typeof window !== 'undefined') {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-14, ctx.currentTime);
      comp.knee.setValueAtTime(18, ctx.currentTime);
      comp.ratio.setValueAtTime(5.2, ctx.currentTime);
      comp.attack.setValueAtTime(0.003, ctx.currentTime);
      comp.release.setValueAtTime(0.16, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.92, ctx.currentTime);

      // Shared synthetic stereo hall reverb for grand anime/donghua atmosphere
      const rev = ctx.createConvolver();
      rev.buffer = this.buildHallImpulse(ctx);
      const revGain = ctx.createGain();
      revGain.gain.setValueAtTime(this.isMobile ? 0.28 : 0.42, ctx.currentTime);
      rev.connect(revGain);
      revGain.connect(comp);

      comp.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.compressor = comp;
      this.masterGain = master;
      this.reverbNode = rev;
      this.reverbGain = revGain;
      this.noiseBuffer = this.buildNoiseBuffer(ctx);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.55);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Warm pink-tinted noise so whooshes, flames & thunder feel rich, never harsh hiss
    let b0 = 0;
    let b1 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.86 * b0 + white * 0.14;
      b1 = 0.62 * b1 + white * 0.38;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + white * 0.32) * 0.82));
    }
    return buffer;
  }

  private buildHallImpulse(ctx: AudioContext): AudioBuffer {
    // Lightweight ~1.1s stereo velvet-smoothed shrine-hall impulse response
    const duration = this.isMobile ? 0.85 : 1.2;
    const length = Math.floor(ctx.sampleRate * duration);
    const ir = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Soft early bloom + smooth exponential decay
        const env = (t < 0.015 ? t / 0.015 : 1) * Math.pow(1 - t, 2.75);
        const white = Math.random() * 2 - 1;
        // Progressive low-pass darkening mimics real wooden shrine/stone arena acoustics
        const alpha = 0.28 * (1 - t * 0.65) + 0.06;
        lp += (white - lp) * alpha;
        data[i] = lp * env * 0.68;
      }
    }
    return ir;
  }

  private canPlay(key: string, cooldownMs: number): boolean {
    if (this.muted || !this.ctx || !this.compressor || this.activeVoices >= this.maxVoices) return false;
    const now = performance.now();
    const prev = this.lastPlayed[key] ?? 0;
    if (now - prev < cooldownMs) return false;
    this.lastPlayed[key] = now;
    return true;
  }

  private routeOutput(node: AudioNode, ctx: AudioContext, reverbAmt: number) {
    if (!this.compressor) return;
    node.connect(this.compressor);
    if (reverbAmt > 0.01 && this.reverbNode) {
      const send = ctx.createGain();
      send.gain.setValueAtTime(Math.min(1, reverbAmt), ctx.currentTime);
      node.connect(send);
      send.connect(this.reverbNode);
      // Disconnect send once caller stops by attaching a cleanup helper on node stop
      (node as unknown as { __send?: GainNode }).__send = send;
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume = 0.08,
    delay = 0,
    attack = 0.004,
    reverb = 0
  ) {
    const ctx = this.ctx;
    const out = this.compressor;
    if (this.muted || !ctx || !out || this.activeVoices >= this.maxVoices) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    this.activeVoices++;
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(28, freqStart), start);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(28, freqEnd), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + Math.min(attack, duration * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    this.routeOutput(gain, ctx, reverb);
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      const send = (gain as unknown as { __send?: GainNode }).__send;
      if (send) {
        send.disconnect();
        delete (gain as unknown as { __send?: GainNode }).__send;
      }
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  private playNoise(
    duration: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    q = 1.6,
    volume = 0.06,
    delay = 0,
    reverb = 0
  ) {
    const ctx = this.ctx;
    const out = this.compressor;
    const buf = this.noiseBuffer;
    if (this.muted || !ctx || !out || !buf || this.activeVoices >= this.maxVoices) return;
    const start = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, start);
    filter.frequency.setValueAtTime(Math.max(55, freqStart), start);
    if (freqEnd !== freqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(55, freqEnd), start + duration);
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    this.activeVoices++;
    src.connect(filter);
    filter.connect(gain);
    this.routeOutput(gain, ctx, reverb);
    src.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      const send = (gain as unknown as { __send?: GainNode }).__send;
      if (send) {
        send.disconnect();
        delete (gain as unknown as { __send?: GainNode }).__send;
      }
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    src.start(start, Math.random() * 0.14);
    src.stop(start + duration + 0.03);
  }

  // --- Reusable Grand Cinematic Primitives ---

  private playSubBoom(fStart = 128, fEnd = 34, dur = 0.45, vol = 0.14, delay = 0, reverb = 0.25) {
    this.playTone(fStart, fEnd, dur, 'sine', vol, delay, 0.006, reverb * 0.6);
    this.playTone(fStart * 0.92, fEnd * 1.15, dur * 0.68, 'triangle', vol * 0.48, delay, 0.004, reverb);
  }

  private playTaiko(baseHz = 92, vol = 0.14, delay = 0, reverb = 0.45) {
    // Deep skin thump + resonant wooden body + crisp bachi stick snap
    this.playTone(baseHz * 1.45, baseHz * 0.56, 0.34, 'triangle', vol, delay, 0.004, reverb);
    this.playTone(baseHz * 0.96, baseHz * 0.42, 0.48, 'sine', vol * 0.95, delay, 0.005, reverb * 0.5);
    this.playNoise(0.085, 'lowpass', 950, 220, 1.1, vol * 0.62, delay, reverb * 0.6);
  }

  private playGong(baseHz = 146.83, dur = 1.25, vol = 0.068, delay = 0) {
    // Shimmering bronze Japanese temple gong with inharmonic bell partials
    this.playTone(baseHz, baseHz * 0.985, dur, 'sine', vol, delay, 0.012, 0.78);
    this.playTone(baseHz * 1.41, baseHz * 1.39, dur * 0.85, 'triangle', vol * 0.52, delay, 0.01, 0.82);
    this.playTone(baseHz * 2.13, baseHz * 2.08, dur * 0.68, 'sine', vol * 0.34, delay + 0.01, 0.008, 0.85);
    this.playNoise(dur * 0.55, 'bandpass', baseHz * 4.2, baseHz * 1.4, 2.2, vol * 0.45, delay, 0.75);
  }

  private playChord(
    notes: number[],
    duration: number,
    type: OscillatorType,
    volume: number,
    stagger = 0.04,
    delay = 0,
    reverb = 0.55
  ) {
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.01, duration, type, volume, delay + i * stagger, 0.01, reverb);
    });
  }

  // --- Combat & Weapon VFX ---

  public slash(pitchVar = 1, style: SlashSoundStyle = 'katana') {
    if (!this.canPlay(`slash_${style}`, style === 'bell' ? 90 : 54)) return;
    if (style === 'bell') {
      // Cathedral bronze chime + resonant shrine overtone
      const base = 440 * pitchVar;
      this.playTone(base, base * 0.992, 0.42, 'sine', 0.085, 0, 0.005, 0.55);
      this.playTone(base * 2.005, base * 1.99, 0.3, 'triangle', 0.045, 0, 0.004, 0.52);
      this.playTone(base * 2.98, base * 2.95, 0.22, 'sine', 0.026, 0.01, 0.004, 0.6);
      return;
    }
    if (style === 'yari') {
      // High-velocity spear snap + sonic air tear + deep shaft thump
      this.playNoise(0.115, 'bandpass', 2700 * pitchVar, 680 * pitchVar, 2.0, 0.088, 0, 0.24);
      this.playTone(980 * pitchVar, 200 * pitchVar, 0.1, 'triangle', 0.056, 0, 0.003, 0.18);
      this.playTone(170 * pitchVar, 70, 0.09, 'sine', 0.052, 0, 0.003, 0.12);
      return;
    }
    if (style === 'kagune') {
      // Menacing bio-whip crack + low sub-growl
      this.playNoise(0.13, 'bandpass', 1950 * pitchVar, 360 * pitchVar, 2.8, 0.098, 0, 0.28);
      this.playTone(320 * pitchVar, 68, 0.16, 'sawtooth', 0.06, 0, 0.004, 0.22);
      this.playTone(1240 * pitchVar, 290 * pitchVar, 0.07, 'square', 0.028, 0, 0.003, 0.18);
      return;
    }
    // Crisp Donghua katana air-cut + shimmering steel sing + subtle low wind punch
    this.playNoise(0.115, 'bandpass', 2100 * pitchVar, 490 * pitchVar, 1.35, 0.078, 0, 0.22);
    this.playTone(680 * pitchVar, 180 * pitchVar, 0.105, 'sawtooth', 0.036, 0, 0.003, 0.15);
    this.playTone(1780 * pitchVar, 960 * pitchVar, 0.08, 'sine', 0.028, 0, 0.003, 0.26);
    this.playTone(155 * pitchVar, 62, 0.075, 'triangle', 0.038, 0, 0.003, 0.1);
  }

  public shoot(pitchVar = 1, style: ShootSoundStyle = 'ofuda') {
    if (!this.canPlay(`shoot_${style}`, 50)) return;
    if (style === 'beam') {
      // Grand crystalline beam charge + piercing harmonic sweep + hall bloom
      this.playNoise(0.3, 'bandpass', 1100 * pitchVar, 3800 * pitchVar, 2.2, 0.078, 0, 0.42);
      this.playTone(196 * pitchVar, 784 * pitchVar, 0.16, 'sawtooth', 0.048, 0, 0.006, 0.35);
      this.playTone(1174.66 * pitchVar, 440 * pitchVar, 0.36, 'triangle', 0.064, 0.025, 0.006, 0.5);
      this.playSubBoom(160, 62, 0.2, 0.065, 0.02, 0.2);
      return;
    }
    if (style === 'bow') {
      // Taut bowstring pluck + whistling arrow air release
      this.playTone(460 * pitchVar, 155 * pitchVar, 0.11, 'triangle', 0.066, 0, 0.003, 0.2);
      this.playNoise(0.1, 'highpass', 1500 * pitchVar, 3600 * pitchVar, 1.3, 0.052, 0, 0.18);
      return;
    }
    if (style === 'shuriken') {
      // Razor metallic flick zip + high steel glint
      this.playNoise(0.065, 'bandpass', 3400 * pitchVar, 1300 * pitchVar, 2.6, 0.058, 0, 0.14);
      this.playTone(1580 * pitchVar, 520 * pitchVar, 0.075, 'sine', 0.042, 0, 0.003, 0.18);
      return;
    }
    if (style === 'blade') {
      // Gate of Babylon golden shimmer launch
      this.playTone(987.77 * pitchVar, 1567.98 * pitchVar, 0.11, 'triangle', 0.048, 0, 0.004, 0.32);
      this.playTone(1479.98 * pitchVar, 1975.53 * pitchVar, 0.09, 'sine', 0.032, 0.015, 0.004, 0.35);
      this.playNoise(0.07, 'highpass', 2400, 1200, 1.2, 0.042, 0, 0.2);
      return;
    }
    // Ofuda silky paper flutter + sacred spirit chime
    this.playNoise(0.075, 'bandpass', 2200 * pitchVar, 980 * pitchVar, 1.8, 0.044, 0, 0.18);
    this.playTone(783.99 * pitchVar, 587.33 * pitchVar, 0.095, 'sine', 0.044, 0, 0.004, 0.25);
  }

  public thunder() {
    if (!this.canPlay('thunder', 95)) return;
    // Sky-splitting crack + rolling low rumble + huge hall echo
    this.playNoise(0.46, 'lowpass', 3200, 140, 0.9, 0.145, 0, 0.65);
    this.playSubBoom(155, 34, 0.52, 0.135, 0, 0.45);
    this.playTone(2150, 380, 0.095, 'square', 0.038, 0, 0.002, 0.4);
    this.playTone(135, 42, 0.42, 'sawtooth', 0.075, 0.02, 0.006, 0.5);
  }

  public meteorImpact() {
    if (!this.canPlay('meteor', 85)) return;
    // Seismic crater slam + molten roar + bright shatter glint
    this.playSubBoom(195, 36, 0.48, 0.15, 0, 0.55);
    this.playNoise(0.42, 'lowpass', 1800, 110, 1.1, 0.135, 0, 0.6);
    this.playTone(1318.51, 520, 0.22, 'sine', 0.044, 0.01, 0.004, 0.45);
  }

  public sakuraBurst() {
    if (!this.canPlay('sakura', 110)) return;
    // Luminous Donghua koto/harp flourish + silk wind shimmer in temple hall
    const chord = [587.33, 783.99, 987.77, 1174.66, 1567.98];
    this.playChord(chord, 0.42, 'sine', 0.044, 0.032, 0, 0.68);
    this.playNoise(0.28, 'bandpass', 3100, 1200, 1.4, 0.046, 0, 0.52);
    this.playSubBoom(196, 98, 0.24, 0.06, 0, 0.25);
  }

  public voidImplode() {
    if (!this.canPlay('void', 130)) return;
    // Dramatic gravity suck -> singularity snap -> deep cosmic rumble
    this.playTone(64, 240, 0.2, 'sine', 0.088, 0, 0.008, 0.4);
    this.playNoise(0.38, 'bandpass', 220, 2400, 2.4, 0.075, 0.04, 0.58);
    this.playSubBoom(240, 32, 0.58, 0.15, 0.09, 0.72);
    this.playTone(290, 48, 0.46, 'sawtooth', 0.072, 0.08, 0.006, 0.62);
  }

  public hit(isCrit: boolean) {
    const now = performance.now();
    if (now - this.lastHitMs < 420) this.hitChain = Math.min(10, this.hitChain + 1);
    else this.hitChain = 0;
    this.lastHitMs = now;

    if (!this.canPlay(isCrit ? 'crit' : 'hit', isCrit ? 48 : 42)) return;

    if (isCrit) {
      // High-impact anime CRIT: punchy sub-thump + steel spark + star chime + subtle hall ring
      const rise = 1 + Math.min(0.28, this.hitChain * 0.024);
      this.playSubBoom(178, 46, 0.2, 0.12, 0, 0.18);
      this.playNoise(0.065, 'highpass', 1700, 3800, 1.5, 0.074, 0, 0.22);
      this.playTone(1174.66 * rise, 1567.98 * rise, 0.16, 'sine', 0.065, 0, 0.003, 0.34);
      this.playTone(1760 * rise, 987.77 * rise, 0.11, 'square', 0.024, 0, 0.003, 0.24);
    } else {
      const jitter = 0.94 + Math.random() * 0.12;
      this.playTone(240 * jitter, 82 * jitter, 0.065, 'triangle', 0.06, 0, 0.003, 0.05);
      this.playNoise(0.036, 'bandpass', 1450 * jitter, 600, 1.5, 0.036, 0, 0.06);
    }
  }

  public kill(combo = 0) {
    const now = performance.now();
    if (now - this.lastKillMs < 650) this.killChain = Math.min(PENTATONIC_HZ.length - 1, this.killChain + 1);
    else this.killChain = 0;
    this.lastKillMs = now;

    if (!this.canPlay('kill', 42)) return;

    const idx = Math.min(PENTATONIC_HZ.length - 1, Math.max(0, 2 + (this.killChain % 10)));
    const hz = PENTATONIC_HZ[idx];
    this.playTone(hz * 0.95, hz * 1.12, 0.12, 'sine', 0.056, 0, 0.003, 0.22);
    this.playTone(190, 60, 0.085, 'triangle', 0.048, 0, 0.003, 0.08);

    if (combo > 0 && combo % 10 === 0) {
      this.playTone(1174.66, 1174.66, 0.3, 'sine', 0.062, 0, 0.004, 0.48);
      this.playTone(1567.98, 1760, 0.28, 'triangle', 0.044, 0.042, 0.004, 0.48);
    }
  }

  public dash() {
    if (!this.canPlay('dash', 72)) return;
    this.playNoise(0.19, 'bandpass', 540, 2600, 1.4, 0.088, 0, 0.26);
    this.playTone(260, 960, 0.14, 'sine', 0.058, 0, 0.004, 0.24);
    this.playSubBoom(140, 56, 0.16, 0.065, 0, 0.15);
  }

  public pickup(kind: 'xp' | 'coin' | 'heal' | 'magnet' | 'bomb' | 'chest' = 'xp') {
    const now = performance.now();
    if (now - this.lastPickupMs < 420) this.pickupChain = Math.min(PENTATONIC_HZ.length - 1, this.pickupChain + 1);
    else this.pickupChain = 0;
    this.lastPickupMs = now;

    if (kind === 'magnet') {
      this.playTone(587.33, 1760, 0.34, 'sine', 0.075, 0, 0.005, 0.5);
      this.playTone(880, 1318.51, 0.28, 'triangle', 0.048, 0.05, 0.005, 0.48);
      return;
    }
    if (kind === 'heal') {
      this.playChord([523.25, 659.25, 783.99, 1046.5], 0.3, 'sine', 0.054, 0.045, 0, 0.52);
      return;
    }
    if (kind === 'bomb') {
      this.thunder();
      this.playSubBoom(110, 30, 0.62, 0.16, 0.02, 0.65);
      return;
    }

    if (!this.canPlay('pickup', 38)) return;

    const baseIdx = kind === 'coin' ? 6 : 4;
    const idx = Math.min(PENTATONIC_HZ.length - 1, baseIdx + (this.pickupChain % 8));
    const hz = PENTATONIC_HZ[idx];
    this.playTone(hz, hz * 1.05, 0.095, 'sine', kind === 'coin' ? 0.048 : 0.038, 0, 0.003, 0.12);
    if (kind === 'coin') {
      this.playTone(hz * 1.5, hz * 1.52, 0.085, 'triangle', 0.028, 0.018, 0.003, 0.18);
    }
    if (this.pickupChain > 0 && this.pickupChain % 6 === 0) {
      this.playTone(hz * 2, hz * 2, 0.18, 'sine', 0.036, 0, 0.004, 0.36);
    }
  }

  public chestOpen() {
    this.playTaiko(104, 0.12, 0, 0.42);
    this.playTone(293.66, 587.33, 0.28, 'triangle', 0.06, 0, 0.006, 0.45);
    this.playChord([587.33, 739.99, 880, 1174.66, 1318.51, 1760], 0.52, 'triangle', 0.066, 0.048, 0.11, 0.68);
    this.playGong(293.66, 1.15, 0.048, 0.18);
  }

  public levelUp() {
    // Grand ascending Japanese heroic fanfare + warm taiko bloom + celestial sparkle
    this.playTaiko(118, 0.135, 0, 0.48);
    const notes = [587.33, 659.25, 880, 1174.66, 1318.51];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.015, 0.38, 'triangle', 0.072, i * 0.052, 0.005, 0.58);
      if (i === notes.length - 1) {
        this.playTone(n * 1.5, n * 1.5, 0.58, 'sine', 0.052, i * 0.052 + 0.03, 0.006, 0.72);
      }
    });
  }

  public evolve() {
    // Dramatic bass drop -> thunderous taiko -> mythic shrine gong & soaring chord!
    this.playNoise(0.32, 'bandpass', 360, 2900, 1.9, 0.09, 0, 0.55);
    this.playSubBoom(125, 34, 0.62, 0.16, 0, 0.6);
    this.playTaiko(88, 0.15, 0.12, 0.58);
    this.playGong(220, 1.45, 0.062, 0.16);
    this.playChord([440, 587.33, 880, 1174.66, 1760], 0.72, 'triangle', 0.066, 0.052, 0.14, 0.78);
  }

  public cardPick() {
    this.playTone(659.25, 987.77, 0.11, 'triangle', 0.06, 0, 0.004, 0.28);
    this.playTone(1318.51, 1318.51, 0.18, 'sine', 0.046, 0.042, 0.004, 0.38);
  }

  // --- Grand Signature Ultimates ---

  public ultimate(ultId?: string) {
    switch (ultId) {
      case 'malevolent_shrine': {
        // Dark shrine gong + thunderous taiko + menacing low brass + slicing wind storm
        this.playGong(110, 1.5, 0.085, 0);
        this.playTaiko(78, 0.17, 0, 0.62);
        this.playTone(98, 65.41, 1.0, 'sawtooth', 0.065, 0.05, 0.08, 0.65);
        this.playNoise(0.5, 'bandpass', 3200, 480, 1.8, 0.12, 0.06, 0.55);
        this.playTone(1240, 260, 0.22, 'square', 0.04, 0.12, 0.004, 0.45);
        this.playTone(1580, 320, 0.2, 'square', 0.036, 0.22, 0.004, 0.45);
        return;
      }
      case 'infinite_void_purple': {
        // Gravity inhale -> crystalline singularity snap -> colossal cosmic sub-boom!
        this.playTone(72, 340, 0.26, 'sine', 0.095, 0, 0.01, 0.5);
        this.playNoise(0.32, 'bandpass', 260, 3400, 2.6, 0.088, 0, 0.55);
        this.playSubBoom(220, 28, 0.92, 0.18, 0.18, 0.85);
        this.playGong(196, 1.4, 0.065, 0.19);
        this.playChord([587.33, 880, 1318.51, 1760], 0.68, 'sine', 0.05, 0.025, 0.2, 0.85);
        return;
      }
      case 'excalibur_starfall': {
        // Radiant heavenly brass/harp fanfare + colossal golden beam roar + temple bell
        this.playTaiko(98, 0.16, 0, 0.6);
        this.playChord([293.66, 440, 587.33, 880], 0.95, 'sawtooth', 0.038, 0.03, 0.02, 0.72);
        this.playChord([587.33, 880, 1174.66, 1760], 0.85, 'triangle', 0.058, 0.045, 0.09, 0.8);
        this.playNoise(0.55, 'lowpass', 2800, 260, 1.0, 0.12, 0.06, 0.65);
        this.playSubBoom(150, 38, 0.72, 0.15, 0.06, 0.65);
        return;
      }
      case 'shinra_bankai': {
        // Blazing phoenix-flame eruption + solemn shrine gong + heroic sakura chord
        this.playGong(146.83, 1.45, 0.075, 0);
        this.playNoise(0.55, 'bandpass', 2400, 320, 1.1, 0.135, 0.02, 0.62);
        this.playSubBoom(140, 34, 0.76, 0.16, 0.02, 0.68);
        this.playChord([587.33, 783.99, 987.77, 1318.51, 1567.98], 0.68, 'triangle', 0.052, 0.036, 0.1, 0.78);
        return;
      }
      default: {
        // Tsukuyomi Cleave: razor steel draw + moonlight sub-drop + grand crescent slash + chime
        this.playSubBoom(148, 34, 0.78, 0.165, 0, 0.68);
        this.playNoise(0.48, 'lowpass', 2600, 220, 1.0, 0.13, 0, 0.62);
        this.playTone(980, 210, 0.42, 'square', 0.04, 0.01, 0.004, 0.48);
        this.playGong(220, 1.3, 0.058, 0.05);
        this.playChord([587.33, 880, 1174.66, 1567.98], 0.56, 'triangle', 0.056, 0.042, 0.06, 0.75);
      }
    }
  }

  // --- Pet Signature Audio (Kyubi, Wyvern, Shenron, Suzaku, etc.) ---

  public petAttack(kind: PetSoundKind) {
    if (kind === 'bijudama') {
      if (!this.canPlay('pet_biju', 220)) return;
      // Colossal Tailed-Beast Bomb: chakra gather -> seismic explosion -> flame tail
      this.playTone(110, 440, 0.12, 'sine', 0.075, 0, 0.008, 0.45);
      this.playSubBoom(160, 28, 0.74, 0.175, 0.07, 0.78);
      this.playNoise(0.52, 'lowpass', 2400, 120, 1.0, 0.15, 0.07, 0.68);
      this.playGong(164.81, 0.95, 0.045, 0.08);
      return;
    }
    if (kind === 'wyvern') {
      if (!this.canPlay('pet_wyvern', 220)) return;
      // Fierce dragon roar + heavy magma meteor slam
      this.playTone(220, 74, 0.4, 'sawtooth', 0.072, 0, 0.015, 0.58);
      this.playSubBoom(155, 34, 0.56, 0.145, 0.05, 0.62);
      this.playNoise(0.45, 'bandpass', 1800, 200, 1.2, 0.125, 0.02, 0.6);
      return;
    }
    if (kind === 'dragon') {
      if (!this.canPlay('pet_dragon', 240)) return;
      // Celestial Shenron thunder-beam + harmonic chime
      this.playNoise(0.32, 'bandpass', 900, 3200, 2.0, 0.08, 0, 0.48);
      this.playTone(392, 783.99, 0.28, 'triangle', 0.058, 0, 0.008, 0.52);
      this.playTone(1174.66, 880, 0.34, 'sine', 0.048, 0.04, 0.008, 0.58);
      return;
    }
    if (kind === 'phoenix') {
      if (!this.canPlay('pet_phoenix', 240)) return;
      // Blazing Suzaku wing-flare + warm healing harp chord
      this.playNoise(0.28, 'bandpass', 2600, 900, 1.4, 0.068, 0, 0.48);
      this.playChord([587.33, 880, 1174.66, 1567.98], 0.44, 'sine', 0.044, 0.032, 0.01, 0.62);
      return;
    }
    if (kind === 'heavy') {
      if (!this.canPlay('pet_heavy', 180)) return;
      this.playNoise(0.18, 'bandpass', 2100, 480, 1.6, 0.072, 0, 0.32);
      this.playSubBoom(165, 58, 0.24, 0.082, 0, 0.28);
      return;
    }
    if (!this.canPlay('pet_light', 220)) return;
    this.playTone(783.99, 1174.66, 0.1, 'sine', 0.034, 0, 0.004, 0.22);
  }

  // --- Boss, Curse & Endless Event Drama ---

  public curseActivate() {
    if (!this.canPlay('curse', 250)) return;
    // Ominous shrine gong + crimson sub-boom + eerie dissonant chime
    this.playGong(123.47, 1.35, 0.078, 0);
    this.playTaiko(76, 0.145, 0, 0.55);
    this.playTone(233.08, 220, 0.65, 'sawtooth', 0.045, 0.08, 0.06, 0.62);
    this.playTone(622.25, 587.33, 0.45, 'triangle', 0.04, 0.12, 0.02, 0.68);
  }

  public eventStart(eventType?: string) {
    if (!this.canPlay('event_start', 300)) return;
    if (eventType === 'treasure_rush') {
      this.playTaiko(116, 0.13, 0, 0.48);
      this.playChord([587.33, 880, 1174.66, 1479.98, 1760], 0.55, 'triangle', 0.06, 0.045, 0.06, 0.68);
      return;
    }
    if (eventType === 'spirit_overload') {
      this.playNoise(0.32, 'bandpass', 500, 3200, 2.0, 0.075, 0, 0.58);
      this.playChord([440, 659.25, 987.77, 1318.51], 0.62, 'sine', 0.056, 0.04, 0.05, 0.72);
      return;
    }
    // Blood Moon Frenzy / Elite Ambush: dramatic twin war taiko + dark horn
    this.playTaiko(82, 0.16, 0, 0.58);
    this.playTaiko(74, 0.15, 0.22, 0.58);
    this.playTone(110, 98, 0.85, 'sawtooth', 0.052, 0.12, 0.1, 0.62);
    this.playTone(164.81, 146.83, 0.78, 'sawtooth', 0.036, 0.15, 0.1, 0.62);
  }

  public bossSpawn() {
    // Menacing double war Taiko + deep temple Gong + low brass horn!
    this.playTaiko(82, 0.175, 0, 0.65);
    this.playTaiko(68, 0.165, 0.24, 0.68);
    this.playGong(110, 1.5, 0.072, 0.1);
    this.playTone(110, 82.41, 1.05, 'sawtooth', 0.064, 0.12, 0.14, 0.62);
    this.playTone(164.81, 123.47, 0.96, 'sawtooth', 0.04, 0.16, 0.14, 0.62);
  }

  public playerHurt() {
    if (!this.canPlay('hurt', 110)) return;
    this.playNoise(0.16, 'lowpass', 980, 160, 1.4, 0.105, 0, 0.24);
    this.playTone(215, 52, 0.24, 'sawtooth', 0.105, 0, 0.004, 0.2);
    this.playSubBoom(100, 38, 0.22, 0.11, 0, 0.18);
  }

  public perfectDodge() {
    if (!this.canPlay('perfect_dodge', 170)) return;
    // Crisp crystalline time-slip shimmer bell + airy dash slip
    this.playTone(880, 1760, 0.22, 'sine', 0.072, 0, 0.004, 0.52);
    this.playTone(1318.51, 1975.53, 0.26, 'triangle', 0.052, 0.032, 0.004, 0.56);
    this.playNoise(0.15, 'highpass', 2200, 4400, 1.4, 0.05, 0, 0.35);
  }

  public comboMilestone(combo: number) {
    if (!this.canPlay('combo_milestone', 380)) return;
    const lift = combo >= 100 ? 1.18 : combo >= 50 ? 1.09 : 1.0;
    this.playTaiko(126 * lift, 0.12, 0, 0.48);
    this.playChord(
      [587.33 * lift, 783.99 * lift, 1174.66 * lift, 1567.98 * lift],
      0.34,
      'triangle',
      0.056,
      0.038,
      0.02,
      0.56
    );
  }

  public bossDefeat() {
    // Massive celebratory taiko strike + gong + heroic shrine fanfare!
    this.playTaiko(94, 0.175, 0, 0.68);
    this.playSubBoom(110, 32, 0.72, 0.16, 0, 0.62);
    this.playGong(196, 1.6, 0.068, 0.08);
    const notes = [392, 493.88, 587.33, 783.99, 987.77, 1174.66];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.015, 0.54, 'triangle', 0.072, 0.08 + i * 0.066, 0.006, 0.68);
      if (i >= 3) {
        this.playTone(n * 1.5, n * 1.5, 0.58, 'sine', 0.042, 0.12 + i * 0.066, 0.006, 0.75);
      }
    });
  }
}

export const soundEngine = new SoundEngine();
