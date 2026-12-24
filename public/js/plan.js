// Quarter by Quarter · state, dates, ranges, pace and the weekly plan
// The app's scripts are plain scripts loaded in order from index.html; they share one scope,
// so a later file can use what an earlier one defines.
'use strict';

// ---------------------------------------------------------------- state
const defaults = { name: '', history: [], partPick: {}, size: 'normal', hw: 1, winW: {}, wins: [], reward: {}, lang: (navigator.languages || [navigator.language || '']).some((l) => /^ar\b/i.test(l)) ? 'ar' : 'en', start: 630, range: { from: '', to: '', s1: '', s2: '' }, recent: { from: '', to: '' }, reviews: ['', '', '', ''], weekKey: null, busy: {}, progress: {}, len: 90 };
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') return { ...defaults, ...s }; } catch (e) { /* storage unavailable */ }
  return { ...defaults };
}
const S = load();
migrate(S);
// save(): every real change stamps _t; save(false) only writes locally (startup housekeeping, applying cloud data)
const save = (bump = true) => {
  if (bump === true) S._t = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ }
  try { if (bump === true && window.QBQ && window.QBQ.onSave) window.QBQ.onSave(S); } catch (e) { /* cloud hook */ }
};
// bridge for the cloud-sync module below
window.QBQ = {
  get: () => S,
  apply(obj) {
    for (const k of Object.keys(S)) delete S[k];
    Object.assign(S, JSON.parse(JSON.stringify(defaults)), obj);
    migrate(S); memSeed();
    if ((Number.isInteger(S.tday) ? S.tday : 6) !== TDAY) { save(false); location.reload(); return; }
    archiveOldWeeks(); save(false); renderStatic(); renderDynamic();
  },
  onSave: null,
  staging: /--staging-|^localhost$|^127\./.test(location.hostname),
};

const pad = (n) => String(n).padStart(2, '0');
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const now = new Date();
// The plan's week ends on the tasmeeʿ day (Sunday unless changed) and starts the day after it.
// Day numbers below are positions in that week: 0–2 sessions, 3–5 light days, 6 tasmeeʿ.
const TDAY = Number.isInteger(S.tday) && S.tday >= 0 && S.tday <= 6 ? S.tday : 6; // 0 = Monday … 6 = Sunday
const W0 = (TDAY + 1) % 7;
const weekStartFor = (td) => { const m0 = (now.getDay() + 6) % 7, w0 = (td + 1) % 7; return new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((m0 - w0 + 7) % 7)); };
const monday = weekStartFor(TDAY); // first day of the plan's week (a Monday by default)
const WEEK = isoDate(monday);
const TODAY = ((now.getDay() + 6) % 7 - W0 + 7) % 7;
let sel = TODAY;
let bannerDismissed = false;

