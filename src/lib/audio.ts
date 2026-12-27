class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'triangle', gainVal = 0.08, delay = 0, endFreq?: number) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  horn() {
    this.tone(490, 0.11, 'sawtooth', 0.055, 0, 515);
    this.tone(610, 0.11, 'triangle', 0.04, 0, 625);
    this.tone(490, 0.14, 'sawtooth', 0.055, 0.15, 510);
    this.tone(610, 0.14, 'triangle', 0.04, 0.15, 620);
  }

  coin() {
    this.tone(880, 0.08, 'sine', 0.07, 0);
    this.tone(1174, 0.14, 'triangle', 0.06, 0.05);
  }

  kottuBoost() {
    // Rhythmic sizzling wok clatter
    for (let i = 0; i < 6; i++) {
      this.tone(320 + i * 70, 0.05, 'square', 0.035, i * 0.045, 180 + i * 90);
    }
    this.tone(523, 0.25, 'triangle', 0.07, 0.25, 1046);
  }

  heal() {
    this.tone(392, 0.18, 'sine', 0.07, 0);
    this.tone(494, 0.18, 'sine', 0.07, 0.08);
    this.tone(587, 0.28, 'triangle', 0.08, 0.16);
  }

  hit() {
    this.tone(150, 0.2, 'sawtooth', 0.09, 0, 52);
  }

  splash() {
    this.tone(420, 0.09, 'sine', 0.06, 0, 740);
    this.tone(660, 0.12, 'triangle', 0.05, 0.06, 360);
  }

  shutter() {
    this.tone(1400, 0.03, 'square', 0.04, 0, 420);
    this.tone(720, 0.06, 'triangle', 0.06, 0.04, 980);
  }

  drum(lane: number) {
    const freqs = [150, 220, 310];
    const base = freqs[lane % 3] ?? 180;
    this.tone(base, 0.14, 'triangle', 0.11, 0, base * 0.55);
    this.tone(base * 2.2, 0.06, 'sine', 0.04, 0);
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => this.tone(n, 0.22, 'triangle', 0.075, idx * 0.09));
  }
}

export const sound = new SoundEngine();
