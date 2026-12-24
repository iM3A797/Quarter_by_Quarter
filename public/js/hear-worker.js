// Quarter by Quarter · listening to a recording, in the background, on this device
// Runs the Quran Muaalem model (obadx/muaalem-fastconformer-base-v1, Quran Muaalem License 1.0) with Google's LiteRT.js.
// The recording never leaves the device: only the model's files are downloaded, once, and checked before use.
// How the sound is cut into pieces follows the model's own description (LITERT_STREAMING.md in its repository).
'use strict';

importScripts('/js/vendor/litert.js');

const RUNTIME = 'https://cdn.jsdelivr.net/npm/@litertjs/core@2.6.0/wasm/';
const REPO = 'https://huggingface.co/obadx/muaalem-fastconformer-base-v1/resolve/72a26d0765c70f8359b83972d034fbd11022acc8/';
const MODEL = [
  { url: REPO + 'fastconformer_streaming_processor_f32.tflite', bytes: 1187284, sha: '22a1974947a1d46fb38a7d4193aa4765801f711504802456de7ae0a0544ccf2b' },
  { url: REPO + 'fastconformer_streaming_int8.tflite', bytes: 120192384, sha: '882353de75defb2fd9c28f671497da848ebd8bc0f124aa1639a09f489bca9677' },
];
// the runtime for this browser: a script and its program. They run in our page's name, so they too must be the expected files.
const ENGINE = {
  new: [{ url: RUNTIME + 'litert_wasm_internal.js', bytes: 278825, sha: '43bc8c66b43e04630337c90edcea16b133a9f543d008e496a1550d3a229bc9ac' },
    { url: RUNTIME + 'litert_wasm_internal.wasm', bytes: 11131135, sha: '13db768de5c7a087517e46a0172c81102a7983bd159e6e47b0a0b933bae60014' }],
  old: [{ url: RUNTIME + 'litert_wasm_compat_internal.js', bytes: 279036, sha: 'cffb7bebb9411e2160d711ccff00c3921b0031a66a692f58c25ce8204b7ec541' },
    { url: RUNTIME + 'litert_wasm_compat_internal.wasm', bytes: 10948854, sha: '4190033238e53ec86b832bad4649851ad111025c226c1688cfae20e1f8fe8926' }],
};
let list = null;
const files = async () => (list ||= [...((await LiteRt.supportsFeature('relaxedSimd')) ? ENGINE.new : ENGINE.old), ...MODEL]);
const STORE = 'qbq-hear-v1';                       // one cache for each version of the files
const RATE = 16000, FRAME = 0.04;                  // samples a second; seconds in one of the model's steps
const LETTERS = [...'\0\0ءبتثجحخدذرزسشصضطظعغفقكلمنهوياۦۥَُِ۪ـٲڇں۾ؙۜ'];
const FATHA = LETTERS.indexOf('َ');                 // then ḍammah and kasrah
const PHONEMES = 4, LEVELS = 11;                   // which of the model's outputs are the sounds, and how many come first

async function stored() {
  try { const c = await caches.open(STORE); for (const f of await files()) if (!(await c.match(f.url))) return false; return true; } catch (e) { return false; }
}
async function file(f, got) {
  let cache = null; try { cache = await caches.open(STORE); } catch (e) { /* kept in memory only */ }
  const old = cache && await cache.match(f.url), name = f.url.split('/').pop();
  if (old) { got(f.bytes); return new Uint8Array(await old.arrayBuffer()); }
  const r = await fetch(f.url, { mode: 'cors', credentials: 'omit' });
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  const all = new Uint8Array(f.bytes), rd = r.body.getReader(); let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; if (n + value.length > f.bytes) throw new Error(`${name}: too long`); all.set(value, n); n += value.length; got(value.length); }
  const sum = [...new Uint8Array(await crypto.subtle.digest('SHA-256', all))].map((x) => x.toString(16).padStart(2, '0')).join('');
  if (n !== f.bytes || sum !== f.sha) throw new Error(`${name}: not the expected file`);
  if (cache) { try { await cache.put(f.url, new Response(all, { headers: { 'content-type': 'application/octet-stream' } })); for (const k of await caches.keys()) if (k.startsWith('qbq-hear-') && k !== STORE) await caches.delete(k); } catch (e) { /* no room: it will be downloaded again */ } }
  return all;
}

let ready = null;
function load(say) {
  return (ready ||= (async () => {
    const all = await files(), total = all.reduce((s, f) => s + f.bytes, 0), have = await stored(); let n = 0, told = 0;
    const got = (k) => { n += k; if (!have && (n - told > total / 200 || n === total)) { told = n; say('getting', n / total); } };
    const blob = async (f, type) => URL.createObjectURL(new Blob([await file(f, got)], { type }));
    const script = await blob(all[0], 'text/javascript'), wasm = await blob(all[1], 'application/wasm');
    self.Module = { locateFile: () => wasm };
    await LiteRt.loadLiteRt(`${script}#litert.js`);
    const models = [];
    for (const f of all.slice(2)) models.push(await LiteRt.loadAndCompile(await file(f, got), { accelerator: 'wasm', cpuOptions: { numThreads: 1 } }));
    URL.revokeObjectURL(script); URL.revokeObjectURL(wasm);
    return { mel: models[0], ear: models[1] };
  })().catch((e) => { ready = null; throw e; }));
}

