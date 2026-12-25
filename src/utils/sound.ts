/**
 * Lightweight Web Audio synthesizer for crisp, non-intrusive feedback sounds.
 * Zero external audio assets required.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick(enabled: boolean): void {
    if (!enabled) return;
    this.playTone(540, 0.06, 'sine', 0.06);
  }

  playCorrect(enabled: boolean): void {
    if (!enabled) return;
    this.playTone(523.25, 0.16, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.2, 'triangle', 0.1, 0.08);
    this.playTone(783.99, 0.28, 'sine', 0.09, 0.16);
  }

  playWrong(enabled: boolean): void {
    if (!enabled) return;
    this.playTone(260, 0.18, 'sawtooth', 0.06, 0);
    this.playTone(196, 0.26, 'triangle', 0.08, 0.12);
  }

  playComplete(enabled: boolean): void {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.34, 'triangle', 0.09, idx * 0.09);
    });
  }
}

export const soundEngine = new SoundEngine();
