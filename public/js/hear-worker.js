// Quarter by Quarter · listening to a recording, in the background, on this device
// Runs the Quran Muaalem model (obadx/muaalem-fastconformer-base-v1, Quran Muaalem License 1.0) with Google's LiteRT.js.
// The recording never leaves the device: only the model's files are downloaded, once, and checked before use.
// How the sound is cut into pieces follows the model's own description (LITERT_STREAMING.md in its repository).
// Phones have little memory: the model goes from the cache into the runtime 8 MB at a time, and the recording is read as
// it is needed, so neither is ever held whole a second time.
'use strict';

importScripts('/js/vendor/litert.js');

const RUNTIME = 'https://cdn.jsdelivr.net/npm/@litertjs/core@2.6.0/wasm/';
const REPO = 'https://huggingface.co/obadx/muaalem-fastconformer-base-v1/resolve/72a26d0765c70f8359b83972d034fbd11022acc8/';
const PIECE = 8 << 20;                             // files are kept in pieces of 8 MB; `sums` has the SHA-256 of each
// the runtime for this browser: a script and its program. They run in our page's name, so they too must be the expected files.
const ENGINE = {
  new: [{ url: RUNTIME + 'litert_wasm_internal.js', bytes: 278825, sums: [
      '43bc8c66b43e04630337c90edcea16b133a9f543d008e496a1550d3a229bc9ac',
    ] },
    { url: RUNTIME + 'litert_wasm_internal.wasm', bytes: 11131135, sums: [
      'cad4dcd58b41738fa5f9a58cbcc42c3c41ace9768289435ef9c21302daef4c63',
      '73d7435364ae53156bd9af2a6a6c54e7d0dfe636cf4053a1c3ff0bd8c72ab4a1',
    ] }],
  old: [{ url: RUNTIME + 'litert_wasm_compat_internal.js', bytes: 279036, sums: [
      'cffb7bebb9411e2160d711ccff00c3921b0031a66a692f58c25ce8204b7ec541',
    ] },
    { url: RUNTIME + 'litert_wasm_compat_internal.wasm', bytes: 10948854, sums: [
      'a395af4e3232ee897422c4a47a94f7b02cb80032e0bbf8701b3fca72e245e7e1',
      'ff5f3487d24f0d24026a41a554abd1334705f05984ae0daf70005d54718ab3fc',
    ] }],
};
const MODEL = [
  { url: REPO + 'fastconformer_streaming_processor_f32.tflite', bytes: 1187284, sums: [
    '22a1974947a1d46fb38a7d4193aa4765801f711504802456de7ae0a0544ccf2b',
  ] },
  { url: REPO + 'fastconformer_streaming_int8.tflite', bytes: 120192384, sums: [
    'e6f739cb0dc0d492fa92415c324a01a966891210b26762043334225692aff2e6',
    '192187a5f2e29bfcb320d73d9911ec94240effe5607c3850030d22da9178c201',
    'ab525925fb2ddaec0ec0574a745f26e3302c08d3b99388bd367002d73bb84de8',
    '285220089c727f24983fa0fb93751ccaa23522ab56e44f0e667e3620ef3d99fa',
    '0858004397883f9cde0cec402372ba385c8bd8775313d73dad2c8879859c1915',
    '76170ffd505bed2e7393172b9331154d8d92ee35f598dcbd610d6c6712ee4a9e',
    '353a61e5d13a5f323692ea028f7a9fc190d4dcccd45cce76f5619f4509568eb6',
    '638657f5da4c7a9eec3cf9697856cd40748f58433aa48ab31f969b33bce8a15f',
    'b50ad811bc5c368d41aca8ac0e3bedd87d38a577da0085dcd97755e95a36d6bf',
    '594e3ce1577da2878d8cc77037d4a5e752f022bbfbeedbf487fdf4aa26cf7f34',
    '7ff9325b7d10ecf908150659449125e2b5ddd8b9ac72605aca5ab379961b43a2',
    'a2ea603da5473c1e1d289f1825427ee02f0841eda16e72ed6a86d71f9acc81d0',
    '5600884508e3adb602b0d544cff4f6d14a51519f2190f2f5c4d23e2ea5dafea3',
    'e3e1b097337855ccbae15cf049ff498897156e007fd7221e277e3b4feed003f5',
    '934ef69063190d712349268d3a4e26c95431ea45f7515844b774ba7d842a5fd2',
  ] },
];
let list = null;
const files = async () => (list ||= [...((await LiteRt.supportsFeature('relaxedSimd')) ? ENGINE.new : ENGINE.old), ...MODEL]);
const STORE = 'qbq-hear-v2';                       // one cache for each version of the files
const RATE = 16000, FRAME = 0.04;                  // samples a second; seconds in one of the model's steps
const LETTERS = [...'\0\0ءبتثجحخدذرزسشصضطظعغفقكلمنهوياۦۥَُِ۪ـٲڇں۾ؙۜ'];
const FATHA = LETTERS.indexOf('َ');                 // then ḍammah and kasrah
const PHONEMES = 4, LEVELS = 11;                   // which of the model's outputs are the sounds, and how many come first

