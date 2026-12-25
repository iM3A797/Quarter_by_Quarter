// Judging a recitation: first on what a model heard from 159 real learners, against what experts wrote down; then on whole
// passages with mistakes put in on purpose. The limits below are what the app promises, so a change that breaks them fails.
// Run: node tests/judge.test.mjs
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const here = dirname(fileURLToPath(import.meta.url)), pub = join(here, '..', 'public');
const J = vm.runInNewContext(readFileSync(join(pub, 'js', 'judge.js'), 'utf8') + '\nJUDGE');
const sounds = JSON.parse(readFileSync(join(pub, 'data', 'sounds.json'), 'utf8')).ayat;
// the words of the Qur'an by how they sound, as the app gives them to the judge
const as = (x) => x.replace(/[a-zڇ ]/g, '').replace(/ں/g, 'ن').replace(/۾/g, 'م').replace(/(.)\1+/g, '$1'), KNOWN = new Set(sounds.flatMap((a) => a.split(' ').map(as))), known = (x) => KNOWN.has(as(x));
let failed = 0; const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };

// ---- real learners
const L = JSON.parse(readFileSync(join(here, 'data', 'learners.json'), 'utf8'));
const ay = [{ g: L.ayah, text: sounds[L.ayah - 1].split(' ').slice(L.fromWord).join(' ') }], C = {}; let wronged = 0, words = 0;
for (const r of L.learners) {
  const t = J.judge(r.wrote, ay), p = J.judge(r.heard, ay), key = (x) => x.code, T = new Set(t.notes.map(key)), P = new Set(p.notes.map(key));
  for (const k of new Set([...T, ...P])) { const c = (C[k] ||= [0, 0, 0]); c[0] += T.has(k); c[1] += P.has(k); c[2] += T.has(k) && P.has(k); }
  p.words.forEach((w, i) => { words++; if (['wrong', 'missing', 'skipped'].includes(w.state) && t.words[i].state === 'ok') wronged++; });
}
check(wronged === 0, `learners: no word that was read is called wrong (${wronged} of ${words})`);
for (const [k, name, recall] of [['b', 'separated madd cut short', 0.8], ['g', 'ghunnah cut short', 0.7], ['k', 'ikhfāʾ left out', 0.85], ['r', 'qalqalah left out', 0.4]]) {
  const [real, said, right] = C[k];
  check(right / said >= 0.94, `learners: ${name}: right ${right} of the ${said} times it is said`);
  check(right / real >= recall, `learners: ${name}: finds ${right} of ${real}`);
}

{ // the same people through the app's own listener
  let hurt = 0, vowels = 0, realV = 0; const D = {};
  for (const r of L.learners) {
    const t = J.judge(r.wrote, ay), p = J.judge(r.app.map(([c, at, v, p = 1, o = {}]) => ({ c, t: at, v: v || undefined, p, o })), ay, { known }), T = new Set(t.notes.map((x) => x.code)), P = new Set(p.notes.map((x) => x.code));
    for (const k of new Set([...T, ...P])) { const c = (D[k] ||= [0, 0, 0]); c[0] += T.has(k); c[1] += P.has(k); c[2] += T.has(k) && P.has(k); }
    p.words.forEach((w, i) => { if (['wrong', 'missing', 'skipped'].includes(w.state) && t.words[i].state === 'ok') hurt++; }); vowels += p.notes.filter((x) => x.code === 'v').length;
  }
  delete D.v;
  check(hurt === 0, `learners, app's listener: words wrongly marked ${hurt}`);
  check(vowels <= 1, `learners, app's listener: vowels wrongly questioned ${vowels}`);
  check(Object.values(D).every(([, said, right]) => right / said >= 0.9), `learners, app's listener: rules said and right ${JSON.stringify(D)}`);
}

