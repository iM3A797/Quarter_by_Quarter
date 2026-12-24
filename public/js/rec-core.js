// Quarter by Quarter · turning microphone sound into 16 kHz mono pieces of half a second
// Used on the audio thread by rec-worklet.js, and in the page itself on browsers where that thread doesn't start.
'use strict';

// Rational resampler with a low-pass filter (windowed sinc), so sounds above 8 kHz don't fold back into the speech.
// It keeps its place between calls: feeding a recording in pieces gives the same samples as feeding it at once.
class Resampler {
  constructor(from, to) {
    const gcd = (a, b) => (b ? gcd(b, a % b) : a), g = gcd(from, to);
    this.up = to / g; this.down = from / g;
    const cut = 0.46 * Math.min(1, to / from), half = Math.ceil(16 / Math.min(1, to / from)); // in input samples
    this.half = half; this.taps = [];
    for (let p = 0; p < this.up; p++) {
      const t = new Float32Array(half * 2); let sum = 0;
      for (let k = 0; k < half * 2; k++) {
        const x = k - half + 1 - p / this.up, y = 2 * Math.PI * cut * x, r = x / half;
        t[k] = Math.abs(r) >= 1 ? 0 : (Math.abs(x) < 1e-9 ? 1 : Math.sin(y) / y) * (0.42 + 0.5 * Math.cos(Math.PI * r) + 0.08 * Math.cos(2 * Math.PI * r));
        sum += t[k];
      }
      for (let k = 0; k < half * 2; k++) t[k] /= sum;
      this.taps.push(t);
    }
    this.buf = new Float32Array(half - 1); this.pos = half - 1; this.phase = 0; // starts with silence before the first sample
  }
  push(input) {
    if (this.up === this.down) return input;
    const b = new Float32Array(this.buf.length + input.length); b.set(this.buf); b.set(input, this.buf.length);
    const out = [];
    while (this.pos + this.half < b.length) {
      const t = this.taps[this.phase], at = this.pos - this.half + 1; let s = 0;
      for (let k = 0; k < t.length; k++) s += b[at + k] * t[k];
      out.push(s);
      this.phase += this.down; this.pos += Math.floor(this.phase / this.up); this.phase %= this.up;
    }
    const keep = Math.max(0, this.pos - this.half + 1);
    this.buf = b.slice(keep); this.pos -= keep;
    return Float32Array.from(out);
  }
}

// Collects the sound and hands out { pcm: Int16Array, peak, rms }; "pause", "resume" and "stop" control it.
class RecCore {
  constructor(rate, post) {
    this.rs = new Resampler(rate, 16000); this.post = post;
    this.out = new Int16Array(8000); this.n = 0; this.peak = 0; this.sum = 0;
    this.on = true; this.done = false;
  }
  tell(what) {
    if (what === 'pause') { this.on = false; this.flush(); }
    if (what === 'resume') this.on = true;
    if (what === 'stop' && !this.done) { this.on = false; this.flush(); this.done = true; this.post({ end: true }); }
  }
  flush() {
    if (!this.n) return;
    this.post({ pcm: this.out.slice(0, this.n), peak: this.peak, rms: Math.sqrt(this.sum / this.n) });
    this.n = 0; this.peak = 0; this.sum = 0;
  }
  push(ch) {                                     // one Float32Array for each channel
    if (!this.on || !ch || !ch.length || !ch[0].length) return;
    let x = ch[0];
    if (ch.length > 1) { x = new Float32Array(ch[0].length); for (const c of ch) for (let i = 0; i < x.length; i++) x[i] += c[i] / ch.length; }
    for (const v of this.rs.push(x)) {
      const s = Math.max(-1, Math.min(1, v));
      this.out[this.n++] = Math.round(s * 32767);
      this.sum += s * s; if (Math.abs(s) > this.peak) this.peak = Math.abs(s);
      if (this.n === this.out.length) this.flush();
    }
  }
}
globalThis.RecCore = RecCore;
