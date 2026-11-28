// Pure Web Audio API sound & gentle music-box synthesizer
// Starts strictly on user interaction (no autoplay before click).

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted = false;
  private isMusicPlaying = false;
  private noteIndex = 0;

  // Gentle dreamy lullaby melody in F major (frequencies in Hz)
  private readonly melody: Array<{ note: number; dur: number }> = [
    { note: 523.25, dur: 0.65 }, // C5
    { note: 659.25, dur: 0.65 }, // E5
    { note: 698.46, dur: 0.65 }, // F5
    { note: 880.0, dur: 0.95 },  // A5
    { note: 783.99, dur: 0.65 }, // G5
    { note: 698.46, dur: 0.65 }, // F5
    { note: 659.25, dur: 0.95 }, // E5
    { note: 587.33, dur: 0.65 }, // D5
    { note: 523.25, dur: 0.65 }, // C5
    { note: 587.33, dur: 0.65 }, // D5
    { note: 659.25, dur: 0.95 }, // E5
    { note: 523.25, dur: 1.1 },  // C5
  ];

  private ensureContext(): AudioContext | null {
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

  public startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    this.scheduleNextNote();
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  private scheduleNextNote(): void {
    if (!this.isMusicPlaying) return;
    const item = this.melody[this.noteIndex % this.melody.length];
    this.noteIndex += 1;

    if (!this.isMuted) {
      this.playMusicBoxTone(item.note, 0.045, item.dur * 1.4);
      // Soft harmonic bass every 4 notes
      if ((this.noteIndex - 1) % 4 === 0) {
        this.playWarmPad(item.note / 2, 0.025, item.dur * 2.4);
      }
    }

    window.setTimeout(() => {
      this.scheduleNextNote();
    }, item.dur * 1000);
  }

  private playMusicBoxTone(freq: number, volume: number, duration: number): void {
    const ctx = this.ctx;
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private playWarmPad(freq: number, volume: number, duration: number): void {
    const ctx = this.ctx;
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playPetSound(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;

    // Cute soft plush boop + sparkle
    const base = 520 + Math.random() * 180;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + 0.12);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playMagicBurst(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      window.setTimeout(() => {
        this.playMusicBoxTone(n, 0.07, 0.8);
      }, idx * 75);
    });
  }

  public playHeartFull(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
    notes.forEach((n, idx) => {
      window.setTimeout(() => {
        this.playMusicBoxTone(n, 0.08, 1.0);
      }, idx * 95);
    });
  }

  public playTransition(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const notes = [659.25, 783.99, 987.77];
    notes.forEach((n, idx) => {
      window.setTimeout(() => {
        this.playMusicBoxTone(n, 0.055, 0.65);
      }, idx * 80);
    });
  }

  public playStanzaChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    this.playMusicBoxTone(880, 0.03, 0.7);
  }
}

export const soundEngine = new SoundEngine();
