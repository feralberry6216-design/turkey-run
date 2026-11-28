// All sound is synthesised with WebAudio: no audio files, no network.
// A cheerful plucked melody loops while the turkey runs; short blips mark
// jumps, pickups, stumbles and the escape fanfare.

const MELODY = [523, 659, 784, 659, 587, 659, 784, 1047, 880, 784, 659, 587, 523, 0, 587, 659];
const BASS = [131, 98, 110, 131, 98, 110, 131, 165];

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.step = 0;
  }

  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, gain, when = 0, slideTo = 0) {
    if (this.muted || !this.context) return;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const amp = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.context.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  jump() { this.tone(320, 0.16, 'square', 0.06, 0, 640); }
  dash() { this.tone(500, 0.12, 'sawtooth', 0.05, 0, 980); }
  corn() { this.tone(880, 0.09, 'sine', 0.09); this.tone(1318, 0.12, 'sine', 0.07, 0.07); }
  pie() { this.tone(523, 0.1, 'triangle', 0.1); this.tone(659, 0.1, 'triangle', 0.1, 0.09); this.tone(784, 0.18, 'triangle', 0.1, 0.18); }
  feather() { this.tone(1047, 0.12, 'sine', 0.08); this.tone(1568, 0.2, 'sine', 0.07, 0.1); }
  thud() { this.tone(140, 0.22, 'sawtooth', 0.12, 0, 55); }
  knifeWhistle() { this.tone(1800, 0.25, 'sine', 0.04, 0, 500); }
  alarm() { this.tone(660, 0.12, 'square', 0.05); this.tone(440, 0.12, 'square', 0.05, 0.14); }
  win() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.11, i * 0.13));
  }
  lose() {
    [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.1, i * 0.17));
  }

  startMusic() {
    this.ensure();
    if (this.musicTimer || !this.context) return;
    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const i = this.step % MELODY.length;
      const note = MELODY[i];
      if (note) this.tone(note, 0.22, 'triangle', 0.045);
      if (i % 2 === 0) this.tone(BASS[(this.step / 2) % BASS.length | 0], 0.4, 'sine', 0.05);
      this.step += 1;
    }, 230);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