// ---- whole passages, "recited" by writing the ayat as the model would hear them, with its usual slips and planted mistakes
const LEN = { a: 2, b: 4, c: 4, d: 6, e: 4, g: 4, h: 4, j: 4, k: 3, l: 3, m: 3 };
let seed = 11; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, pick = (a) => a[Math.floor(rnd() * a.length)];
const say = (w, opt = {}) => { let o = ''; for (const m of w.matchAll(/(([^a-z])\2?)([a-z]?)/g)) o += m[2].repeat(opt[m[3]] || LEN[m[3]] || m[1].length) + ('qr'.includes(m[3] || '-') && !opt.noEcho ? 'ڇ' : ''); return o; };
const LET = [...'ءبتثجحخدذرزسشصضطظعغفقكلمنهويَُِاۥۦ'];
const slips = (s, rate) => [...s].map((c) => (rnd() < rate ? pick(['', pick(LET), c + pick(LET)]) : c)).join('');
const timed = (parts) => { const out = []; let t = 0; for (const p of parts) { if (typeof p === 'number') { t += p; continue; } for (const c of p) { out.push({ c, t }); t += 0.09; } } return out; };
const passage = (f, t) => Array.from({ length: t - f + 1 }, (_, i) => ({ g: f + i, text: sounds[f + i - 1] }));
const bad = (r) => r.words.filter((w) => ['wrong', 'missing', 'skipped'].includes(w.state));
const Q = [[386, 405], [5242, 5271], [262, 265], [2141, 2160], [4902, 4930], [5673, 5712], [1, 7]];
for (const [rate, most] of [[0.002, 0], [0.02, 0], [0.06, 0.004]]) {
  let n = 0, w = 0, notes = 0, un = 0;
  for (const [f, t] of Q) { const P = passage(f, t), r = J.judge(timed(P.flatMap((a) => [...a.text.split(' ').map((x) => slips(say(x), rate)), 0.9])), P); n += r.words.length; w += bad(r).length; notes += r.notes.length; un += r.words.filter((x) => x.state === 'unclear').length; }
  check(w / n <= most, `correct recitation, model slips ${100 * rate}%: ${w} of ${n} words wrongly marked, ${un} unclear, ${notes} rule notes`);
}
const plant = { omit: [0, 0, 0], swap: [0, 0, 0], skip: [0, 0, 0] }; let other = 0, all = 0;
for (let round = 0; round < 60; round++) for (const [f, t] of Q.slice(0, 6)) {
  const P = passage(f, t), kind = ['omit', 'swap', 'skip'][round % 3], a = f + 1 + Math.floor(rnd() * (t - f - 1)), ws = sounds[a - 1].split(' '), i = 1 + Math.floor(rnd() * Math.max(1, ws.length - 2));
  if (kind !== 'skip' && (ws.length < 4 || say(ws[i]).length < 5)) continue;
  let o = pick(sounds[pick(P).g - 1].split(' ')); while (say(o).length < 6 || o === ws[i]) o = pick(sounds[Math.floor(rnd() * 6236)].split(' '));
  const said = P.flatMap((x) => (x.g !== a ? [...x.text.split(' ').map((z) => slips(say(z), 0.02)), 0.9] : kind === 'skip' ? [] : [...ws.flatMap((z, k) => (k !== i ? [slips(say(z), 0.02)] : kind === 'swap' ? [slips(say(o), 0.02)] : [])), 0.9]));
  const r = J.judge(timed(said), P), hit = kind === 'skip' ? r.skipped.includes(a) : bad(r).some((w) => w.g === a && w.i === i);
  if (!hit && process.argv.includes('-v')) console.log('    not found:', kind, a, i, ws[i], '→', kind === 'swap' ? o : '', r.words.filter((w) => w.g === a).map((w) => w.state).join(' '));
  const soft = hit || r.words.some((w) => w.g === a && w.i === i && w.state === 'unclear');
  plant[kind][0]++; plant[kind][1] += hit; plant[kind][2] += soft; all += r.words.length; other += bad(r).filter((w) => w.g !== a || (kind !== 'skip' && w.i !== i)).length;
}
for (const [k, [n, hit, soft]] of Object.entries(plant)) check(hit / n >= (k === 'swap' ? 0.75 : 0.95) && soft / n >= 0.92, `planted mistakes: ${k}: found ${hit} of ${n}, and ${soft - hit} more marked unclear`);
check(other / all < 0.002, `and other words marked by mistake: ${other} of ${all}`);

