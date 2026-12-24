// Quarter by Quarter · what buttons and fields do
// The app's scripts are plain scripts loaded in order from index.html; they share one scope,
// so a later file can use what an earlier one defines.
'use strict';

// ---------------------------------------------------------------- events
$('#langBtn').addEventListener('click', () => { S.lang = S.lang === 'en' ? 'ar' : 'en'; save(); renderStatic(); renderDynamic(); });
$('#strip').addEventListener('click', (e) => {
  const b = e.target.closest('.day');
  if (!b) return;
  sel = +b.dataset.d;
  quoteShift = 0;
  renderStrip(); renderDay();
});
$('#agenda').addEventListener('click', (e) => {
  const c = e.target.closest('.check');
  if (!c) return;
  setDone(sel, c.dataset.id, c.getAttribute('aria-checked') !== 'true');
  renderStrip(); renderDay(); renderReward();
});
$('#busyBtn').addEventListener('click', () => {
  const k = `${WEEK}:${sel}`;
  if (S.busy[k]) delete S.busy[k]; else S.busy[k] = true;
  for (const key of Object.keys(S.busy)) if (!key.startsWith(WEEK)) delete S.busy[key];
  save(); renderStrip(); renderDay(); renderReward();
});
['n', 'r'].forEach((p) => {
  $('#' + p + 'Pick').addEventListener('change', (e) => { if (e.target.value !== '') setRange(p, ...rubSpan(+e.target.value, p === 'n' ? qpw() : 1)); });
  ['Sf', 'St'].forEach((id) => $('#' + p + id).addEventListener('change', (e) => customChanged(p, e)));
  ['Af', 'At'].forEach((id) => $('#' + p + id).addEventListener('input', (e) => customChanged(p, e)));
  ['Af', 'At'].forEach((id) => $('#' + p + id).addEventListener('blur', () => setTimeout(() => renderRangeUI(p), 0)));
});
// verses per part: parts 1 and 2 are typed, part 3 gets the rest
$('#splits').addEventListener('change', (e) => {
  const i = +e.target.dataset.i, n = parseInt(e.target.value, 10), p = parts(), a = active();
  if (!p || !a || !(n >= 1)) { renderParts(); return; }
  const [f, t] = a;
  if (i === 0) {
    const s1 = Math.min(Math.max(f, f + n - 1), t - 2);
    S.range.s1 = String(s1);
    S.range.s2 = p[1][1] > s1 && p[1][1] < t ? String(p[1][1]) : '';
  } else {
    S.range.s1 = String(p[0][1]);
    S.range.s2 = String(Math.min(Math.max(p[0][1] + 1, p[1][0] + n - 1), t - 1));
  }
  e.target.blur(); save(); renderDynamic();
});
// verses per week of a long quarter
$('#wkCounts').addEventListener('change', (e) => {
  const i = +e.target.dataset.i, n = parseInt(e.target.value, 10), q = quarter();
  if (!q || !(n >= 1)) { renderParts(); return; }
  const segs = weekParts(q);
  S.range.wb = segs.slice(0, -1).map((r, j) => String(j < i ? r[1] : j === i ? segs[i][0] + n - 1 : r[1]));
  resetSplits(); e.target.blur(); save(); renderDynamic();
});
$('#wkSeg').addEventListener('click', (e) => { const b = e.target.closest('.segb'); if (!b) return; S.wk = +b.dataset.k; resetSplits(); save(); renderDynamic(); });
$('#pace').addEventListener('change', (e) => {
  const v = e.target.value, q = quarter(), k0 = q ? rubOf(q[0]) : -1, wasK = q ? rubFirst(q, qpw()) : -1;
  const was = unit();
  if (v === 'v' || v === 'p') {
    S.unit = v;
    if (was !== v) S.amt = { n: 1, per: 'd' };
    S.wk = 1; amtApply();
    return;
  }
  S.unit = 'q';
  if (v[0] === 'w') { S.weeks = +v[1]; S.qpw = 1; } else { S.weeks = 1; S.qpw = +v[1]; }
  S.wk = 1; S.range.wb = []; resetSplits();
  // a range that was whole quarters grows or shrinks with the new pace
  if (q && was !== 'q') { const [f, t] = rubSpan(k0, qpw()); S.range.from = String(f); S.range.to = String(t); }
  else if (q && wasK >= 0 && k0 === wasK) { const [f, t] = rubSpan(wasK, qpw()); S.range.from = String(f); S.range.to = String(t); }
  save(); renderDynamic();
});
// verses or pages: the amount changes how far this week goes, from the same starting ayah
function amtApply() {
  const q = quarter(), [f, t] = amtRange(q ? q[0] : S.dir === 'back' ? gOf(114, 1) : 1);
  S.range = { from: String(f), to: String(t), s1: '', s2: '', wb: [] };
  save(); renderDynamic();
}
const amtStep = (d) => { const a = amount(); S.amt = { ...a, n: Math.min(AMT_MAX[unit() + a.per], Math.max(1, a.n + d)) }; amtApply(); };
$('#amtMinus').addEventListener('click', () => amtStep(-1));
$('#amtPlus').addEventListener('click', () => amtStep(1));
$('#amtPer').addEventListener('click', (e) => { const b = e.target.closest('[data-per]'); if (b) { S.amt = { n: amount().n, per: b.dataset.per }; amtApply(); } });
$('#nPg').addEventListener('change', (e) => { const p = parseInt(e.target.value, 10); if (p >= 1 && p <= 604) setRange('n', ...amtRange(PAGE_START[p - 1])); else renderParts(); });
const step15 = (m, d) => (((Math.round(m / 15) * 15 + d) % 1440) + 1440) % 1440;
$('#start').addEventListener('change', (e) => { const m = fromHHMM(e.target.value); if (m !== null) { S.start = m; save(); renderDay(); } });
$('#startMinus').addEventListener('click', () => { S.start = step15(S.start ?? 630, -15); save(); renderTimers(); renderDay(); });
$('#startPlus').addEventListener('click', () => { S.start = step15(S.start ?? 630, 15); save(); renderTimers(); renderDay(); });
const lenStep = (d) => { S.len = Math.min(600, Math.max(15, sessLen() + d)); save(); renderTimers(); renderDay(); renderGlance(); };
$('#lenMinus').addEventListener('click', () => lenStep(-15));
$('#lenPlus').addEventListener('click', () => lenStep(15));
const revStep = (d) => { S.revN = Math.min(20, Math.max(1, revN() + d)); save(); renderStatic(); renderDynamic(); };
$('#revMinus').addEventListener('click', () => revStep(-1));
$('#revPlus').addEventListener('click', () => revStep(1));
$('#tAt').addEventListener('change', (e) => { const m = fromHHMM(e.target.value); if (m !== null) { S.tAt = m; save(); renderDay(); renderStrip(); } });
$('#tAtMinus').addEventListener('click', () => { S.tAt = step15(tasmeeAt(), -15); save(); renderTimers(); renderDay(); });
$('#tAtPlus').addEventListener('click', () => { S.tAt = step15(tasmeeAt(), 15); save(); renderTimers(); renderDay(); });
$('#sunSteps').addEventListener('change', (e) => {
  const id = e.target.dataset.id;
  if (!id) return;
  S.sunOff = { ...(S.sunOff || {}), [id]: !e.target.checked };
  save(); renderStrip(); renderDay(); renderReward();
});
// moving tasmeeʿ to another day moves the whole week, so this week's ticks move with it and the page reloads
function rekeyWeek(a, b) {
  if (a === b) return;
  const mv = (o) => { if (o && o[a] !== undefined) { o[b] = o[a]; delete o[a]; } };
  mv(S.progress); mv(S.partPick); mv(S.reward); mv(S.winW);
  S.busy = Object.fromEntries(Object.entries(S.busy || {}).map(([k, v]) => [k.startsWith(a + ':') ? b + k.slice(a.length) : k, v]));
  S.wins = (S.wins || []).map((k) => (k === a ? b : k));
  if (S.weekKey === a) S.weekKey = b;
}
$('#tday').addEventListener('change', (e) => {
  const td = +e.target.value;
  rekeyWeek(WEEK, isoDate(weekStartFor(td)));
  S.tday = td; save();
  location.reload();
});
$('#nbOk').addEventListener('click', () => {
  const v = $('#nbPick').value;
  const r = v === 'c' ? bannerCont : v !== '' ? (byAmount() ? amtRange(RUB_START[+v]) : rubSpan(+v, qpw())) : null;
  const q = quarter();
  if (!r) { $('#nbPick').focus(); return; }
  const [f, t] = r;
  if (q) { S.recent = { from: String(q[0]), to: String(q[1]) }; memAddRange(q); }
  S.range = { from: String(f), to: String(t), s1: '', s2: '', wb: [] };
  S.wk = 1;
  S.weekKey = WEEK;
  save(); renderStatic(); renderDynamic();
});
$('#rewardIdeas').addEventListener('click', (e) => { const b = e.target.closest('.idea'); if (b) setReward(b.getAttribute('aria-pressed') === 'true' ? '' : b.textContent); });
$('#rewardBig').addEventListener('click', (e) => { const b = e.target.closest('.idea'); if (b) setReward(b.getAttribute('aria-pressed') === 'true' ? '' : b.textContent); });
$('#rewardCustom').addEventListener('input', (e) => { S.reward = { [WEEK]: e.target.value }; save(); });
$('#rewardCustom').addEventListener('change', () => renderReward());
$('#glanceDays').addEventListener('click', (e) => {
  const b = e.target.closest('.gl-day');
  if (!b) return;
  sel = +b.dataset.d; quoteShift = 0;
  renderStrip(); renderDay();
  goPage('today', true);
  $('#dayCard').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
});
$('#quoteNext').addEventListener('click', () => { quoteShift += 1; renderQuote(); });
const resetSplits = () => { S.range.s1 = ''; S.range.s2 = ''; };
$('#nbHalf2').addEventListener('click', () => { S.wk = wk() + 1; resetSplits(); S.weekKey = WEEK; save(); renderStatic(); renderDynamic(); });
$('#nbRepeat').addEventListener('click', () => { S.weekKey = WEEK; save(); renderDynamic(); });
$('#nbLater').addEventListener('click', () => { bannerDismissed = true; renderBanner(); });
