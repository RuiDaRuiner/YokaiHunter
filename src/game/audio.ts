class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;
  private activeVoices = 0;
  private readonly maxVoices = 14;
  private lastPlayed: Record<string, number> = {};

  public unlock() {
    if (this.muted) return;
    if (typeof navigator !== 'undefined' && 'userActivation' in navigator) {
      const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
      if (ua && !ua.hasBeenActive) return;
    }
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private canPlay(key: string, cooldownMs: number): boolean {
    if (this.muted || !this.ctx || this.activeVoices >= this.maxVoices) return false;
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
    volume = 0.08
  ) {
    if (this.muted || !this.ctx || this.activeVoices >= this.maxVoices) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    this.activeVoices++;
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public slash(pitchVar = 1) {
    if (!this.canPlay('slash', 65)) return;
    this.playTone(540 * pitchVar, 160 * pitchVar, 0.11, 'sawtooth', 0.045);
    this.playTone(900 * pitchVar, 320 * pitchVar, 0.08, 'triangle', 0.035);
  }

  public shoot(pitchVar = 1) {
    if (!this.canPlay('shoot', 55)) return;
    this.playTone(720 * pitchVar, 260 * pitchVar, 0.09, 'triangle', 0.04);
  }

  public hit(isCrit: boolean) {
    if (!this.canPlay(isCrit ? 'crit' : 'hit', isCrit ? 60 : 52)) return;
    if (isCrit) {
      this.playTone(980, 210, 0.14, 'square', 0.065);
      this.playTone(180, 60, 0.16, 'sawtooth', 0.07);
    } else {
      const jitter = 0.92 + Math.random() * 0.16;
      this.playTone(260 * jitter, 110 * jitter, 0.065, 'triangle', 0.048);
    }
  }

  public kill() {
    if (!this.canPlay('kill', 55)) return;
    const jitter = 0.9 + Math.random() * 0.2;
    this.playTone(420 * jitter, 880 * jitter, 0.1, 'sine', 0.05);
  }

  public dash() {
    if (!this.canPlay('dash', 80)) return;
    this.playTone(320, 920, 0.14, 'sine', 0.05);
    this.playTone(180, 80, 0.16, 'triangle', 0.04);
  }

  public pickup() {
    if (!this.canPlay('pickup', 48)) return;
    this.playTone(680 + Math.random() * 140, 1080, 0.065, 'sine', 0.032);
  }

  public levelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, n * 1.02, 0.22, 'triangle', 0.065), i * 65);
    });
  }

  public ultimate() {
    this.playTone(140, 48, 0.55, 'sawtooth', 0.09);
    this.playTone(880, 220, 0.45, 'square', 0.05);
    setTimeout(() => this.playTone(1320, 440, 0.35, 'triangle', 0.06), 100);
  }

  public bossSpawn() {
    this.playTone(95, 42, 0.75, 'sawtooth', 0.09);
    this.playTone(190, 84, 0.65, 'square', 0.04);
  }

  public playerHurt() {
    if (!this.canPlay('hurt', 110)) return;
    this.playTone(220, 65, 0.2, 'sawtooth', 0.09);
  }

  public bossDefeat() {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, n * 1.03, 0.35, 'triangle', 0.075), i * 80);
    });
  }
}

export const soundEngine = new SoundEngine();