// ---- words that sound alike, the commonest slip of all: [ayah, word] said as [ayah, word]
{
  const ALIKE = [[6085, 3, 6086, 2], [6085, 3, 6087, 2], [6086, 2, 6087, 2], [6087, 2, 6086, 2], [6086, 1, 6087, 1], [6084, 3, 6087, 2], [6088, 3, 6089, 3], [6089, 3, 6088, 3], [6089, 0, 6088, 0]];
  const P = passage(6080, 6090), w = (g, i) => sounds[g - 1].split(' ')[i];
  // hear: what is known about each sound of the changed word
  const tell = (g, i, x, sure) => { let t = 0; return P.flatMap((a) => { const l = a.text.split(' ').flatMap((z, k) => { const it = a.g === g && k === i, right = [...say(z)]; return [...say(it ? x : z)].map((c) => ({ c, t: (t += 0.06), ...(sure === null ? {} : it && !sure ? { p: 0.93, o: Object.fromEntries(right.filter((y) => y !== c).map((y) => [y, 0.05])) } : { p: 1, o: {} }) })); }); t += 0.9; return l; }); };
  let found = 0, named = 0, others = 0, hasty = 0, blind = 0;
  for (const [g, i, g2, i2] of ALIKE) {
    const x = w(g2, i2), r = J.judge(tell(g, i, x, true), P, { known }), hit = r.words.find((z) => z.g === g && z.i === i).state === 'wrong';
    found += hit; others += bad(r).filter((z) => z.g !== g || z.i !== i).length; named += hit && r.said.some((s) => s.g === g && s.i === i && as(s.heard).includes(as(x).slice(1, -1)));
    hasty += bad(J.judge(tell(g, i, x, false), P, { known })).length; blind += bad(J.judge(tell(g, i, x, null), P, { known })).length;
  }
  check(found === ALIKE.length && !others, `words that sound alike: ${found} of ${ALIKE.length} changes found, ${others} other words marked`);
  check(named === ALIKE.length, `and what was said instead is passed on (${named})`);
  check(!hasty, `not when the listener was unsure and thought of the right letter too (${hasty})`);
  check(!blind, `nor when it did not say how sure it was (${blind})`);
  { const r = J.judge(tell(6088, 0, 'وَ' + w(6088, 0), true), P, { known: (s) => known(s) || as(s) === as('وَ' + w(6088, 0)) }); check(bad(r).length === 1 && bad(r)[0].g === 6088 && bad(r)[0].i === 0, 'a small word added to the start of a word is noticed'); }
}

// ---- right, though not as the text expects: nothing may be marked, however sure the listener is
{
  const Q = JSON.parse(readFileSync(join(pub, 'data', 'quran.json'), 'utf8')), bare = (t) => t.replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, ''), sure = (l) => { let t = 0; return l.flatMap((x) => (typeof x === 'number' ? ((t += x), []) : [...x].map((c) => ({ c, t: (t += 0.06), p: 1, o: {} })))); };
  const tried = { halt: [0, 0], on: [0, 0], lisp: [0, 0] };
  for (let f = 1; f < 6225; f += 31) {
    const P = passage(f, f + 5), heard = (change) => sure(P.flatMap((a) => { const t = Q[a.g - 1].split(' '), w = a.text.split(' '); return [...w.map((x, i) => change(say(x), bare(t[i]), i === w.length - 1)), 0.9]; })), count = (k, h) => { const r = J.judge(h, P, { known }); tried[k][0] += r.words.length; tried[k][1] += bad(r).length; };
    count('halt', heard((x, t, last) => (!last && /ة$/.test(t) ? x.replace(/ت+[َُِ]*[نںم۾رلوي]*$/, 'ه') : x)));
    count('on', heard((x, t, last) => (last && /ة$/.test(t) ? x.replace(/ه$/, 'تُن') : x)));
    count('lisp', heard((x) => x.replace(/س/g, 'ث')));
  }
  { // the microphone starts late and stops early: what is left of the first and the last word sounds like another one
    const P = passage(6080, 6090), l = P.flatMap((a) => [...a.text.split(' ').map((x) => say(x)), 0.9]); l[0] = 'ءَوحَاا'; l[l.length - 2] = 'فَحَقق'; const r = J.judge(sure(l), P, { known });
    check(!bad(r).length, `the first and last word of a recording are never called changed (${bad(r).length})`);
  }
  { // beginning in the middle of an ayah, or stopping in one, with half a word that is also found far away
    const P = passage(1601, 1604), w = P.map((a) => a.text.split(' ').map((x) => say(x))), late = J.judge(sure(['قَاالَ', 0.2, ...w[1].slice(-3), 0.9, ...w[2], 0.9, ...w[3]]), P, { known }), Q3 = passage(394, 398), v = Q3.map((a) => a.text.split(' ').map((x) => say(x))), early = J.judge(sure([...v[0], 0.9, ...v[1], 0.9, ...v[2], 0.9, ...v[3].slice(0, 11), 'وَءُلَاااءِ']), Q3, { known });
    check(!bad(late).length && !bad(early).length, `a part of the passage is only a part, not skipped ayat (${bad(late).length}, ${bad(early).length})`);
  }
  check(tried.halt[1] === 0, `stopping on a tāʾ marbūṭah in the middle of an ayah: ${tried.halt[1]} of ${tried.halt[0]} words marked`);
  check(tried.on[1] === 0, `going on past the end of an ayah: ${tried.on[1]} of ${tried.on[0]}`);
  check(tried.lisp[1] / tried.lisp[0] < 0.002, `a lisp is not a mistake of memory: ${tried.lisp[1]} of ${tried.lisp[0]}`);
}

