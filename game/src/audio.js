// Lumen Tide — all sound is synthesized live with WebAudio, no audio files.
// Tiny blips and sweeps: a pluck when plankton is eaten, a low thud on a hit,
// a rising arpeggio on a wave clear. The context starts on first input.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.melodyTimer = 0;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.16;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, seconds, type, volume, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  pluck(combo) {
    const step = Math.min(combo, 12);
    this.tone(520 * Math.pow(1.059, step), 0.16, 'sine', 0.9, 780 * Math.pow(1.059, step));
  }

  thud() {
    this.tone(140, 0.35, 'sawtooth', 0.9, 42);
    this.tone(70, 0.4, 'triangle', 0.8, 30);
  }

  powerup() {
    this.tone(660, 0.12, 'triangle', 0.7);
    setTimeout(() => this.tone(880, 0.12, 'triangle', 0.7), 90);
    setTimeout(() => this.tone(1320, 0.2, 'triangle', 0.6), 180);
  }

  waveClear() {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'sine', 0.6), i * 110));
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.3, 'triangle', 0.6), i * 160));
  }

  shieldBreak() {
    this.tone(980, 0.18, 'square', 0.5, 320);
  }

  // A soft two-note tide motif that drifts under play, every few seconds.
  ambience(dt) {
    if (!this.ctx || this.muted) return;
    this.melodyTimer -= dt;
    if (this.melodyTimer > 0) return;
    this.melodyTimer = 4.5 + Math.random() * 2;
    const notes = [262, 294, 330, 392];
    const base = notes[Math.floor(Math.random() * notes.length)];
    this.tone(base, 1.4, 'sine', 0.12, base * 1.01);
    setTimeout(() => this.tone(base * 1.5, 1.2, 'sine', 0.09), 700);
  }
}
