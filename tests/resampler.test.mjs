// The recorder's resampler: speech passes unchanged, sounds above 8 kHz are removed, and feeding in pieces changes nothing.
// Run: node tests/resampler.test.mjs
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const js = (f) => readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'js', f), 'utf8');
let Rec; const box = { AudioWorkletProcessor: class { constructor() { this.port = { posted: [], postMessage(m) { this.posted.push(m); } }; } }, registerProcessor: (n, c) => { Rec = c; }, sampleRate: 48000, console };
vm.createContext(box);
const Resampler = vm.runInContext(js('rec-core.js') + '\nResampler', box);
vm.runInContext(js('rec-worklet.js'), box);
let failed = 0; const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };
const tone = (f, sr, s) => Float32Array.from({ length: Math.round(sr * s) }, (_, i) => Math.sin(2 * Math.PI * f * i / sr));
const level = (x) => { const m = x.slice(400, x.length - 400); return 20 * Math.log10(Math.sqrt(m.reduce((a, v) => a + v * v, 0) / m.length) * Math.SQRT2 + 1e-9); };
for (const sr of [48000, 44100, 96000, 24000, 16000, 8000]) {
  const run = (f, piece = 128) => { const r = new Resampler(sr, 16000), x = tone(f, sr, 1), out = []; for (let i = 0; i < x.length; i += piece) out.push(...r.push(x.subarray(i, i + piece))); return Float32Array.from(out); };
  const y = run(1000);
  check(Math.abs(y.length - 16000) < 60, `${sr} Hz: one second stays one second (${y.length})`);
  const lows = [100, 300, 1000, 3000, ...(sr > 12000 ? [5500] : [])].map((f) => level(run(f)));
  check(lows.every((d) => Math.abs(d) < 0.6), `${sr} Hz: speech passes (${lows.map((d) => d.toFixed(2)).join(', ')} dB)`);
  if (sr > 22000) { const h = [9500, 11000].filter((f) => f < sr / 2).map((f) => level(run(f))); check(h.every((d) => d < -45), `${sr} Hz: above 8 kHz is removed (${h.map((d) => d.toFixed(0)).join(', ')} dB)`); }
  const a = run(700, 128), b = run(700, 4096); let d = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) d = Math.max(d, Math.abs(a[i] - b[i]));
  check(d < 1e-6, `${sr} Hz: pieces make no difference`);
}
// the processor: chunks, pause and stop
const p = new Rec(), t = tone(440, 48000, 2); const feed = (from, to) => { for (let i = from; i < to; i += 128) p.process([[t.subarray(i, i + 128)]]); };
feed(0, 48000); p.port.onmessage({ data: 'pause' }); feed(48000, 60000); p.port.onmessage({ data: 'resume' }); feed(60000, 84000); p.port.onmessage({ data: 'stop' });
const n = p.port.posted.filter((m) => m.pcm).reduce((s, m) => s + m.pcm.length, 0);
check(Math.abs(n - 24000) < 40 && p.port.posted.at(-1).end === true, `recording: ${(n / 16000).toFixed(2)} s kept from 1.5 s spoken and 0.25 s paused`);
check(p.process([[t.subarray(0, 128)]]) === false, 'the microphone is let go after stop');
if (failed) { console.log(`${failed} check(s) failed`); process.exit(1); }
console.log('all recorder checks passed');