// ---- how people really recite
{
  const P = passage(386, 389), W = P.flatMap((a) => a.text.split(' ')), good = P.flatMap((a) => [...a.text.split(' ').map((x) => say(x)), 0.9]);
  let r = J.judge(timed([...W.slice(0, 9).map((x) => say(x)), 0.8, ...W.slice(5).map((x) => say(x))]), P);
  check(!bad(r).length, 'going back a few words and repeating them is not a mistake');
  r = J.judge(timed(['ءَعُۥۥذُبِللَااهِمِنَششَيطَاانِررَجِۦۦم', 0.8, 'بِسمِللَااهِررَحمَاانِررَحِۦۦم', 0.8, ...good]), P);
  check(!bad(r).length && r.words[0].state === 'ok', 'istiʿādhah and basmalah before the passage are fine');
  r = J.judge(timed(good.slice(0, 30)), P);
  check(!bad(r).length && r.words.at(-1).state === 'unread', 'stopping early leaves the rest unread, not wrong');
  r = J.judge(timed(passage(5673, 5700).flatMap((a) => [...a.text.split(' ').map((x) => say(x)), 0.9])), P); check(!r.fits, 'reciting something else is noticed');
  check(J.judge(timed(good), P).fits, 'and reciting these ayat fits');
  { const m = passage(5246, 5246), h = m[0].text.split(' ').slice(0, 2).map((x) => say(x)); r = J.judge(timed([...h, 'سسَمَاا']), m); check(!r.notes.length && !bad(r).length, 'a recording that ends in the middle of a madd: nothing is said about it'); }
  // a changed vowel: ٱلطَّعَامِ said with a fatḥah at its end
  const vow = (sure) => { const h = timed(good); let n = 0; for (const x of h) { if ('َُِ'.includes(x.c)) x.v = [...'َُِ'].map((c) => (c === x.c ? 0.999 : 0)); } const k = h.findIndex((x, q) => x.c === 'ِ' && h[q - 1].c === 'م' && h[q + 1].c === 'ك' && !n++); h[k] = { ...h[k], c: 'َ', v: [sure, 0, 1 - sure] }; return h; };
  r = J.judge(vow(0.995), P); check(r.notes.length === 1 && r.notes[0].code === 'v' && r.notes[0].i === 1 && r.notes[0].want === 2 && r.notes[0].got === 0, 'a changed vowel is noted when it was heard clearly');
  check(!J.judge(vow(0.8), P).notes.length, 'and left alone when it was not');
  r = J.judge('', P); check(!bad(r).length && r.words.every((w) => w.state === 'unread'), 'silence is not a mistake');
  // short madd and missing ghunnah on purpose, and the same words when the reader stops between them
  const a = passage(778, 778), ws = a[0].text.split(' ');
  r = J.judge(timed(ws.map((w, i) => say(w, i === 10 ? { b: 2 } : i === 12 ? { k: 1 } : {}).replace(i === 12 ? 'ں' : '\0', 'ن'))), a);
  check(r.notes.map((n) => n.code).join() === 'b,k', `the rules that were missed are named (${r.notes.map((n) => n.code + n.i)})`);
  r = J.judge(timed(ws.flatMap((w, i) => (i === 10 ? [say(w, { b: 2 }), 1] : [say(w)]))), a);
  check(!r.notes.length, 'stopping on a word before its hamzah: no madd is asked for');
  const M = passage(262, 262), mw = M[0].text.split(' '), sep = mw.filter((w) => w.includes('b')).length;
  r = J.judge(timed(mw.map((w) => say(w, { b: 2 }))), M);
  check(r.qasr && !r.notes.some((n) => n.code === 'b'), `short in all ${sep} places: a way of reading, not a mistake`);
  let odd = 0; r = J.judge(timed(mw.map((w) => say(w, w.includes('b') && ++odd === 2 ? { b: 2 } : {}))), M);
  check(!r.qasr && r.notes.filter((n) => n.code === 'b').length === 1, 'short in one place and long in the others: that place is noted');
  r = J.judge(timed(ws.map((w) => say(w, { b: 2 }))), a, { munfasil: 2 });
  check(!r.notes.length, 'a reader who shortens the separated madd by choice is not corrected');
}
{ const P = passage(8, 148), t0 = Date.now(), r = J.judge(timed(P.flatMap((a) => [...a.text.split(' ').map((x) => slips(say(x), 0.02)), 0.9])), P); check(Date.now() - t0 < 20000 && bad(r).length <= 2, `a whole juzʾ: ${r.words.length} words judged in ${((Date.now() - t0) / 1000).toFixed(1)} s, ${bad(r).length} wrongly marked`); }
if (failed) { console.log(`${failed} check(s) failed`); process.exit(1); }
console.log('all judging checks passed');
