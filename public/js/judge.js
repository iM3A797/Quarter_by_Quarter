// Quarter by Quarter · comparing what was heard with how the ayat sound
// Input: the sounds a recognition model heard, and the ayat from /data/sounds.json. Output: which words were read, left
// out or changed, and which tajwīd rules were missed. It only reports what was measured to be reliable on real learners
// (tests/judge.test.mjs); anything else is left unsaid rather than guessed.
'use strict';

const JUDGE = (() => {
  const VOWEL = 'َُِ', LONG = 'اۥۦ';
  // rare signs of the model, written as the plain sound they stand for
  const FOLD = { '۪': 'َ', 'ـ': 'ا', 'ٲ': 'ء', 'ؙ': 'ُ', 'ۜ': '' };
  const NEAR = ['نںم۾', 'تطد', 'سصز', 'ذظزث', 'هح', 'ءع', 'قك', 'غخ', 'ضدظ'];
  const near = {}; for (const s of NEAR) for (const a of s) for (const b of s) if (a !== b) near[a + b] = 1;
  const weight = (c) => (VOWEL.includes(c) ? 0.5 : LONG.includes(c) ? 0.4 : 1);
  const swap = (a, b) => (a === b ? 0 : VOWEL.includes(a) && VOWEL.includes(b) ? 0.4 : LONG.includes(a) && LONG.includes(b) ? 0.4 : near[a + b] ? 0.6 : (weight(a) + weight(b)) * 0.75);

  // what was heard: "ننن" is one sound held for three; ڇ marks an echo on the sound before it; v is how likely the model
  // found each short vowel (fatḥah, ḍammah, kasrah)
  function heardGroups(h) {
    const out = [];
    const list = typeof h === 'string' ? [...h].map((c) => ({ c })) : h;
    for (const { c: c0, t, v } of list) {
      const c = c0 in FOLD ? FOLD[c0] : c0;
      if (!c || c === ' ') continue;
      const last = out[out.length - 1];
      if (c === 'ڇ') { if (last) last.q = true; continue; }
      if (last && last.c === c) { last.n++; last.t1 = t; } else out.push({ c, n: 1, q: false, t0: t, t1: t, v });
    }
    return out;
  }
  // how the ayat sound: one entry for each sound, with the word it is in and the code of its rule
  function rightGroups(ayat) {
    const words = [], groups = [];
    for (const { g, text } of ayat) text.split(' ').forEach((w, i) => {
      const k = words.push({ g, i, from: groups.length }) - 1;
      for (const m of w.matchAll(/(([^a-z])\2?)([a-z]?)/g)) groups.push({ c: m[2], n: m[1].length, code: m[3], w: k });
      words[k].to = groups.length;
    });
    return { words, groups };
  }
  // Lines the two up: pairs[i] = the heard sound for right sound i, or -1. First the places where six sounds in a row agree
  // and occur once in the passage; then the cheapest way through each stretch between them. Leaving out or adding a run
  // costs a little to start, so a skipped ayah stays one piece. This also takes the better try when a reader goes back.
  const RUN = 6, OPEN = 0.8, MOST = 9e6;
  function align(A, B) {
    const n = A.length, m = B.length, pairs = new Int32Array(n).fill(-1), used = new Uint8Array(m);
    const once = new Map(), key = (X, i) => { let k = ''; for (let d = 0; d < RUN; d++) k += X[i + d].c; return k; };
    for (let i = 0; i + RUN <= n; i++) { const k = key(A, i); once.set(k, once.has(k) ? -1 : i); }
    // the longest chain of agreements that moves forward in both
    const hits = []; for (let j = 0; j + RUN <= m; j++) { const i = once.get(key(B, j)); if (i >= 0) hits.push([i, j]); }
    const tails = [], prev = new Int32Array(hits.length).fill(-1);
    hits.forEach(([i], h) => {
      let lo = 0, hi = tails.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (hits[tails[mid]][0] < i) lo = mid + 1; else hi = mid; }
      if (lo) prev[h] = tails[lo - 1];
      tails[lo] = h;
    });
    const chain = []; for (let h = tails.length ? tails[tails.length - 1] : -1; h >= 0; h = prev[h]) chain.push(hits[h]);
    chain.reverse();
    let i0 = 0, j0 = 0;
    for (const [i, j] of chain) { if (i < i0 || j < j0) continue; between(A, B, i0, i, j0, j, pairs); pairs[i] = j; i0 = i + 1; j0 = j + 1; }
    between(A, B, i0, n, j0, m, pairs);
    for (const j of pairs) if (j >= 0) used[j] = 1;
    return { pairs, used, agree: chain.length };
  }
  function between(A, B, a0, a1, b0, b1, pairs) {
    const n = a1 - a0, m = b1 - b0;
    if (!n || !m || n * m > MOST) return;
    // three ways to stand at a cell: a pair, a right sound left out, a heard sound added
    const W = m + 1, from = [0, 1, 2].map(() => new Uint8Array((n + 1) * W)), INF = 1e9;
    let P = [0, 1, 2].map(() => new Float32Array(W).fill(INF)); P[0][0] = 0;
    for (let j = 1; j <= m; j++) { P[2][j] = (j === 1 ? OPEN : P[2][j - 1]) + weight(B[b0 + j - 1].c); from[2][j] = j === 1 ? 0 : 2; }
    for (let i = 1; i <= n; i++) {
      const a = A[a0 + i - 1].c, wa = weight(a), r = i * W, N = [0, 1, 2].map(() => new Float32Array(W).fill(INF));
      for (let j = 0; j <= m; j++) {
        const x0 = P[0][j] + OPEN, x1 = P[1][j], x2 = P[2][j] + OPEN, x = Math.min(x0, x1, x2);
        N[1][j] = x + wa; from[1][r + j] = x === x1 ? 1 : x === x0 ? 0 : 2;
        if (!j) continue;
        const b = B[b0 + j - 1].c, d = Math.min(P[0][j - 1], P[1][j - 1], P[2][j - 1]);
        N[0][j] = d + swap(a, b); from[0][r + j] = d === P[0][j - 1] ? 0 : d === P[1][j - 1] ? 1 : 2;
        const y0 = N[0][j - 1] + OPEN, y1 = N[1][j - 1] + OPEN, y2 = N[2][j - 1], y = Math.min(y0, y1, y2);
        N[2][j] = y + weight(b); from[2][r + j] = y === y2 ? 2 : y === y0 ? 0 : 1;
      }
      P = N;
    }
    let i = n, j = m, s = P[0][m] <= P[1][m] && P[0][m] <= P[2][m] ? 0 : P[1][m] <= P[2][m] ? 1 : 2;
    while (i > 0 || j > 0) {
      const f = from[s][i * W + j];
      if (s === 0) { pairs[a0 + i - 1] = b0 + j - 1; i--; j--; } else if (s === 1) i--; else j--;
      s = f;
    }
  }

  // When ayat end alike, a left-out stretch can sit in several places at the same cost (…ā bā | …ā bā). Move it to where it
  // starts and ends with an ayah, or at least with a word.
  function settle(A, words, pairs) {
    const start = (k) => (k >= A.length ? 2 : words[A[k].w].from !== k ? 0 : A[k].w && words[A[k].w - 1].g === words[A[k].w].g ? 1 : 2);
    for (let x = 0; x < A.length; x++) {
      if (pairs[x] >= 0) continue;
      let y = x; while (y < A.length && pairs[y] < 0) y++;
      if (y - x >= 4 && x > 0) {
        const good = (d) => start(x + d) + start(y + d); let best = 0, top = good(0);
        for (let d = 1; d <= 30 && x - d >= 0 && A[x - d].c === A[y - d].c && pairs[x - d] >= 0; d++) if (good(-d) > top) { top = good(-d); best = -d; }
        for (let d = 1; d <= 30 && y + d <= A.length && A[x + d - 1].c === A[y + d - 1].c && pairs[y + d - 1] >= 0; d++) if (good(d) > top) { top = good(d); best = d; }
        for (; best < 0; best++) { x--; y--; pairs[y] = pairs[x]; pairs[x] = -1; }
        for (; best > 0; best--) { pairs[x] = pairs[y]; pairs[y] = -1; x++; y++; }
      }
      x = y;
    }
  }

  const PAUSE = 0.45;                             // seconds of silence between two words that count as stopping
  // A changed vowel is reported only when the model is sure of what it heard, sure it was not the right one, and heard the
  // letters around it. Throat letters pull the vowel after them (عِلم sounds near عَلم), so those are left alone.
  const SURE = 0.98, NOT = 0.01, THROAT = 'عغحخ';
  function judge(heard, ayat, opts = {}) {
    const B = heardGroups(heard), { words, groups: A } = rightGroups(ayat), { pairs, used, agree } = align(A, B), notes = [];
    settle(A, words, pairs);
    const at = (k) => (pairs[k] >= 0 ? B[pairs[k]] : null);
    words.forEach((w) => {
      let bad = 0, all = 0, cons = 0, hit = 0; const ts = [];
      for (let k = w.from; k < w.to; k++) {
        const a = A[k], b = at(k), x = weight(a.c); all += x;
        bad += b ? Math.min(x, swap(a.c, b.c)) : x;
        if (x === 1) { cons++; if (b && (b.c === a.c || near[a.c + b.c])) hit++; }
        if (b) ts.push(pairs[k]);
      }
      w.first = ts.length ? Math.min(...ts) : -1; w.last = ts.length ? Math.max(...ts) : -1; w.cons = cons;
      // sounds of another word in the middle of this one
      if (w.first >= 0) for (let j = w.first; j < w.last; j++) if (!used[j]) bad += weight(B[j].c) * 0.75;
      w.miss = bad / all; w.hit = cons ? hit / cons : 0;
      // short words need more: one sound misheard in لَا or مِن must not make the word wrong
      const sure = cons > 2 ? 0.6 : 0.8;
      w.state = w.miss < 0.5 || (w.miss < 0.6 && w.hit >= 0.67 && cons > 1) ? 'ok' : w.hit === 0 && ts.length <= (cons > 2 ? 1 : 0) ? 'missing' : w.miss >= sure && w.hit <= 0.34 ? 'wrong' : 'unclear';
    });
    // what was not reached: words before the first and after the last one that was read
    const ok = words.map((w) => w.state === 'ok'), f = ok.indexOf(true), l = ok.lastIndexOf(true);
    words.forEach((w, k) => {
      if (f < 0 || k < f - 1 || k > l + 1) { w.state = 'unread'; return; }
      // a recording often clips its very first and last word, so those are never called wrong
      if (w.state !== 'ok' && (k === f - 1 || k === l + 1)) w.state = w.state === 'missing' || w.miss > 0.85 ? 'unread' : 'unclear';
    });
    // missing words: were they left out, or was something else said in their place?
    for (let k = 0; k < words.length; k++) {
      if (words[k].state !== 'missing') continue;
      let e = k; while (e + 1 < words.length && words[e + 1].state === 'missing') e++;
      const before = words.slice(0, k).findLast((w) => w.last >= 0), after = words.slice(e + 1).find((w) => w.first >= 0);
      let extra = 0; for (let j = before ? before.last + 1 : 0; j < (after ? after.first : B.length); j++) if (!used[j] && weight(B[j].c) === 1) extra++;
      const gone = words.slice(k, e + 1).reduce((n, w) => n + w.cons, 0);
      if (extra >= 2 && extra >= gone * 0.5) for (let d = k; d <= e; d++) words[d].state = 'wrong';
      k = e;
    }
    // whole ayat left out
    const skipped = [];
    for (const { g } of ayat) { 
      // most of its words are gone and hardly any of its sounds were heard (a few always match by chance)
      const ws = words.filter((w) => w.g === g);
      let heardOf = 0; for (const w of ws) for (let k = w.from; k < w.to; k++) if (at(k) && at(k).c === A[k].c) heardOf++;
      if (ws.length > 1 && ws.filter((w) => w.state === 'missing').length >= ws.length * 0.5 && heardOf < (ws[ws.length - 1].to - ws[0].from) * 0.3) { skipped.push(g); ws.forEach((w) => { w.state = 'skipped'; }); }
    }
    // what was said in place of a changed word (or of a run of them): everything between the good words around it
    const said = [];
    for (let k = 0; k < words.length; k++) {
      if (words[k].state !== 'wrong') continue;
      let a = k, e = k; while (a > 0 && ['wrong', 'missing'].includes(words[a - 1].state)) a--; while (e + 1 < words.length && ['wrong', 'missing'].includes(words[e + 1].state)) e++;
      const lo = a ? words[a - 1].last : -1, hi = e + 1 < words.length ? words[e + 1].first : B.length;
      if (hi - lo > 1 && (lo >= 0 || !a) && hi >= 0) said.push({ g: words[k].g, i: words[k].i, heard: B.slice(lo + 1, hi).map((x) => x.c.repeat(x.n)).join('') });
      k = e;
    }
    // did the reader stop after word k? (then what joins it to the next word doesn't apply)
    const stop = (k) => {
      const a = words[k], b = words[k + 1];
      if (!b || a.last < 0 || b.first < 0) return true;
      const t1 = B[a.last].t1, t0 = B[b.first].t0;
      return t1 !== undefined && t0 !== undefined && t0 - t1 > PAUSE;
    };
    let sep = 0;                                   // separated madds that were heard
    // the recording may end in the middle of its last word: a sound is judged there only if a later letter was heard
    const cut = (k) => { const w = words[l]; if (A[k].w !== l) return false; for (let d = k + 1; d < w.to; d++) if (weight(A[d].c) === 1) { let any = false; for (let e = d; e < w.to; e++) if (weight(A[e].c) === 1 && at(e)) any = true; return !any; } return false; };
    A.forEach((a, k) => {
      if (!a.code) return;
      const w = words[a.w], b = at(k), lastOfWord = k === w.to - 1, firstOfWord = k === w.from;
      if (w.state !== 'ok' || !b || a.w < f || a.w > l || (a.w === l && lastOfWord && a.code !== 'r') || cut(k)) return;
      const joins = (lastOfWord && 'bklm'.includes(a.code)) || (firstOfWord && 'hj'.includes(a.code));
      if (joins && stop(firstOfWord ? a.w - 1 : a.w)) return;
      if (a.code === 'b' && opts.munfasil === 2) return;
      if (a.code === 'b' && b.c === a.c) sep++;
      let say = false;
      if ('bc'.includes(a.code)) say = b.c === a.c && b.n < 3;
      if (a.code === 'd') say = b.c === a.c && b.n < 4;
      if (a.code === 'g' || ('hj'.includes(a.code) && 'نم'.includes(a.c))) say = b.c === a.c && b.n < 3;
      if (a.code === 'k') say = b.c === 'ن' && b.n < 2;
      if ('lm'.includes(a.code)) say = 'نم'.includes(b.c) && b.n < 2;
      if ('qr'.includes(a.code)) say = b.c === a.c && !b.q && (a.code === 'q' || a.w === l || stop(a.w));
      if (say) notes.push({ g: w.g, i: w.i, code: a.code, held: b.n, t: b.t0 });
    });
    for (let k = 1; k < A.length - 1; k++) {
      const p = pairs[k], b = at(k), w = words[A[k].w];
      if (!b || !b.v || b.c === A[k].c || !VOWEL.includes(A[k].c) || !VOWEL.includes(b.c) || w.state !== 'ok' || THROAT.includes(A[k - 1].c)) continue;
      if (pairs[k - 1] !== p - 1 || pairs[k + 1] !== p + 1 || B[p - 1].c !== A[k - 1].c || B[p + 1].c !== A[k + 1].c) continue;
      if (b.v[VOWEL.indexOf(b.c)] >= SURE && b.v[VOWEL.indexOf(A[k].c)] <= NOT) notes.push({ g: w.g, i: w.i, code: 'v', want: VOWEL.indexOf(A[k].c), got: VOWEL.indexOf(b.c), held: 1, t: b.t0 });
    }
    // Reading the separated madd short everywhere is a known way of Ḥafṣ (by the way of aṭ-Ṭayyibah), not a mistake: on
    // correct recitations, reciters do it in every place or in none. Only a mixture is worth a note.
    const short = notes.filter((x) => x.code === 'b').length, qasr = sep >= 2 && short / sep >= 0.75;
    if (qasr) for (let x = notes.length - 1; x >= 0; x--) if (notes[x].code === 'b') notes.splice(x, 1);
    const time = (j, k) => (j >= 0 ? B[j][k] : undefined);
    // did the reader recite these ayat at all?
    const fits = f >= 0 && agree >= 3 && ok.slice(f, l + 1).filter(Boolean).length >= (l - f + 1) * 0.4;
    return { fits, qasr, words: words.map((w) => ({ g: w.g, i: w.i, state: w.state, t0: time(w.first, 't0'), t1: time(w.last, 't1') })), notes, skipped, said };
  }
  return { judge, heardGroups, rightGroups };
})();
