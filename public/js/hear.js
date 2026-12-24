// Quarter by Quarter · the listening model, used through a background worker (hear-worker.js)
// The app's scripts are plain scripts loaded in order from index.html; they share one scope,
// so a later file can use what an earlier one defines.
'use strict';

(() => {
  if (!window.Worker || !window.WebAssembly || !window.caches || !window.crypto || !crypto.subtle) return;
  let worker = null, next = 1; const waiting = new Map();
  const ask = (msg, on, move = []) => new Promise((ok, no) => {
    if (!worker) {
      worker = new Worker('/js/hear-worker.js');
      worker.onmessage = ({ data: m }) => { const w = waiting.get(m.id); if (!w) return; if (m.what) { w.on(m.what, m.p); return; } waiting.delete(m.id); if (m.error) w.no(new Error(m.error)); else w.ok(m.done); };
      // a worker that dies (for example, out of memory) must not leave the screen waiting
      worker.onerror = (e) => { for (const w of waiting.values()) w.no(new Error(e.message || 'worker')); waiting.clear(); worker.terminate(); worker = null; };
    }
    const id = next++; waiting.set(id, { ok, no, on: on || (() => {}) });
    worker.postMessage({ id, ...msg }, move);
  });
  window.QBQ.hearReady = () => ask({ ask: 'ready' });
  window.QBQ.hear = (pieces, on) => ask({ ask: 'hear', pieces }, on, pieces.map((p) => p.buffer));
  // the model takes a lot of memory, so it is let go when nobody is using it
  window.QBQ.hearDone = () => { if (worker && !waiting.size) { worker.terminate(); worker = null; } };
})();