// ---- the files
const held = new Map();                            // pieces that could not be stored (no room, private browsing)
const key = (f, k) => `${f.url}?piece=${k}`;
const store = async () => { try { return await caches.open(STORE); } catch (e) { return null; } };
async function stored() {
  const c = await store(); if (!c) return false;
  for (const f of await files()) for (let k = 0; k < f.sums.length; k++) if (!(await c.match(key(f, k)))) return false;
  return true;
}
async function has(f) { const c = await store(); for (let k = 0; k < f.sums.length; k++) if (!held.has(key(f, k)) && !(c && await c.match(key(f, k)))) return false; return true; }
async function piece(f, k) {
  if (held.has(key(f, k))) { const p = held.get(key(f, k)); held.delete(key(f, k)); return p; }
  const c = await store(), r = c && await c.match(key(f, k));
  if (!r) throw new Error('a file is missing');
  return new Uint8Array(await r.arrayBuffer());
}
async function download(f, got) {
  const name = f.url.split('/').pop(), c = await store(), r = await fetch(f.url, { mode: 'cors', credentials: 'omit' });
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  const rd = r.body.getReader(), size = (k) => Math.min(PIECE, f.bytes - k * PIECE);
  let k = 0, part = new Uint8Array(size(0)), fill = 0;
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    for (let v = value; v.length;) {
      if (k >= f.sums.length) throw new Error(`${name}: too long`);
      const n = Math.min(v.length, part.length - fill);
      part.set(v.subarray(0, n), fill); fill += n; v = v.subarray(n); got(n);
      if (fill < part.length) continue;
      const sum = [...new Uint8Array(await crypto.subtle.digest('SHA-256', part))].map((x) => x.toString(16).padStart(2, '0')).join('');
      if (sum !== f.sums[k]) throw new Error(`${name}: not the expected file`);
      try { if (!c) throw new Error('no cache'); await c.put(key(f, k), new Response(part)); } catch (e) { held.set(key(f, k), part); }
      k++; fill = 0; part = k < f.sums.length ? new Uint8Array(size(k)) : new Uint8Array(0);
    }
  }
  if (k !== f.sums.length) throw new Error(`${name}: cut short`);
}

let ready = null;
function load(say) {
  return (ready ||= (async () => {
    const all = await files(), need = []; for (const f of all) if (!(await has(f))) need.push(f);
    if (need.length) {
      for (const k of await caches.keys().catch(() => [])) if (k.startsWith('qbq-hear-') && k !== STORE) await caches.delete(k); // older files first, to make room
      const total = need.reduce((s, f) => s + f.bytes, 0); let n = 0, told = 0;
      for (const f of need) await download(f, (d) => { n += d; if (n - told > total / 200 || n === total) { told = n; say('getting', n / total); } });
    }
    const blob = async (f, type) => { const parts = []; for (let k = 0; k < f.sums.length; k++) parts.push(await piece(f, k)); return URL.createObjectURL(new Blob(parts, { type })); };
    const script = await blob(all[0], 'text/javascript'), wasm = await blob(all[1], 'application/wasm');
    self.Module = { locateFile: () => wasm };      // in a worker the runtime would look beside this script
    await LiteRt.loadLiteRt(`${script}#litert.js`);
    const models = [];
    for (const f of all.slice(2)) models.push(await LiteRt.loadAndCompile({ byteLength: f.bytes, into: async (write) => { for (let k = 0; k < f.sums.length; k++) write(await piece(f, k), k * PIECE); } }, { accelerator: 'wasm', cpuOptions: { numThreads: 1 } }));
    URL.revokeObjectURL(script); URL.revokeObjectURL(wasm);
    return { mel: models[0], ear: models[1] };
  })().catch((e) => { ready = null; held.clear(); throw e; }));
}

// ---- the recording: Int16 pieces with a little quiet on both sides, read as one stretch of sound
class Sound {
  constructor(pieces, quiet) { this.at = []; let n = quiet; for (const p of pieces) { this.at.push([n, p]); n += p.length; } this.length = n + quiet; }
  read(from, out, at, n) {
    for (const [s, p] of this.at) {
      if (s >= from + n) break;
      const a = Math.max(from, s), b = Math.min(from + n, s + p.length);
      for (let i = a; i < b; i++) out[at + i - from] = p[i - s] / 32768;
    }
  }
}