const T = (data, shape) => new LiteRt.Tensor(data, shape);
// the sound as the model sees it: 80 bands for every 10 ms
async function spectrum(M, wav) {
  const CHUNK = 8560, STEP = 8320, PAD = 120, OUT = 55, frames = [];
  const count = Math.max(1, Math.floor((wav.length - CHUNK) / STEP) + 2);
  for (let c = 0; c < count; c++) {
    const from = c * STEP, x = new Float32Array(CHUNK + PAD);
    if (from >= wav.length && c) break;
    x.set(wav.subarray(from, Math.min(wav.length, from + CHUNK)), PAD);
    const a = T(x, [1, CHUNK + PAD]), b = T(new Int32Array([CHUNK + PAD]), [1]);
    const out = await M.mel.run([a, b]); a.delete(); b.delete();
    const d = await out[0].data(), last = from + CHUNK >= wav.length;
    for (let t = c ? 2 : 0; t < (last && c ? OUT : OUT - 1); t++) { const f = new Float32Array(80); for (let k = 0; k < 80; k++) f[k] = d[k * OUT + t]; frames.push(f); }
    out.forEach((o) => o.delete());
    if (last) break;
  }
  frames.length = Math.min(frames.length, Math.floor((wav.length + PAD) / 160) + 1);
  return frames;
}
// sounds and when they were heard. The model reads about half a second at a time and remembers what came before.
async function listen(M, frames, say) {
  const IN = 57, FIRST = 49, NEXT = 52, BACK = 5, STEPS = 13, spec = M.ear.getInputDetails().slice(1);
  let mem = spec.map((d) => { const n = d.shape.reduce((a, b) => a * b, 1); return T(d.dtype === 'int32' ? new Int32Array(n) : new Float32Array(n), Array.from(d.shape)); });
  const out = [], steps = Math.max(1, Math.ceil((frames.length - FIRST + BACK) / NEXT) + 1), most = Math.floor((Math.floor(frames.length / 2) + 1) / 2) + 1;
  let prev = 0, at = 0, told = 0;
  for (let s = 0; s < steps; s++) {
    const from = s ? FIRST - BACK + NEXT * (s - 1) : 0, skip = s ? 0 : 8;
    if (s && from >= frames.length) break;
    const x = new Float32Array(80 * IN);
    for (let t = skip; t < IN; t++) { const f = frames[from + t - skip]; if (f) for (let k = 0; k < 80; k++) x[k * IN + t] = f[k]; }
    const m = T(x, [1, 80, IN]), res = await M.ear.run([m, ...mem]);
    m.delete(); mem.forEach((o) => o.delete());
    const lg = await res[PHONEMES].data(), V = res[PHONEMES].shape[2];
    for (let t = 0; t < STEPS && at < most; t++, at++) {
      let best = 0; for (let v = 1; v < V; v++) if (lg[t * V + v] > lg[t * V + best]) best = v;
      if (best !== prev && best > 1) {
        const h = { c: LETTERS[best], t: at * FRAME };
        // for a short vowel: how likely the model found each of the three (fatḥah, ḍammah, kasrah)
        if (best >= FATHA && best <= FATHA + 2) { let sum = 0; for (let v = 0; v < V; v++) sum += Math.exp(lg[t * V + v] - lg[t * V + best]); h.v = [0, 1, 2].map((d) => +(Math.exp(lg[t * V + FATHA + d] - lg[t * V + best]) / sum).toFixed(3)); }
        out.push(h);
      }
      prev = best;
    }
    res.slice(0, LEVELS + 1).forEach((o) => o.delete());
    mem = res.slice(LEVELS + 1);
    const p = (s + 1) / steps; if (p - told > 0.01) { told = p; say('judging', p); }
  }
  mem.forEach((o) => o.delete());
  return out;
}

onmessage = async ({ data: q }) => {
  const say = (what, p) => postMessage({ id: q.id, what, p });
  try {
    if (q.ask === 'ready') { postMessage({ id: q.id, done: { ready: await stored(), mb: Math.round((await files()).reduce((s, f) => s + f.bytes, 0) / 1e6) } }); return; }
    const M = await load(say);
    // half a second of quiet on both sides, so the first and last words are heard whole
    const n = q.pieces.reduce((s, p) => s + p.length, 0), pad = RATE / 2, wav = new Float32Array(n + 2 * pad); let k = pad;
    for (const p of q.pieces) { for (let i = 0; i < p.length; i++) wav[k + i] = p[i] / 32768; k += p.length; }
    const heard = await listen(M, await spectrum(M, wav), say);
    postMessage({ id: q.id, done: heard.map((h) => ({ ...h, t: Math.max(0, h.t - pad / RATE) })) });
  } catch (e) { postMessage({ id: q.id, error: String((e && e.message) || e) }); }
};
