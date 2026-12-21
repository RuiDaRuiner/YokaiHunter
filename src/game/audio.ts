// Psychoacoustic Procedural Web Audio Engine
// Uses a shared DynamicsCompressor master bus, pre-baked noise buffer (zero GC),
// Japanese Yo/Hirajoshi pentatonic scaling for euphoric consonance, and
// escalating combo/pickup pitch chains engineered for crisp tactile dopamine feedback.

export type SlashSoundStyle = 'katana' | 'yari' | 'bell' | 'kagune';
export type ShootSoundStyle = 'ofuda' | 'shuriken' | 'bow' | 'beam' | 'blade';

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
  1760.0,  // A6
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  public muted = false;

  private activeVoices = 0;
  private readonly maxVoices = 22;
  private lastPlayed: Record<string, number> = {};

  // Dopamine escalation state (streak pitch climbing!)
  private pickupChain = 0;
  private lastPickupMs = 0;
  private killChain = 0;
  private lastKillMs = 0;
  private hitChain = 0;
  private lastHitMs = 0;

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
      comp.threshold.setValueAtTime(-16, ctx.currentTime);
      comp.knee.setValueAtTime(20, ctx.currentTime);
      comp.ratio.setValueAtTime(4.5, ctx.currentTime);
      comp.attack.setValueAtTime(0.004, ctx.currentTime);
      comp.release.setValueAtTime(0.14, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.88, ctx.currentTime);

      comp.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.compressor = comp;
      this.masterGain = master;
      this.noiseBuffer = this.buildNoiseBuffer(ctx);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Warm pink-tinted noise so whooshes & thunder feel rich, never harsh white hiss
    let b0 = 0;
    let b1 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.85 * b0 + white * 0.15;
      b1 = 0.6 * b1 + white * 0.4;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + white * 0.35) * 0.8));
    }
    return buffer;
  }

  private canPlay(key: string, cooldownMs: number): boolean {
    if (this.muted || !this.ctx || !this.compressor || this.activeVoices >= this.maxVoices) return false;
    const now = performance.now();
    const prev = this.lastPlayed[key] ?? 0;
    if (now - prev < cooldownMs) return false;
    this.lastPlayed[key] = now;
    return true;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume = 0.08,
    delay = 0,
    attack = 0.004
  ) {
    const ctx = this.ctx;
    const out = this.compressor;
    if (this.muted || !ctx || !out || this.activeVoices >= this.maxVoices) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    this.activeVoices++;
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freqStart), start);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + Math.min(attack, duration * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(out);
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(start);
    osc.stop(start + duration + 0.025);
  }

  private playNoise(
    duration: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    q = 1.6,
    volume = 0.06,
    delay = 0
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
    filter.frequency.setValueAtTime(Math.max(60, freqStart), start);
    if (freqEnd !== freqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), start + duration);
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    this.activeVoices++;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    src.start(start, Math.random() * 0.12);
    src.stop(start + duration + 0.025);
  }

  public slash(pitchVar = 1, style: SlashSoundStyle = 'katana') {
    if (!this.canPlay(`slash_${style}`, style === 'bell' ? 95 : 58)) return;
    if (style === 'bell') {
      // Resonant bronze temple chime + shimmering fifth overtone
      const base = 440 * pitchVar;
      this.playTone(base, base * 0.992, 0.34, 'sine', 0.075);
      this.playTone(base * 2.005, base * 1.99, 0.24, 'triangle', 0.04);
      this.playTone(base * 2.98, base * 2.95, 0.16, 'sine', 0.022);
      return;
    }
    if (style === 'yari') {
      // High-velocity spear snap + air whistle
      this.playNoise(0.095, 'bandpass', 2400 * pitchVar, 720 * pitchVar, 2.2, 0.075);
      this.playTone(920 * pitchVar, 210 * pitchVar, 0.085, 'triangle', 0.048);
      return;
    }
    if (style === 'kagune') {
      // Wet organic bio-whip crack + menacing low growl sweep
      this.playNoise(0.11, 'bandpass', 1800 * pitchVar, 420 * pitchVar, 3.0, 0.085);
      this.playTone(340 * pitchVar, 75, 0.14, 'sawtooth', 0.052);
      this.playTone(1240 * pitchVar, 320 * pitchVar, 0.055, 'square', 0.026);
      return;
    }
    // Crisp katana air-cut whoosh + subtle steel blade sing
    this.playNoise(0.1, 'bandpass', 1900 * pitchVar, 520 * pitchVar, 1.4, 0.068);
    this.playTone(620 * pitchVar, 185 * pitchVar, 0.09, 'sawtooth', 0.032);
    this.playTone(1680 * pitchVar, 980 * pitchVar, 0.065, 'sine', 0.022);
  }

  public shoot(pitchVar = 1, style: ShootSoundStyle = 'ofuda') {
    if (!this.canPlay(`shoot_${style}`, 52)) return;
    if (style === 'beam') {
      // Frieren Zoltraak crystalline charge + piercing harmonic laser sweep
      this.playNoise(0.24, 'bandpass', 1200 * pitchVar, 3400 * pitchVar, 2.4, 0.065);
      this.playTone(220 * pitchVar, 880 * pitchVar, 0.12, 'sawtooth', 0.04);
      this.playTone(1174.66 * pitchVar, 440 * pitchVar, 0.28, 'triangle', 0.055, 0.03);
      return;
    }
    if (style === 'bow') {
      // Taut bowstring pluck + whistling arrow air release
      this.playTone(420 * pitchVar, 165 * pitchVar, 0.09, 'triangle', 0.058);
      this.playNoise(0.085, 'highpass', 1600 * pitchVar, 3200 * pitchVar, 1.2, 0.045);
      return;
    }
    if (style === 'shuriken') {
      // Razor metallic flick zip
      this.playNoise(0.055, 'bandpass', 3200 * pitchVar, 1400 * pitchVar, 2.8, 0.052);
      this.playTone(1480 * pitchVar, 540 * pitchVar, 0.06, 'sine', 0.036);
      return;
    }
    if (style === 'blade') {
      // Gate of Babylon golden shimmer launch
      this.playTone(987.77 * pitchVar, 1567.98 * pitchVar, 0.08, 'triangle', 0.04);
      this.playNoise(0.06, 'highpass', 2400, 1200, 1.2, 0.038);
      return;
    }
    // Ofuda silky paper flutter + spirit chime
    this.playNoise(0.065, 'bandpass', 2100 * pitchVar, 1050 * pitchVar, 1.8, 0.04);
    this.playTone(783.99 * pitchVar, 587.33 * pitchVar, 0.075, 'sine', 0.038);
  }

  public thunder() {
    if (!this.canPlay('thunder', 100)) return;
    this.playNoise(0.32, 'lowpass', 2600, 180, 1.0, 0.12);
    this.playTone(145, 38, 0.34, 'sawtooth', 0.085);
    this.playTone(1960, 420, 0.08, 'square', 0.028);
  }

  public meteorImpact() {
    if (!this.canPlay('meteor', 90)) return;
    this.playNoise(0.28, 'lowpass', 1400, 130, 1.2, 0.11);
    this.playTone(190, 42, 0.28, 'triangle', 0.095);
    this.playTone(1318.51, 659.25, 0.18, 'sine', 0.035);
  }

  public sakuraBurst() {
    if (!this.canPlay('sakura', 120)) return;
    // Euphoric airy harp flourish
    const chord = [587.33, 783.99, 987.77, 1318.51];
    chord.forEach((n, i) => this.playTone(n, n * 1.01, 0.26, 'sine', 0.038, i * 0.028));
    this.playNoise(0.2, 'bandpass', 2800, 1400, 1.5, 0.038);
  }

  public voidImplode() {
    if (!this.canPlay('void', 140)) return;
    this.playTone(260, 52, 0.36, 'sawtooth', 0.07);
    this.playTone(62, 180, 0.18, 'sine', 0.075);
    this.playNoise(0.32, 'bandpass', 240, 1800, 2.2, 0.06, 0.05);
  }

  public hit(isCrit: boolean) {
    const now = performance.now();
    if (now - this.lastHitMs < 420) this.hitChain = Math.min(10, this.hitChain + 1);
    else this.hitChain = 0;
    this.lastHitMs = now;

    if (!this.canPlay(isCrit ? 'crit' : 'hit', isCrit ? 52 : 44)) return;

    if (isCrit) {
      // High-dopamine anime CRIT snap: punchy sub-thump + metallic ring + crystalline star chime!
      const rise = 1 + Math.min(0.28, this.hitChain * 0.024);
      this.playTone(165, 48, 0.17, 'triangle', 0.105);
      this.playNoise(0.055, 'highpass', 1800, 3600, 1.6, 0.065);
      this.playTone(1174.66 * rise, 1567.98 * rise, 0.12, 'sine', 0.058);
      this.playTone(1760 * rise, 880 * rise, 0.09, 'square', 0.022);
    } else {
      const jitter = 0.94 + Math.random() * 0.12;
      this.playTone(230 * jitter, 88 * jitter, 0.06, 'triangle', 0.055);
      this.playNoise(0.032, 'bandpass', 1400 * jitter, 620, 1.5, 0.032);
    }
  }

  public kill(combo = 0) {
    const now = performance.now();
    if (now - this.lastKillMs < 650) this.killChain = Math.min(PENTATONIC_HZ.length - 1, this.killChain + 1);
    else this.killChain = 0;
    this.lastKillMs = now;

    if (!this.canPlay('kill', 44)) return;

    // Rewarding melodic pop climbing the Japanese pentatonic scale on rapid kill streaks!
    const idx = Math.min(PENTATONIC_HZ.length - 1, Math.max(0, 2 + (this.killChain % 10)));
    const hz = PENTATONIC_HZ[idx];
    this.playTone(hz * 0.95, hz * 1.12, 0.105, 'sine', 0.052);
    // Warm satisfying body pop
    this.playTone(185, 64, 0.075, 'triangle', 0.042);

    // Psychological milestone sting every 10 combo hits (subtle bright bell harmonic!)
    if (combo > 0 && combo % 10 === 0) {
      this.playTone(1174.66, 1174.66, 0.24, 'sine', 0.055);
      this.playTone(1567.98, 1760, 0.22, 'triangle', 0.038, 0.045);
    }
  }

  public dash() {
    if (!this.canPlay('dash', 75)) return;
    this.playNoise(0.16, 'bandpass', 600, 2400, 1.5, 0.075);
    this.playTone(260, 880, 0.12, 'sine', 0.052);
    this.playTone(130, 62, 0.14, 'triangle', 0.048);
  }

  public pickup(kind: 'xp' | 'coin' | 'heal' | 'magnet' | 'bomb' | 'chest' = 'xp') {
    const now = performance.now();
    if (now - this.lastPickupMs < 420) this.pickupChain = Math.min(PENTATONIC_HZ.length - 1, this.pickupChain + 1);
    else this.pickupChain = 0;
    this.lastPickupMs = now;

    if (kind === 'magnet') {
      this.playTone(587.33, 1760, 0.28, 'sine', 0.068);
      this.playTone(880, 1318.51, 0.22, 'triangle', 0.04, 0.05);
      return;
    }
    if (kind === 'heal') {
      [523.25, 659.25, 783.99].forEach((n, i) =>
        this.playTone(n, n * 1.02, 0.2, 'sine', 0.052, i * 0.045)
      );
      return;
    }
    if (kind === 'bomb') {
      this.thunder();
      this.playTone(110, 36, 0.48, 'sawtooth', 0.1);
      return;
    }

    if (!this.canPlay('pickup', 38)) return;

    // Classic Vampire-Survivors / Sonic dopamine loop: ascending pentatonic sparkle on chains!
    const baseIdx = kind === 'coin' ? 6 : 4;
    const idx = Math.min(PENTATONIC_HZ.length - 1, baseIdx + (this.pickupChain % 8));
    const hz = PENTATONIC_HZ[idx];
    this.playTone(hz, hz * 1.05, 0.085, 'sine', kind === 'coin' ? 0.046 : 0.036);
    if (kind === 'coin') {
      this.playTone(hz * 1.5, hz * 1.52, 0.075, 'triangle', 0.025, 0.018);
    }
    // Euphoric octave shimmer every 6 rapid pickups
    if (this.pickupChain > 0 && this.pickupChain % 6 === 0) {
      this.playTone(hz * 2, hz * 2, 0.14, 'sine', 0.03);
    }
  }

  public chestOpen() {
    // Anticipation riser -> euphoric golden major-add9 chord shimmer!
    this.playTone(293.66, 587.33, 0.22, 'triangle', 0.05);
    const notes = [587.33, 739.99, 880, 1174.66, 1318.51, 1760];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.01, 0.36, i % 2 === 0 ? 'triangle' : 'sine', 0.062, 0.12 + i * 0.05);
    });
  }

  public levelUp() {
    // Euphoric upward Japanese heroic fanfare + warm sub-bloom
    this.playTone(146.83, 293.66, 0.28, 'sine', 0.075);
    const notes = [587.33, 659.25, 880, 1174.66, 1318.51];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.015, 0.28, 'triangle', 0.068, i * 0.055);
      if (i === notes.length - 1) {
        this.playTone(n * 1.5, n * 1.5, 0.42, 'sine', 0.045, i * 0.055 + 0.04);
      }
    });
  }

  public evolve() {
    // Dramatic brief bass drop -> soaring mythic shrine chord!
    this.playNoise(0.28, 'bandpass', 400, 2600, 2.0, 0.08);
    this.playTone(110, 44, 0.45, 'sawtooth', 0.085);
    const chord = [440, 587.33, 880, 1174.66, 1760];
    chord.forEach((n, i) => {
      this.playTone(n, n * 1.01, 0.55, 'triangle', 0.06, 0.14 + i * 0.055);
    });
  }

  public cardPick() {
    this.playTone(659.25, 987.77, 0.09, 'triangle', 0.055);
    this.playTone(1318.51, 1318.51, 0.14, 'sine', 0.04, 0.045);
  }

  public ultimate() {
    // Deep dramatic bass impact + soaring blade chord + roaring wind
    this.playNoise(0.45, 'lowpass', 2200, 240, 1.0, 0.11);
    this.playTone(125, 38, 0.62, 'sawtooth', 0.1);
    this.playTone(880, 220, 0.45, 'square', 0.042);
    this.playTone(587.33, 1174.66, 0.34, 'triangle', 0.065, 0.06);
    this.playTone(1318.51, 659.25, 0.38, 'sine', 0.055, 0.12);
  }

  public bossSpawn() {
    // Menacing deep Taiko double-boom + low brass war horn!
    this.playTone(88, 36, 0.72, 'triangle', 0.13);
    this.playNoise(0.26, 'lowpass', 620, 120, 1.0, 0.09);
    this.playTone(74, 34, 0.85, 'triangle', 0.12, 0.24);
    this.playTone(110, 82.41, 0.9, 'sawtooth', 0.058, 0.12, 0.14);
    this.playTone(164.81, 123.47, 0.85, 'sawtooth', 0.036, 0.16, 0.14);
  }

  public playerHurt() {
    if (!this.canPlay('hurt', 110)) return;
    this.playNoise(0.14, 'lowpass', 920, 180, 1.4, 0.09);
    this.playTone(210, 58, 0.22, 'sawtooth', 0.095);
    this.playTone(95, 42, 0.18, 'triangle', 0.08);
  }

  public perfectDodge() {
    if (!this.canPlay('perfect_dodge', 180)) return;
    // Crisp crystalline time-slip shimmer chime
    this.playTone(880, 1760, 0.16, 'sine', 0.065);
    this.playTone(1318.51, 1975.53, 0.18, 'triangle', 0.045, 0.035);
    this.playNoise(0.12, 'highpass', 2200, 4200, 1.4, 0.045);
  }

  public comboMilestone(combo: number) {
    if (!this.canPlay('combo_milestone', 400)) return;
    // Bright heroic taiko tap + ascending pentatonic harmonic flourish
    const lift = combo >= 100 ? 1.18 : combo >= 50 ? 1.09 : 1.0;
    this.playTone(135, 58, 0.2, 'triangle', 0.09);
    const notes = [587.33, 783.99, 1174.66, 1567.98];
    notes.forEach((n, i) => {
      this.playTone(n * lift, n * lift * 1.015, 0.26, i % 2 === 0 ? 'triangle' : 'sine', 0.052, i * 0.042);
    });
  }

  public bossDefeat() {
    // Massive celebratory taiko strike + heroic pentatonic shrine fanfare!
    this.playTone(110, 42, 0.48, 'triangle', 0.12);
    this.playNoise(0.32, 'lowpass', 1800, 220, 1.0, 0.09);
    const notes = [392, 493.88, 587.33, 783.99, 987.77, 1174.66];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.015, 0.42, 'triangle', 0.068, 0.08 + i * 0.07);
      if (i >= 3) {
        this.playTone(n * 1.5, n * 1.5, 0.45, 'sine', 0.035, 0.12 + i * 0.07);
      }
    });
  }
}

export const soundEngine = new SoundEngine();