const T = (data, shape) => new LiteRt.Tensor(data, shape);
// Sounds and when they were heard. First the sound as the model sees it, 80 bands for every 10 ms; then the model reads about
// half a second of that at a time and remembers what came before.
async function listen(M, snd, say) {
  const CHUNK = 8560, STEP = 8320, PAD = 120, OUT = 55, IN = 57, FIRST = 49, NEXT = 52, BACK = 5, STEPS = 13;
  const total = Math.floor((snd.length + PAD) / 160) + 1;
  let bands = [], base = 0, c = 0, over = false;   // bands[i] is the frame base + i
  const more = async () => {
    const from = c * STEP, x = new Float32Array(CHUNK + PAD); snd.read(from, x, PAD, Math.min(CHUNK, snd.length - from));
    const a = T(x, [1, CHUNK + PAD]), b = T(new Int32Array([CHUNK + PAD]), [1]), out = await M.mel.run([a, b]); a.delete(); b.delete();
    const d = await out[0].data(); over = from + CHUNK >= snd.length;
    for (let t = c ? 2 : 0; t < (over && c ? OUT : OUT - 1); t++) { const f = new Float32Array(80); for (let k = 0; k < 80; k++) f[k] = d[k * OUT + t]; bands.push(f); }
    out.forEach((o) => o.delete()); c++;
  };
  let mem = M.ear.getInputDetails().slice(1).map((d) => { const n = d.shape.reduce((a, b) => a * b, 1); return T(d.dtype === 'int32' ? new Int32Array(n) : new Float32Array(n), Array.from(d.shape)); });
  const out = [], steps = Math.max(1, Math.ceil((total - FIRST + BACK) / NEXT) + 1), most = Math.floor((Math.floor(total / 2) + 1) / 2) + 1;
  let prev = 0, at = 0, told = 0, gap = null, peak = null, like = null;
  // How sure it was: with each sound goes its own likelihood (p) and that of the other letters around it (o), from the sound
  // before to the sound after. A letter that is not in o was not heard there at all.
  const close = () => { const h = out[out.length - 1]; if (!h) return; for (let v = 2; v < gap.length; v++) if (gap[v] > peak[v]) peak[v] = gap[v]; h.o = {}; for (let v = 2; v < peak.length; v++) { if (LETTERS[v] === h.c) h.p = +peak[v].toFixed(3); else if (peak[v] >= 0.002) h.o[LETTERS[v]] = +peak[v].toFixed(3); } };
  for (let s = 0; s < steps; s++) {
    const from = s ? FIRST - BACK + NEXT * (s - 1) : 0, skip = s ? 0 : 8;
    if (s && from >= total) break;
    if (from > base) { bands = bands.slice(from - base); base = from; }
    while (!over && base + bands.length < from + IN) await more();
    const x = new Float32Array(80 * IN);
    for (let t = skip; t < IN; t++) { const i = from + t - skip, f = i < total && bands[i - base]; if (f) for (let k = 0; k < 80; k++) x[k * IN + t] = f[k]; }
    const m = T(x, [1, 80, IN]), res = await M.ear.run([m, ...mem]);
    m.delete(); mem.forEach((o) => o.delete());
    const lg = await res[PHONEMES].data(), V = res[PHONEMES].shape[2];
    for (let t = 0; t < STEPS && at < most; t++, at++) {
      let best = 0, sum = 0; for (let v = 1; v < V; v++) if (lg[t * V + v] > lg[t * V + best]) best = v;
      if (!gap) { gap = new Float32Array(V); like = new Float32Array(V); }
      for (let v = 0; v < V; v++) sum += (like[v] = Math.exp(lg[t * V + v] - lg[t * V + best]));
      for (let v = 0; v < V; v++) like[v] /= sum;
      if (best !== prev && best > 1) {
        const h = { c: LETTERS[best], t: at * FRAME };
        // for a short vowel: how likely the model found each of the three (fatḥah, ḍammah, kasrah)
        if (best >= FATHA && best <= FATHA + 2) h.v = [0, 1, 2].map((d) => +like[FATHA + d].toFixed(3));
        close(); peak = gap.slice(); gap.fill(0); for (let v = 0; v < V; v++) if (like[v] > peak[v]) peak[v] = like[v];
        out.push(h);
      } else for (let v = 0; v < V; v++) if (like[v] > gap[v]) gap[v] = like[v];
      prev = best;
    }
    res.slice(0, LEVELS + 1).forEach((o) => o.delete());
    mem = res.slice(LEVELS + 1);
    const p = (s + 1) / steps; if (p - told > 0.01) { told = p; say('judging', p); }
  }
  mem.forEach((o) => o.delete());
  close();
  return out;
}

onmessage = async ({ data: q }) => {
  const say = (what, p) => postMessage({ id: q.id, what, p });
  try {
    if (q.ask === 'ready') { postMessage({ id: q.id, done: { ready: await stored(), mb: Math.round((await files()).reduce((s, f) => s + f.bytes, 0) / 1e6) } }); return; }
    const M = await load(say);
    // half a second of quiet on both sides, so the first and last words are heard whole
    const quiet = RATE / 2, heard = await listen(M, new Sound(q.pieces, quiet), say);
    postMessage({ id: q.id, done: heard.map((h) => ({ ...h, t: Math.max(0, h.t - quiet / RATE) })) });
  } catch (e) { postMessage({ id: q.id, error: String((e && e.message) || e) }); }
};
