// AAA-Inspired Broadband Procedural Sound Engine
// Built directly on proven game-audio engineering principles:
// 1. Wide-spectrum noise (white + pink + brown) — NOT narrow resonant bandpass tubes ("bottle" sound!)
// 2. Low-Q filter shaping (Q = 0.5–0.9) with a surgical -5 dB cut at 480 Hz to remove hollow/boxy mids
// 3. Open top-end air (+3 dB high-shelf @ 4.2 kHz) for razor-sharp katana steel, sparks & impact snaps
// 4. Smooth diffused stereo ambience (NO loud discrete comb-filter early taps that create bucket/pipe ringing)
// 5. Three-layer AAA combat design: High Transient Snap + Dynamic Air Whoosh + Tight Sub Weight

export type SlashSoundStyle = 'katana' | 'yari' | 'bell' | 'kagune';
export type ShootSoundStyle = 'ofuda' | 'shuriken' | 'bow' | 'beam' | 'blade';
export type PetSoundKind = 'bijudama' | 'wyvern' | 'dragon' | 'phoenix' | 'heavy' | 'light';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private busInput: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;

  // Pre-baked full-spectrum acoustic noise buffers (zero GC)
  private whiteNoise: AudioBuffer | null = null;
  private pinkNoise: AudioBuffer | null = null;
  private brownNoise: AudioBuffer | null = null;

  public muted = false;
  private isMobile = false;
  private activeVoices = 0;
  private maxVoices = 44;
  private lastPlayed: Record<string, number> = {};

  private coinStep = 0;

  public setMobileMode(mobile: boolean) {
    this.isMobile = mobile;
    this.maxVoices = mobile ? 26 : 44;
    if (this.ctx && this.reverbGain) {
      this.reverbGain.gain.setValueAtTime(mobile ? 0.14 : 0.22, this.ctx.currentTime);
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

      const busInput = ctx.createGain();
      busInput.gain.setValueAtTime(1.0, ctx.currentTime);

      // Transparent mastering EQ:
      // - tight clean sub weight (90 Hz)
      // - surgical cut in the hollow/boxy "bottle" region (480 Hz)
      // - open crisp air & steel clarity (4.2 kHz+)
      const lowShelf = ctx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.setValueAtTime(90, ctx.currentTime);
      lowShelf.gain.setValueAtTime(2.6, ctx.currentTime);

      const boxyCut = ctx.createBiquadFilter();
      boxyCut.type = 'peaking';
      boxyCut.frequency.setValueAtTime(480, ctx.currentTime);
      boxyCut.Q.setValueAtTime(1.6, ctx.currentTime);
      boxyCut.gain.setValueAtTime(-5.2, ctx.currentTime);

      const airShelf = ctx.createBiquadFilter();
      airShelf.type = 'highshelf';
      airShelf.frequency.setValueAtTime(4200, ctx.currentTime);
      airShelf.gain.setValueAtTime(3.2, ctx.currentTime);

      // Gentle soft-clip warmth (never heavy distortion/muffling)
      const saturator = ctx.createWaveShaper();
      saturator.curve = this.buildSoftClipCurve(1.18);
      saturator.oversample = '2x';

      // Clean diffused stereo air reverb (high-passed so it never muds/boxes low-mids)
      const rev = ctx.createConvolver();
      rev.buffer = this.buildCleanDiffuseImpulse(ctx);
      const revHP = ctx.createBiquadFilter();
      revHP.type = 'highpass';
      revHP.frequency.setValueAtTime(360, ctx.currentTime);
      const revLP = ctx.createBiquadFilter();
      revLP.type = 'lowpass';
      revLP.frequency.setValueAtTime(7800, ctx.currentTime);
      const revGain = ctx.createGain();
      revGain.gain.setValueAtTime(this.isMobile ? 0.14 : 0.22, ctx.currentTime);

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-14, ctx.currentTime);
      comp.knee.setValueAtTime(14, ctx.currentTime);
      comp.ratio.setValueAtTime(4.2, ctx.currentTime);
      comp.attack.setValueAtTime(0.003, ctx.currentTime);
      comp.release.setValueAtTime(0.14, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.95, ctx.currentTime);

      busInput.connect(lowShelf);
      lowShelf.connect(boxyCut);
      boxyCut.connect(airShelf);
      airShelf.connect(saturator);
      saturator.connect(comp);

      rev.connect(revHP);
      revHP.connect(revLP);
      revLP.connect(revGain);
      revGain.connect(comp);

      comp.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.busInput = busInput;
      this.reverbNode = rev;
      this.reverbGain = revGain;
      this.whiteNoise = this.buildWhiteNoise(ctx);
      this.pinkNoise = this.buildPinkNoise(ctx);
      this.brownNoise = this.buildBrownNoise(ctx);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private buildSoftClipCurve(drive: number): Float32Array<ArrayBuffer> {
    const n = 512;
    const ab = new ArrayBuffer(n * 4);
    const out = new Float32Array(ab);
    const norm = Math.tanh(drive);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      out[i] = Math.tanh(x * drive) / norm;
    }
    return out;
  }

  private buildWhiteNoise(ctx: AudioContext): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * 1.0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  private buildPinkNoise(ctx: AudioContext): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * 1.0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      d[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.14));
      b6 = w * 0.115926;
    }
    return buf;
  }

  private buildBrownNoise(ctx: AudioContext): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.05 * w) / 1.05;
      d[i] = Math.max(-1, Math.min(1, last * 3.0));
    }
    return buf;
  }

  private buildCleanDiffuseImpulse(ctx: AudioContext): AudioBuffer {
    // Pure smooth stereo velvet decay — zero discrete comb-filter echoes!
    const duration = this.isMobile ? 0.72 : 1.05;
    const len = Math.floor(ctx.sampleRate * duration);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const attack = t < 0.012 ? t / 0.012 : 1;
        const decay = Math.pow(1 - t, 3.0);
        d[i] = (Math.random() * 2 - 1) * attack * decay * 0.5;
      }
    }
    return ir;
  }

  private canPlay(key: string, cooldownMs: number): boolean {
    if (this.muted || !this.ctx || !this.busInput || this.activeVoices >= this.maxVoices) return false;
    const now = performance.now();
    const prev = this.lastPlayed[key] ?? 0;
    if (now - prev < cooldownMs) return false;
    this.lastPlayed[key] = now;
    return true;
  }

  private j(spread = 0.07): number {
    return 1 + (Math.random() * 2 - 1) * spread;
  }

  private route(node: AudioNode, ctx: AudioContext, reverbAmt: number, cleanup: AudioNode[]) {
    if (!this.busInput) return;
    node.connect(this.busInput);
    if (reverbAmt > 0.01 && this.reverbNode) {
      const send = ctx.createGain();
      send.gain.setValueAtTime(Math.min(0.85, reverbAmt), ctx.currentTime);
      node.connect(send);
      send.connect(this.reverbNode);
      cleanup.push(send);
    }
  }

  private track(src: AudioScheduledSourceNode, cleanup: AudioNode[]) {
    this.activeVoices++;
    src.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      for (let i = 0; i < cleanup.length; i++) {
        try { cleanup[i].disconnect(); } catch { /* noop */ }
      }
      try { src.disconnect(); } catch { /* noop */ }
    };
  }

  // --- Clean Broadband Noise Layer (Low-Q so it NEVER rings like a pipe/bottle!) ---

  private noise(
    kind: 'white' | 'pink' | 'brown',
    duration: number,
    filterType: BiquadFilterType,
    fStart: number,
    fMid: number,
    fEnd: number,
    q: number,
    vol: number,
    delay = 0,
    attack = 0.005,
    reverb = 0.15
  ) {
    const ctx = this.ctx;
    const buf = kind === 'white' ? this.whiteNoise : kind === 'brown' ? this.brownNoise : this.pinkNoise;
    if (this.muted || !ctx || !this.busInput || !buf || this.activeVoices >= this.maxVoices) return;

    const start = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = duration > buf.duration * 0.9;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(Math.min(1.6, Math.max(0.35, q)), start);
    filter.frequency.setValueAtTime(Math.max(40, fStart), start);
    if (fMid !== fStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, fMid), start + duration * 0.36);
    }
    if (fEnd !== fMid) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), start + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + Math.min(attack, duration * 0.45));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    const cleanup: AudioNode[] = [filter, gain];
    src.connect(filter);
    filter.connect(gain);
    this.route(gain, ctx, reverb, cleanup);
    this.track(src, cleanup);

    const maxOff = Math.max(0, buf.duration - Math.min(buf.duration, duration) - 0.02);
    src.start(start, Math.random() * maxOff);
    src.stop(start + duration + 0.03);
  }

  // --- Clean Tone Layer ---

  private tone(
    type: OscillatorType,
    fStart: number,
    fEnd: number,
    duration: number,
    vol: number,
    delay = 0,
    attack = 0.004,
    reverb = 0.1,
    lpCutoff?: number
  ) {
    const ctx = this.ctx;
    if (this.muted || !ctx || !this.busInput || this.activeVoices >= this.maxVoices) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(24, fStart), start);
    if (fEnd !== fStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, fEnd), start + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + Math.min(attack, duration * 0.45));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    const cleanup: AudioNode[] = [gain];
    if (lpCutoff && lpCutoff > 80) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(lpCutoff, start);
      osc.connect(lp);
      lp.connect(gain);
      cleanup.push(lp);
    } else {
      osc.connect(gain);
    }

    this.route(gain, ctx, reverb, cleanup);
    this.track(osc, cleanup);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  // Dramatic Anime / Donghua sweeping wind-blade WHOOSH:
  // Curved swell envelope (not a sharp click!) + dual Doppler broadband air sweeps + pressure sub-gust
  private whoosh(
    duration: number,
    bodyPeakHz: number,
    edgePeakHz: number,
    vol: number,
    delay = 0,
    reverb = 0.26,
    withSub = true
  ) {
    const bodyAttack = duration * 0.28;
    // Layer 1: Low-mid air displacement rush ("WOOO-")
    this.noise(
      'pink',
      duration,
      'bandpass',
      bodyPeakHz * 0.2,
      bodyPeakHz,
      bodyPeakHz * 0.22,
      0.56,
      vol,
      delay,
      bodyAttack,
      reverb
    );
    // Layer 2: High-velocity blade edge cutting air ("-OOOSH!")
    this.noise(
      'white',
      duration * 0.9,
      'bandpass',
      edgePeakHz * 0.18,
      edgePeakHz,
      edgePeakHz * 0.2,
      0.62,
      vol * 0.78,
      delay + 0.012,
      duration * 0.24,
      reverb * 0.95
    );
    // Layer 3: Subtle low pressure gust felt in headphones/speakers
    if (withSub) {
      this.tone('sine', 120, 48, duration * 0.78, vol * 0.52, delay + 0.01, duration * 0.2, 0.1);
    }
  }

  // Bright, crisp katana/steel glint (pure high-frequency shimmering partials — zero bottle plonk!)
  private steelRing(baseHz: number, dur: number, vol: number, delay = 0, reverb = 0.32) {
    this.tone('sine', baseHz, baseHz * 0.992, dur, vol, delay, 0.002, reverb);
    this.tone('sine', baseHz * 1.498, baseHz * 1.49, dur * 0.82, vol * 0.55, delay, 0.002, reverb);
    this.tone('triangle', baseHz * 2.34, baseHz * 2.31, dur * 0.55, vol * 0.28, delay, 0.002, reverb);
  }

  // Tight physical chest-punch sub-drop (clean sine + crisp low attack)
  private subPunch(fStart = 128, fEnd = 34, dur = 0.38, vol = 0.26, delay = 0, reverb = 0.12) {
    this.tone('sine', fStart, fEnd, dur, vol, delay, 0.002, reverb * 0.4);
    this.noise('brown', dur * 0.85, 'lowpass', 420, 180, 75, 0.6, vol * 0.95, delay, 0.003, reverb);
  }

  // Clean wide-body Japanese Taiko hit (no boxy mid buildup!)
  private taiko(baseHz = 86, vol = 0.28, delay = 0, reverb = 0.38) {
    this.tone('sine', baseHz * 1.4, baseHz * 0.52, 0.42, vol, delay, 0.003, reverb * 0.5);
    this.noise('brown', 0.38, 'lowpass', 520, 180, 80, 0.6, vol * 0.88, delay, 0.003, reverb);
    // Crisp wooden bachi skin snap
    this.noise('white', 0.032, 'highpass', 1100, 900, 700, 0.6, vol * 0.46, delay, 0.001, reverb * 0.4);
  }

  // Warm wide cinematic brass horn chord (clean detuned saws, open cutoff so it roars, never muffled!)
  private brassChord(notes: number[], dur: number, vol: number, delay = 0, attack = 0.07, openHz = 2600) {
    for (const f of notes) {
      this.tone('sawtooth', f * 0.994, f * 0.994, dur, vol * 0.44, delay, attack, 0.48, openHz);
      this.tone('sawtooth', f * 1.006, f * 1.006, dur, vol * 0.44, delay, attack, 0.48, openHz);
    }
  }

  // Clean bronze temple bell (bright clear harmonics without hollow mid mud)
  private templeBell(baseHz = 196, dur = 1.8, vol = 0.09, delay = 0) {
    this.noise('white', 0.025, 'highpass', 1600, 1200, 900, 0.6, vol * 1.2, delay, 0.001, 0.35);
    this.tone('sine', baseHz, baseHz * 0.996, dur, vol, delay, 0.003, 0.65);
    this.tone('sine', baseHz * 2.008, baseHz * 2.0, dur * 0.78, vol * 0.45, delay, 0.003, 0.68);
    this.tone('sine', baseHz * 2.756, baseHz * 2.74, dur * 0.56, vol * 0.3, delay, 0.003, 0.7);
    this.tone('sine', baseHz * 4.08, baseHz * 4.06, dur * 0.34, vol * 0.16, delay, 0.002, 0.7);
  }

  // =====================================================================
  //                         COMBAT & WEAPON SFX
  // =====================================================================

  public slash(pitchVar = 1, style: SlashSoundStyle = 'katana') {
    if (!this.canPlay(`slash_${style}`, style === 'bell' ? 115 : 68)) return;
    const v = pitchVar * this.j(0.07);

    if (style === 'bell') {
      this.whoosh(0.24, 1300 * v, 3600 * v, 0.14, 0, 0.34, true);
      this.templeBell(330 * v, 0.85, 0.058, 0.03);
      return;
    }
    if (style === 'yari') {
      // Fierce piercing supersonic spear SWOOOSH!
      this.whoosh(0.23, 1850 * v, 5600 * v, 0.21, 0, 0.24, true);
      this.steelRing(3050 * v, 0.12, 0.03, 0.03, 0.24);
      return;
    }
    if (style === 'kagune') {
      // Massive monstrous whip-wind FWOOOOSH + feral rip!
      this.whoosh(0.3, 1180 * v, 3900 * v, 0.23, 0, 0.28, true);
      this.tone('sawtooth', 148 * v, 48, 0.22, 0.09, 0.02, 0.015, 0.2, 980);
      return;
    }
    // Signature Anime / Donghua Katana: sweeping wind arc WOOOOSH -> crisp cold-steel glint!
    this.whoosh(0.26, 1550 * v, 5000 * v, 0.22, 0, 0.26, true);
    this.steelRing(2850 * v, 0.13, 0.028, 0.04, 0.28);
  }

  public shoot(pitchVar = 1, style: ShootSoundStyle = 'ofuda') {
    if (!this.canPlay(`shoot_${style}`, 60)) return;
    const v = pitchVar * this.j(0.06);

    if (style === 'beam') {
      // Sweeping charge whoosh into roaring energy beam!
      this.whoosh(0.28, 1450 * v, 4400 * v, 0.16, 0, 0.3, true);
      this.noise('brown', 0.34, 'lowpass', 920 * v, 480, 180, 0.6, 0.17, 0.02, 0.015, 0.28);
      this.brassChord([146.83 * v], 0.3, 0.078, 0.02, 0.02, 3200);
      return;
    }
    if (style === 'bow') {
      // Taut bowstring pluck + long flying arrow wind FWSSSHH!
      this.tone('triangle', 265 * v, 98, 0.09, 0.11, 0, 0.002, 0.12, 1600);
      this.whoosh(0.18, 1750 * v, 5200 * v, 0.15, 0.008, 0.2, false);
      return;
    }
    if (style === 'shuriken') {
      // Tight spinning SWISH!
      this.whoosh(0.14, 2100 * v, 5800 * v, 0.14, 0, 0.16, false);
      this.steelRing(3400 * v, 0.075, 0.024, 0.01, 0.18);
      return;
    }
    if (style === 'blade') {
      // Flying sword-qi arc WOOOSH—shing!
      this.whoosh(0.22, 1680 * v, 5100 * v, 0.17, 0, 0.26, true);
      this.steelRing(2700 * v, 0.18, 0.038, 0.025, 0.34);
      return;
    }
    // Spirit talisman silky SWOOSH!
    this.whoosh(0.16, 1500 * v, 3800 * v, 0.12, 0, 0.2, false);
  }

  public hit(isCrit: boolean) {
    if (!this.canPlay(isCrit ? 'crit' : 'hit', isCrit ? 52 : 44)) return;
    const v = this.j(0.08);

    if (isCrit) {
      // Crisp AAA CRIT: sharp bright steel bite + fat clean sub-punch!
      this.noise('white', 0.065, 'highpass', 1900 * v, 3600 * v, 1200, 0.6, 0.18, 0, 0.001, 0.18);
      this.subPunch(145 * v, 36, 0.22, 0.25, 0, 0.16);
      this.steelRing(3150 * v, 0.16, 0.042, 0, 0.28);
    } else {
      // Grounded crisp contact snap + tight low body thud (NO mid-range bottle bonk!)
      this.noise('white', 0.036, 'highpass', 1650 * v, 2400 * v, 900, 0.55, 0.11, 0, 0.001, 0.06);
      this.tone('sine', 165 * v, 52, 0.068, 0.135, 0, 0.002, 0.04);
    }
  }

  public kill(_combo = 0) {
    if (!this.canPlay('kill', 50)) return;
    const v = this.j(0.09);
    // Clean crisp slash-dissipate exhale
    this.noise('white', 0.11, 'highpass', 1900 * v, 1100, 650, 0.55, 0.085, 0, 0.002, 0.16);
    this.tone('sine', 135 * v, 44, 0.11, 0.12, 0, 0.002, 0.08);
  }

  public dash() {
    if (!this.canPlay('dash', 75)) return;
    const v = this.j(0.06);
    // Anime Shunpo flash-step dramatic FWUUUSH!
    this.whoosh(0.28, 1450 * v, 4600 * v, 0.21, 0, 0.26, true);
  }

  public thunder() {
    if (!this.canPlay('thunder', 110)) return;
    // Instant whip-crack white noise -> secondary crackle -> rolling brown thunder rumble!
    this.noise('white', 0.085, 'highpass', 1400, 2200, 700, 0.55, 0.24, 0, 0.001, 0.35);
    this.noise('white', 0.16, 'highpass', 950, 1500, 400, 0.55, 0.15, 0.045, 0.003, 0.42);
    this.subPunch(125, 28, 0.72, 0.28, 0.01, 0.45);
    this.noise('brown', 0.95, 'lowpass', 680, 320, 85, 0.6, 0.24, 0.06, 0.03, 0.55);
    this.noise('brown', 0.65, 'lowpass', 420, 210, 75, 0.6, 0.15, 0.32, 0.08, 0.55);
  }

  public meteorImpact() {
    if (!this.canPlay('meteor', 100)) return;
    // Heavy debris crack + roaring fire hiss + deep earth-shaking sub-boom!
    this.noise('white', 0.24, 'highpass', 1200, 2200, 620, 0.55, 0.17, 0, 0.002, 0.36);
    this.subPunch(152, 28, 0.64, 0.3, 0, 0.45);
    this.noise('brown', 0.68, 'lowpass', 880, 280, 85, 0.6, 0.22, 0.02, 0.008, 0.48);
  }

  public sakuraBurst() {
    if (!this.canPlay('sakura', 140)) return;
    // Silky breeze shimmer + delicate high crystalline petals
    this.noise('white', 0.36, 'highpass', 2200, 3400, 1600, 0.55, 0.095, 0, 0.025, 0.48);
    this.steelRing(2349.32, 0.34, 0.028, 0.02, 0.5);
    this.steelRing(1760.0, 0.36, 0.024, 0.07, 0.5);
  }

  public voidImplode() {
    if (!this.canPlay('void', 160)) return;
    // Clean rising vacuum rush -> sharp white flash snap -> colossal sub-drop!
    this.noise('pink', 0.22, 'lowpass', 240, 2800, 3600, 0.65, 0.15, 0, 0.04, 0.25);
    this.tone('sawtooth', 55, 190, 0.22, 0.09, 0, 0.04, 0.2, 1600);
    this.noise('white', 0.18, 'highpass', 1800, 2600, 800, 0.55, 0.19, 0.21, 0.002, 0.45);
    this.subPunch(175, 24, 0.8, 0.32, 0.21, 0.52);
  }

  // =====================================================================
  //                   PICKUPS, PROGRESSION & UI FOLEY
  // =====================================================================

  public pickup(kind: 'xp' | 'coin' | 'heal' | 'magnet' | 'bomb' | 'chest' = 'xp') {
    if (kind === 'magnet') {
      if (!this.canPlay('pickup_mag', 180)) return;
      this.noise('white', 0.32, 'highpass', 1200, 3400, 2400, 0.6, 0.11, 0, 0.025, 0.32);
      this.tone('sine', 120, 240, 0.3, 0.09, 0, 0.02, 0.25);
      return;
    }
    if (kind === 'heal') {
      if (!this.canPlay('pickup_heal', 180)) return;
      this.brassChord([293.66, 440.0], 0.55, 0.062, 0, 0.055, 2200);
      this.noise('white', 0.28, 'highpass', 2800, 3800, 2000, 0.5, 0.055, 0, 0.04, 0.42);
      return;
    }
    if (kind === 'bomb') {
      this.thunder();
      this.subPunch(115, 24, 0.88, 0.34, 0.02, 0.52);
      return;
    }
    if (kind === 'coin') {
      if (!this.canPlay('pickup_coin', 48)) return;
      // Clean sparkling gold coin chink (very bright, crisp metallic!)
      this.coinStep = (this.coinStep + 1) % 3;
      const base = 3950 + this.coinStep * 180 + (Math.random() * 140 - 70);
      this.tone('sine', base, base, 0.1, 0.032, 0, 0.001, 0.22);
      this.tone('sine', base * 1.48, base * 1.48, 0.085, 0.02, 0.012, 0.001, 0.22);
      return;
    }
    if (!this.canPlay('pickup_xp', 75)) return;
    // Whisper-soft airy crystal shimmer (clean & non-fatiguing)
    const f = 1480 * this.j(0.08);
    this.tone('sine', f, f * 1.18, 0.075, 0.022, 0, 0.006, 0.18);
  }

  public cardPick() {
    this.noise('white', 0.04, 'highpass', 2200, 1600, 1100, 0.55, 0.08, 0, 0.001, 0.18);
    this.steelRing(2200, 0.2, 0.034, 0.01, 0.36);
  }

  public chestOpen() {
    // Crisp latch click -> heavy taiko -> radiant heroic brass chord + shimmering bell!
    this.noise('white', 0.045, 'highpass', 1800, 1200, 800, 0.55, 0.12, 0, 0.001, 0.2);
    this.taiko(92, 0.24, 0.04, 0.4);
    this.brassChord([293.66, 440.0, 587.33], 0.95, 0.072, 0.09, 0.06, 3000);
    this.templeBell(587.33, 1.35, 0.048, 0.12);
    this.noise('white', 0.28, 'highpass', 3200, 4400, 2600, 0.55, 0.065, 0.1, 0.02, 0.45);
  }

  public levelUp() {
    this.taiko(88, 0.28, 0, 0.44);
    this.brassChord([146.83, 220.0, 293.66], 0.95, 0.082, 0.03, 0.06, 2800);
    this.templeBell(587.33, 1.25, 0.044, 0.07);
    this.steelRing(2349.32, 0.38, 0.036, 0.09, 0.44);
  }

  public evolve() {
    this.noise('white', 0.3, 'highpass', 1200, 4200, 2800, 0.6, 0.14, 0, 0.05, 0.38);
    this.subPunch(138, 26, 0.85, 0.32, 0.22, 0.52);
    this.taiko(76, 0.3, 0.23, 0.5);
    this.templeBell(293.66, 2.0, 0.075, 0.24);
    this.brassChord([146.83, 220.0, 329.63], 1.35, 0.09, 0.25, 0.08, 3400);
    this.steelRing(2650, 0.52, 0.048, 0.26, 0.52);
  }

  // =====================================================================
  //                   GRAND SIGNATURE ANIME ULTIMATES
  // =====================================================================

  public ultimate(ultId?: string) {
    switch (ultId) {
      case 'malevolent_shrine': {
        this.templeBell(110.0, 2.2, 0.105, 0);
        this.taiko(70, 0.32, 0, 0.52);
        this.brassChord([73.42, 110.0], 1.5, 0.11, 0.04, 0.09, 2200);
        // Razor flurry of bright wide-spectrum slash cuts!
        this.noise('white', 0.18, 'highpass', 1800, 4400, 1200, 0.6, 0.18, 0.08, 0.005, 0.38);
        this.noise('white', 0.16, 'highpass', 2200, 4800, 1400, 0.6, 0.16, 0.22, 0.005, 0.38);
        this.steelRing(2950, 0.24, 0.048, 0.1, 0.42);
        return;
      }
      case 'infinite_void_purple': {
        this.noise('pink', 0.28, 'lowpass', 220, 3200, 4400, 0.65, 0.18, 0, 0.05, 0.28);
        this.tone('sawtooth', 58, 220, 0.28, 0.1, 0, 0.05, 0.22, 1800);
        this.noise('white', 0.36, 'highpass', 1400, 3200, 880, 0.55, 0.24, 0.26, 0.003, 0.55);
        this.subPunch(185, 22, 1.1, 0.36, 0.26, 0.62);
        this.brassChord([110.0, 164.81], 1.25, 0.09, 0.28, 0.08, 2800);
        return;
      }
      case 'excalibur_starfall': {
        this.taiko(80, 0.3, 0, 0.48);
        this.subPunch(145, 28, 0.9, 0.3, 0.03, 0.48);
        this.noise('white', 0.65, 'highpass', 1600, 3800, 1100, 0.55, 0.2, 0.04, 0.015, 0.52);
        this.brassChord([146.83, 220.0, 293.66], 1.45, 0.095, 0.06, 0.08, 3600);
        this.steelRing(3200, 0.45, 0.048, 0.09, 0.5);
        return;
      }
      case 'shinra_bankai': {
        this.templeBell(146.83, 2.0, 0.095, 0);
        this.noise('white', 0.55, 'highpass', 1400, 3600, 950, 0.55, 0.18, 0.03, 0.015, 0.48);
        this.noise('brown', 0.72, 'lowpass', 950, 360, 110, 0.6, 0.22, 0.03, 0.02, 0.5);
        this.steelRing(2750, 0.38, 0.052, 0.05, 0.48);
        this.brassChord([146.83, 220.0], 1.25, 0.088, 0.08, 0.1, 2800);
        return;
      }
      default: {
        // Tsukuyomi Cleave: razor steel draw + crisp white air rip + deep moon-drop boom!
        this.steelRing(2950, 0.32, 0.058, 0, 0.45);
        this.noise('white', 0.36, 'bandpass', 900, 4600, 1000, 0.6, 0.22, 0.025, 0.005, 0.42);
        this.subPunch(152, 26, 0.95, 0.34, 0.04, 0.52);
        this.templeBell(220.0, 1.8, 0.078, 0.06);
        this.brassChord([146.83, 220.0], 1.1, 0.082, 0.07, 0.08, 2800);
      }
    }
  }

  // =====================================================================
  //                  PET SIGNATURE CINEMATIC AUDIO
  // =====================================================================

  public petAttack(kind: PetSoundKind) {
    if (kind === 'bijudama') {
      if (!this.canPlay('pet_biju', 240)) return;
      // Colossal Bijudama: chakra suction -> nuclear white crack -> deep earth-shaking rumble!
      this.noise('pink', 0.15, 'lowpass', 300, 2600, 3200, 0.65, 0.14, 0, 0.02, 0.22);
      this.noise('white', 0.32, 'highpass', 1200, 2600, 720, 0.55, 0.2, 0.11, 0.003, 0.46);
      this.subPunch(160, 24, 0.92, 0.34, 0.11, 0.55);
      this.noise('brown', 0.72, 'lowpass', 780, 260, 85, 0.6, 0.22, 0.13, 0.02, 0.52);
      return;
    }
    if (kind === 'wyvern') {
      if (!this.canPlay('pet_wyvern', 240)) return;
      // Fierce open dragon roar + fiery blast crack!
      this.tone('sawtooth', 125, 58, 0.52, 0.12, 0, 0.025, 0.38, 1900);
      this.noise('white', 0.36, 'highpass', 950, 2200, 620, 0.55, 0.14, 0.02, 0.015, 0.38);
      this.subPunch(145, 30, 0.62, 0.26, 0.06, 0.44);
      return;
    }
    if (kind === 'dragon') {
      if (!this.canPlay('pet_dragon', 240)) return;
      this.noise('white', 0.26, 'highpass', 1800, 3400, 1200, 0.58, 0.13, 0, 0.006, 0.32);
      this.brassChord([196.0], 0.42, 0.065, 0, 0.03, 2800);
      this.subPunch(130, 42, 0.38, 0.18, 0, 0.26);
      return;
    }
    if (kind === 'phoenix') {
      if (!this.canPlay('pet_phoenix', 240)) return;
      // Bright blazing wing flare!
      this.noise('white', 0.34, 'highpass', 1400, 3400, 1100, 0.55, 0.13, 0, 0.012, 0.38);
      this.brassChord([293.66], 0.48, 0.055, 0.02, 0.05, 2400);
      return;
    }
    if (kind === 'heavy') {
      if (!this.canPlay('pet_heavy', 190)) return;
      this.noise('white', 0.14, 'highpass', 1400, 2800, 900, 0.58, 0.11, 0, 0.003, 0.22);
      this.subPunch(138, 42, 0.26, 0.18, 0, 0.18);
      return;
    }
    if (!this.canPlay('pet_light', 230)) return;
    this.noise('white', 0.065, 'highpass', 2200, 3200, 1500, 0.55, 0.06, 0, 0.002, 0.14);
  }

  // =====================================================================
  //               BOSS, CURSE, EVENT & DEFENSE DRAMA
  // =====================================================================

  public curseActivate() {
    if (!this.canPlay('curse', 260)) return;
    this.taiko(68, 0.3, 0, 0.5);
    this.templeBell(110.0, 2.0, 0.095, 0.02);
    this.brassChord([82.41, 116.54], 1.15, 0.088, 0.06, 0.08, 1900);
  }

  public eventStart(eventType?: string) {
    if (!this.canPlay('event_start', 320)) return;
    if (eventType === 'treasure_rush') {
      this.taiko(100, 0.24, 0, 0.4);
      this.steelRing(3200, 0.36, 0.044, 0.04, 0.45);
      this.brassChord([293.66, 440.0], 0.85, 0.068, 0.07, 0.06, 2800);
      return;
    }
    if (eventType === 'spirit_overload') {
      this.noise('white', 0.38, 'highpass', 1200, 3800, 2200, 0.58, 0.12, 0, 0.03, 0.42);
      this.brassChord([220.0, 329.63], 0.9, 0.072, 0.05, 0.07, 2900);
      return;
    }
    this.taiko(76, 0.3, 0, 0.48);
    this.taiko(66, 0.28, 0.24, 0.5);
    this.brassChord([82.41, 123.47], 1.25, 0.092, 0.1, 0.1, 2200);
  }

  public bossSpawn() {
    this.taiko(72, 0.32, 0, 0.52);
    this.taiko(62, 0.3, 0.26, 0.55);
    this.templeBell(98.0, 2.3, 0.095, 0.08);
    this.brassChord([73.42, 110.0], 1.75, 0.11, 0.1, 0.14, 2400);
    this.noise('brown', 1.15, 'lowpass', 420, 180, 75, 0.6, 0.16, 0.08, 0.1, 0.55);
  }

  public playerHurt() {
    if (!this.canPlay('hurt', 110)) return;
    this.subPunch(115, 34, 0.26, 0.25, 0, 0.14);
    this.noise('white', 0.095, 'highpass', 1200, 800, 480, 0.55, 0.15, 0, 0.001, 0.14);
  }

  public perfectDodge() {
    if (!this.canPlay('perfect_dodge', 180)) return;
    this.noise('white', 0.22, 'lowpass', 4800, 1200, 360, 0.6, 0.14, 0, 0.006, 0.38);
    this.subPunch(125, 36, 0.26, 0.15, 0, 0.26);
    this.steelRing(2950, 0.26, 0.044, 0.01, 0.42);
  }

  public comboMilestone(combo: number) {
    if (!this.canPlay('combo_milestone', 420)) return;
    const lift = combo >= 100 ? 1.12 : combo >= 50 ? 1.06 : 1.0;
    this.taiko(94 * lift, 0.24, 0, 0.42);
    this.brassChord([146.83 * lift, 220.0 * lift], 0.58, 0.072, 0.02, 0.03, 2800);
    this.steelRing(2800 * lift, 0.24, 0.036, 0.02, 0.38);
  }

  public bossDefeat() {
    this.noise('white', 0.36, 'highpass', 1200, 2800, 800, 0.55, 0.18, 0, 0.003, 0.48);
    this.subPunch(140, 22, 1.1, 0.36, 0, 0.6);
    this.taiko(76, 0.32, 0.08, 0.55);
    this.templeBell(196.0, 2.4, 0.09, 0.1);
    this.brassChord([146.83, 220.0, 293.66], 1.65, 0.095, 0.16, 0.11, 3200);
  }
}

export const soundEngine = new SoundEngine();