const DAY_RE = { en: /\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g, ar: /(الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت|الأحد|اثنين|ثلاثاء|أربعاء)/g };
function shiftDays(lang, str) {
  if (!W0 || typeof str !== 'string') return str;
  const D = T[lang].days, Sh = T[lang].short;
  return str.replace(DAY_RE[lang], (m) => { let i = D.indexOf(m); if (i >= 0) return D[(i + W0) % 7]; i = Sh.indexOf(m); return i >= 0 ? Sh[(i + W0) % 7] : m; });
}
function shifted(obj, lang) {
  const go = (v, top) => (typeof v === 'string' ? shiftDays(lang, v)
    : typeof v === 'function' ? (...a) => go(v(...a))
    : Array.isArray(v) ? v.map((x) => go(x))
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, top && (k === 'days' || k === 'short') ? x : go(x)]))
    : v);
  return go(obj, true);
}
const TXT_CACHE = {};
const txt = (name, src) => (TXT_CACHE[name + S.lang] ||= shifted(src[S.lang], S.lang));
const L = () => txt('T', T);
const dayName = (d) => T[S.lang].days[(W0 + d) % 7];
const dayShort = (d) => T[S.lang].short[(W0 + d) % 7];
const nf = () => new Intl.NumberFormat(S.lang === 'ar' ? 'ar-EG' : 'en-US', { useGrouping: false });
const num = (n) => nf().format(n);
const num2 = (n) => (S.lang === 'ar' ? nf().format(0) : '0').repeat(n < 10 ? 1 : 0) + num(n);
function clock(m) {
  m = ((m % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = m % 60, h12 = h % 12 || 12;
  const s = `${num(h12)}:${num2(mm)}`;
  return S.lang === 'ar' ? `${s} ${h >= 12 ? 'م' : 'ص'}` : `${s} ${h >= 12 ? 'pm' : 'am'}`;
}
// compact form for the agenda column: the day header already says morning or afternoon
function clockS(m) { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60); return `${num(h % 12 || 12)}:${num2(m % 60)}`; }

const valid = (f, t) => Number.isInteger(f) && Number.isInteger(t) && f >= 1 && t >= f && t <= TOTAL;
function quarter() { const f = parseInt(S.range.from, 10), t = parseInt(S.range.to, 10); return valid(f, t) ? [f, t] : null; }
function recentQ() { const f = parseInt(S.recent.from, 10), t = parseInt(S.recent.to, 10); return valid(f, t) ? [f, t] : null; }
function autoSplits(f, t) {
  const n = t - f + 1;
  // by pages: a third of the pages each day, when they divide evenly
  if (unit() === 'p') {
    const p = pageOf(f), m = pageOf(t) - p + 1;
    if (m % 3 === 0) return [PAGE_START[p - 1 + m / 3] - 1, PAGE_START[p - 1 + (2 * m) / 3] - 1];
  }
  return [f + Math.max(1, Math.round(n / 3)) - 1, f + Math.max(2, Math.round((2 * n) / 3)) - 1];
}
// Pace: a quarter can take 2–4 weeks (each week memorizes its own part), or a week can take 2–4 quarters.
// Or the pace is an amount you choose: some verses (even one) or some pages, each memorizing day or each week.
const unit = () => (S.unit === 'v' || S.unit === 'p' ? S.unit : 'q');
const byAmount = () => unit() !== 'q';
const AMT_MAX = { vd: 50, vw: 100, pd: 10, pw: 20 };
function amount() {
  const a = S.amt || {}, per = a.per === 'w' ? 'w' : 'd';
  return { per, n: Math.min(AMT_MAX[unit() + per] || 50, Math.max(1, parseInt(a.n, 10) || 1)) };
}
const amtWeek = () => { const a = amount(); return a.per === 'd' ? a.n * 3 : a.n; };
const isBack = () => { const q = quarter(), r = recentQ(); return S.dir === 'back' || (!!q && !!r && r[0] > q[0]); };
// one week's ayat starting at position g. From the end of the muṣḥaf, a week stays inside its sūrah,
// and takes the whole sūrahs before it when they still fit.
function amtRange(g, back = isBack()) {
  const n = amtWeek();
  if (unit() === 'p') return [g, PAGE_START[Math.min(604, pageOf(g) + n - 1)] - 1];
  if (!back) return [g, Math.min(TOTAL, g + n - 1)];
  const [s0, a0] = sa(g), end = gOf(s0, SURAH_AYAT[s0 - 1]);
  let left = g + n - 1 - end, f = g;
  if (left <= 0) return [g, g + n - 1];
  for (let s = s0 - 1; a0 === 1 && s >= 1 && SURAH_AYAT[s - 1] <= left; s--) { f = gOf(s, 1); left -= SURAH_AYAT[s - 1]; }
  return [f, end];
}
// the week after range q, or null when there is nothing left
function amtNext(q) {
  const back = isBack();
  if (!back) return q[1] < TOTAL ? amtRange(q[1] + 1, false) : null;
  if (unit() === 'p') { const p = pageOf(q[0]); return q[0] > 1 ? [PAGE_START[Math.max(1, p - amtWeek()) - 1], q[0] - 1] : null; }
  const [s, a] = sa(q[1]);
  if (a < SURAH_AYAT[s - 1]) return amtRange(q[1] + 1, true);
  const first = sa(q[0])[0];
  return first > 1 ? amtRange(gOf(first - 1, 1), true) : null;
}
// how many quarters a range is worth (a fraction for a small one)
function rubCredit(r) {
  let sum = 0;
  if (r) for (let k = rubOf(r[0]); k < 240 && RUB_START[k] <= r[1]; k++) { const x = rubRange(k); sum += (Math.min(r[1], x[1]) - Math.max(r[0], x[0]) + 1) / (x[1] - x[0] + 1); }
  return sum;
}
const qpw = () => (byAmount() ? 1 : Math.min(4, Math.max(1, parseInt(S.qpw, 10) || 1)));
const maxWeeks = (q) => (q ? Math.max(1, Math.min(4, Math.floor((q[1] - q[0] + 1) / 3))) : 4);
const nWeeks = () => (byAmount() || qpw() > 1 ? 1 : Math.min(maxWeeks(quarter()), Math.max(1, parseInt(S.weeks, 10) || 1)));
const wk = () => Math.min(nWeeks(), Math.max(1, parseInt(S.wk, 10) || 1));
const heavy = () => nWeeks() > 1;
const lastWeek = () => wk() === nWeeks();
const PACES = ['v', 'p', 'w4', 'w3', 'w2', 'q1', 'q2', 'q3', 'q4'];
const portioned = () => heavy() || byAmount();              // days are called portions, not thirds of a quarter
const wholeQ = () => lastWeek() && !byAmount();             // this week ends with the whole quarter
const paceVal = () => (byAmount() ? unit() : heavy() ? 'w' + nWeeks() : 'q' + qpw());
// where each week's part ends (all but the last week); S.range.wb holds the ones you changed, kept while every week has 3+ verses
function weekEnds(f, t) {
  const n = nWeeks(), len = t - f + 1, wb = S.range.wb || [], ends = [];
  let prev = f - 1;
  for (let i = 0; i < n - 1; i++) {
    const lo = prev + 3, hi = t - 3 * (n - 1 - i), c = parseInt(wb[i], 10);
    const e = c >= lo && c <= hi ? c : Math.min(hi, Math.max(lo, f + Math.round((len * (i + 1)) / n) - 1));
    ends.push(e); prev = e;
  }
  return ends;
}
const weekParts = (q) => { const e = weekEnds(q[0], q[1]); return [...e, q[1]].map((x, i) => [i ? e[i - 1] + 1 : q[0], x]); };
// the ayat being memorized this week: the whole range, or this week's part of a long quarter
function active() {
  const q = quarter();
  return !q || !heavy() ? q : weekParts(q)[wk() - 1];
}
function parts() {
  const q = active();
  if (!q) return null;
  const [f, t] = q;
  // one or two ayat for the whole week: the same ones again on the following days
  if (t - f < 2) return [[f, f], [t, t], [f, t]];
  let [a, b] = autoSplits(f, t);
  const s1 = parseInt(S.range.s1, 10), s2 = parseInt(S.range.s2, 10);
  if (s1 >= f && s1 < t - 1) a = s1;
  if (s2 > a && s2 < t) b = s2;
  if (b <= a) b = Math.min(a + 1, t - 1);
  return [[f, a], [a + 1, b], [b + 1, t]];
}
const SEP = () => (S.lang === 'ar' ? ' — ' : ' · '); // a middle dot beside Arabic digits reads like ٠
const sName = (n) => (S.lang === 'ar' ? SURAH_AR : SURAH_EN)[n - 1];
function rng(r) {
  const [s1, a1] = sa(r[0]), [s2, a2] = sa(r[1]);
  if (s1 !== s2) return `${sName(s1)} ${num(a1)} – ${sName(s2)} ${num(a2)}`;
  return `${sName(s1)} ${a1 === a2 ? num(a1) : `${num(a1)}–${num(a2)}`}`;
}
// inside this week's quarter: plain ayah numbers, unless the quarter crosses sūrahs
const multi = () => { const q = quarter(); return !!q && sa(q[0])[0] !== sa(q[1])[0]; };
const ayahLbl = (g) => { const [n, a] = sa(g); return multi() ? `${sName(n)} ${num(a)}` : num(a); };
const span = (r) => (multi() ? rng(r) : r[0] === r[1] ? ayahLbl(r[0]) : `${ayahLbl(r[0])}–${ayahLbl(r[1])}`);
const rubName = (k) => L().hizbQ(num(Math.floor(k / 4) + 1), num(k + 1));
const rubLabel = (k) => `${rubName(k)}${S.lang === 'ar' ? ': ' : ' — '}${rng(rubRange(k))}${SEP()}«${RUB_HEAD[k]}»`;
function rubOptions(selK, placeholder = true, phText = '') {
  const t = L();
  let h = placeholder ? `<option value="">${esc(phText || t.pickQ)}</option>` : '';
  for (let j = 0; j < 30; j++) {
    h += `<optgroup label="${esc(t.juz(num(j + 1)))}">`;
    for (let k = j * 8; k < j * 8 + 8; k++) h += `<option value="${k}"${k === selK ? ' selected' : ''}>${esc(rubLabel(k))}</option>`;
    h += '</optgroup>';
  }
  return h;
}
const surahOptions = (selS) => SURAH_AYAT.map((_, i) => `<option value="${i + 1}"${i + 1 === selS ? ' selected' : ''}>${num(i + 1)}. ${esc(sName(i + 1))}</option>`).join('');
// session length: minutes for [new, short break, review, recap]
const SESS = { 60: [30, 0, 20, 10], 90: [40, 10, 25, 15], 120: [50, 15, 35, 20] };
const sessLen = () => { const n = parseInt(S.len, 10); return n >= 15 && n <= 600 ? Math.round(n / 15) * 15 : 90; };
// minutes for [new, short break, review, recap]; other lengths keep roughly the 1-hour proportions
function sessSplit(len) {
  if (SESS[len]) return SESS[len];
  const r5 = (x) => Math.max(5, Math.round(x / 5) * 5);
  const brk = len >= 120 ? 15 : len >= 90 ? 10 : 0, rest = len - brk;
  const nw = r5(rest * 0.5), rc = r5(rest * 0.17);
  return [nw, brk, Math.max(5, rest - nw - rc), rc];
}
const durTxt = (m) => L().dur(Math.floor(m / 60), m % 60);
const lenWord = (m) => L().lenWord[m] || durTxt(m);
const minsTxt = (n) => L().mins(num(n), n);
// tasmeeʿ day: the steps before tasmeeʿ end when tasmeeʿ starts; any of them can be switched off
const SUN_STEPS = [['sunNew', 45], ['sunBreak1', 30], ['sunReview', 90], ['sunBreak2', 45], ['sunFix', 45], ['sunRehearse', 30], ['sunCalm', 15]];
const tasmeeAt = () => { const n = parseInt(S.tAt, 10); return n >= 0 && n < 1440 ? n : 1020; };
const sunOn = (id) => !(S.sunOff || {})[id];
function sunTimes() {
  const T0 = tasmeeAt(), on = SUN_STEPS.filter(([id]) => sunOn(id)).map(([id, m]) => [id, id === 'sunReview' ? Math.max(20, Math.round((revN() * 22.5) / 5) * 5) : m]);
  const total = on.reduce((a, [, m]) => a + m, 0);
  const k = T0 - total >= 240 || total === 0 ? 1 : Math.max(0.4, (T0 - 240) / total); // try not to start before 4:00
  const at = {};
  let cur = T0 - on.reduce((a, [, m]) => a + Math.max(5, Math.round((m * k) / 5) * 5), 0);
  for (const [id, m] of on) { const x = Math.max(5, Math.round((m * k) / 5) * 5); at[id] = [cur, cur + x]; cur += x; }
  at.sunTasmee = [T0, T0 + 60];
  return at;
}
const revQ = (i) => { const k = (S.revQ || [])[i]; return Number.isInteger(k) && k >= 0 && k < 240 ? k : -1; };
const revN = () => Math.min(20, Math.max(1, parseInt(S.revN, 10) || 4));
const revName = (i) => (revQ(i) >= 0 ? rng(rubRange(revQ(i))) : ((S.reviews || [])[i] || '').trim() || L().reviewDefault[i] || L().revDefN(num(i + 1)));
// the review quarters each session day takes. As in the original plan, the last one is only listened to on the
// light days when there are 4 or more; the rest are spread over the 3 session days. All of them on tasmeeʿ day.
const revsOf = (d) => {
  const n = revN();
  if (n <= 3) return [d % n];
  return [...Array(n - 1).keys()].filter((i) => i % 3 === d);
};
const revList = (ix) => ix.map(revName).join(S.lang === 'ar' ? '، ' : ' + ');
function revWhenTxt(i) {
  const n = revN(), dn = (d) => (S.lang === 'ar' ? dayName(d) : dayShort(d)), out = [];
  [0, 1, 2].filter((d) => revsOf(d).includes(i)).forEach((d) => out.push(dn(d)));
  const ls = [...(i === n - 1 ? [3] : []), ...(i === 0 ? [4] : []), ...(i === n - 1 ? [5] : [])];
  if (ls.length) out.push(L().listenOn(ls.map(dn)));
  out.push(dn(6));
  return out.join(SEP());
}

// ---------------------------------------------------------------- the plan
// Week runs Monday → Sunday so everything builds toward Sunday's tasmeeʿ.
// Mon–Wed: one-hour sessions. Thu–Sat: light. Sun: preparation + tasmeeʿ.
const SESSION_DAYS = [0, 1, 2];

function isBusy(d) { return !!S.busy[`${WEEK}:${d}`]; }

function blocks(d) {
  const t = L(), B = t.b, p = parts(), q = quarter(), rq = recentQ();
  const names = portioned() ? t.portionN : t.partN;
  const partTxt = (i) => (p ? `${names[i]}${SEP()}${rng(p[i])}` : names[i]);
  const half = !wholeQ();             // before the last week of a long quarter: everything is about this week's part
  const a = active();
  const qTxt = half ? (a ? rng(a) : t.newQuarter) : q ? rng(q) : t.newQuarter;
  const amtify = (x) => (!byAmount() ? x : S.lang === 'ar'
    ? x.replace(/ربع الأسبوع الماضي/g, 'جزء الأسبوع الماضي').replace(/ثلث اليوم/g, 'ورد اليوم')
    : x.replace(/([Ll])ast week’s quarter/g, '$1ast week’s part').replace(/([Tt])oday’s (new )?third/g, '$1oday’s $2portion'));
  const halfify = (x) => (!half || typeof x !== 'string' ? x : S.lang === 'ar'
    ? amtify(x).replace(/الربع الجديد/g, 'جزء هذا الأسبوع')
    : amtify(x).replace(/the whole new quarter/g, 'all of this week’s part').replace(/the new quarter/g, 'this week’s part').replace(/The new quarter/g, 'This week’s part'));
  const mk = (id, type, pair, extra = {}) => {
    const [title, det] = pair;
    const o = { id, type, title: halfify(title), det: halfify(typeof det === 'function' ? det(extra.arg) : det), ...extra };
    if (type === 'listen' && !o.sub && S.reciter) o.sub = X().withReciter(reciterName());
    return o;
  };

  if (SESSION_DAYS.includes(d)) {
    const ri = revsOf(d);
    if (isBusy(d)) return [
      mk('busyNew', 'new', B.busyNew, { min: 10, sub: partTxt(pickedPart(d)) }),
      mk('busyListen', 'listen', B.busyListen, { min: 5, arg: revList(ri) }),
    ];
    const [mNew, mBreak, mRev, mRecap] = sessSplit(sessLen());
    return [
      mk('new', 'new', portioned() ? B.newH[pickedPart(d)] : B.new[pickedPart(d)], { min: mNew, sub: partTxt(pickedPart(d)), arg: wholeQ() }),
      ...(mBreak ? [mk('break', 'rest', B.midBreak, { min: mBreak, optional: true })] : []),
      mk('review', 'review', ri.length > 1 ? B.reviewMany : B.review, { min: mRev, sub: revList(ri) }),
      rq ? mk('close', 'close', B.recap, { min: mRecap, sub: rng(rq) }) : mk('close', 'close', B.recapNoRecent, { min: mRecap }),
    ];
  }
  const ci = d >= 3 && d <= 5 ? catchPart(d) : undefined;
  const catchItem = ci === undefined ? [] : [mk('catch' + ci, 'new', [KX().catchTitle(names[ci]), KX().catchDet], { group: 'opt', sub: partTxt(ci) })];
  if (d === 3) return [...catchItem,
    mk('light', 'light', B.thuLight, { group: 'opt', sub: qTxt }),
    mk('listen', 'listen', B.thuListen, { group: 'opt', arg: revName(revN() - 1) }),
    mk('tip', 'tip', B.thuTip, { optional: true }),
  ];
  if (d === 4) return [...catchItem,
    mk('light', 'light', B.friLight, { group: 'opt', sub: qTxt, arg: revName(0) }),
    mk('listen', 'listen', B.friListen, { group: 'opt', arg: revName(0) }),
    mk('tip', 'tip', B.friTip, { optional: true }),
  ];
  if (d === 5) return [...catchItem,
    mk('light', 'light', B.satLight, { group: 'opt', sub: qTxt }),
    mk('listen', 'listen', B.satListen, { group: 'opt', arg: revName(revN() - 1) }),
    mk('tip', 'tip', B.satTip, { optional: true }),
  ];
  // tasmeeʿ day: the steps you keep, ending when tasmeeʿ starts
  const all = [...Array(revN()).keys()].map(revName).join(S.lang === 'ar' ? '، ' : ', ');
  const at = sunTimes();
  return [
    mk('sunNew', 'new', half ? B.sunNewHalf : B.sunNew, { at: at.sunNew, sub: qTxt }),
    mk('sunBreak1', 'rest', B.sunBreak1, { at: at.sunBreak1, optional: true }),
    mk('sunReview', 'review', B.sunReview, { at: at.sunReview, arg: all }),
    mk('sunBreak2', 'rest', B.sunBreak2, { at: at.sunBreak2, optional: true }),
    mk('sunFix', 'recent', B.sunFix, { at: at.sunFix }),
    mk('sunRehearse', 'new', B.sunRehearse, { at: at.sunRehearse, sub: qTxt }),
    mk('sunCalm', 'rest', B.sunCalm, { at: at.sunCalm, optional: true }),
    mk('sunTasmee', 'tasmee', B.sunTasmee, { at: at.sunTasmee }),
    mk('duaTeacher', 'tip', [X().duaTitle, X().duaDet((S.teacher || '').trim())], { optional: true }),
  ].filter((b) => b.id === 'sunTasmee' || b.id === 'duaTeacher' || sunOn(b.id));
}
