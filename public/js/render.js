// Quarter by Quarter · progress and drawing the page
// The app's scripts are plain scripts loaded in order from index.html; they share one scope,
// so a later file can use what an earlier one defines.
'use strict';

// ---------------------------------------------------------------- progress
const dayProg = (d) => ((S.progress[WEEK] || {})[d]) || {};
function setDone(d, id, v) {
  S.progress = { [WEEK]: { ...(S.progress[WEEK] || {}) } }; // keep only the current week
  const cur = { ...dayProg(d) };
  if (v) cur[id] = true; else delete cur[id];
  S.progress[WEEK][d] = cur;
  save();
}
function tally(d) {
  const bs = blocks(d), prog = dayProg(d);
  const req = bs.filter((b) => !b.optional && !b.group);
  let total = req.length, done = req.filter((b) => prog[b.id]).length;
  if (bs.some((b) => b.group)) { total += 1; if (bs.some((b) => b.group && prog[b.id])) done += 1; }
  return [done, total];
}

// ---------------------------------------------------------------- render
const CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function renderStatic() {
  const t = L();
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t.title;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t[el.dataset.t]; });
  $('#langBtn').textContent = t.langBtn;
  $('#langBtn').lang = S.lang === 'ar' ? 'en' : 'ar';

  renderTimers();
  $('#tday').innerHTML = T[S.lang].days.map((n, i) => `<option value="${i}"${i === TDAY ? ' selected' : ''}>${esc(n)}</option>`).join('');
  $('#sunSteps').innerHTML = SUN_STEPS.map(([id]) => `<label><input type="checkbox" data-id="${id}"${sunOn(id) ? ' checked' : ''}> ${esc(t.b[id][0])}</label>`).join('');
  $('#pace').innerHTML = PACES.map((v) => `<option value="${v}">${esc(t.paceOpt(v))}</option>`).join('');
  // suggestions for the review names: every quarter of the Qur'an
  $('#qList').innerHTML = RUB_START.slice(0, 240).map((_, k) => `<option value="${esc(rng(rubRange(k)))}" label="${esc(`${rubName(k)} «${RUB_HEAD[k]}»`)}"></option>`).join('');

  // review inputs
  const revs = $('#revs');
  revs.querySelectorAll('.rev').forEach((n) => n.remove());
  $('#revNOut').textContent = num(revN());
  [...Array(revN()).keys()].forEach((i) => {
    const row = document.createElement('div');
    row.className = 'rev';
    row.innerHTML = `<span class="n">${num(i + 1)}</span><div class="rev-in"><select id="revQ${i}" class="qsel" aria-label="${esc(t.reviewQ)} ${i + 1}">${rubOptions(revQ(i), true, t.revCustom)}</select>
      <input type="text" id="rev${i}" list="qList" autocomplete="off" aria-label="${esc(t.reviewQ)} ${i + 1}"></div><span class="when">${esc(revWhenTxt(i))}</span>`;
    revs.appendChild(row);
    const pick = row.querySelector('select'), inp = row.querySelector('input');
    inp.hidden = revQ(i) >= 0;
    inp.value = S.reviews[i] || '';
    inp.placeholder = t.reviewDefault[i] || t.revDefN(num(i + 1));
    pick.addEventListener('change', () => {
      const arr = [...(S.revQ || [])]; arr[i] = pick.value === '' ? null : +pick.value; S.revQ = arr;
      inp.hidden = pick.value !== '';
      save(); renderDynamic();
      if (pick.value === '') inp.focus();
    });
    inp.addEventListener('input', () => { const arr = [...(S.reviews || [])]; arr[i] = inp.value; S.reviews = arr; save(); renderDynamic(); });
  });

  $('#steps').innerHTML = t.steps.map(([a, b]) => `<li><b>${esc(a)}</b> ${esc(b)}</li>`).join('') +
    `<li style="list-style:none;margin-inline-start:-1.3em" class="hint">${esc(t.stepTips)}</li>`;
  const pr = [t.types.new, t.types.recent, t.types.review].map((x, i) => `<span class="pill" style="background:var(--${['accent-soft', 'gold-soft', 'slate-soft'][i]});color:var(--${['accent', 'gold', 'slate'][i]})">${esc(x)}</span>`).join(`<i>${S.lang === 'ar' ? '←' : '→'}</i>`);
  $('#rules').innerHTML = `<li><b>${esc(t.prioLabel)}</b><div class="prio">${pr}</div></li>` +
    t.rules.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('');

  rangeUiFresh = true;
}

function renderStrip() {
  const t = L();
  $('#strip').innerHTML = t.days.map((_, d) => {
    const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + d);
    const [a, b] = tally(d);
    const cls = ['day', d === TODAY ? 'today' : '', d === sel ? 'sel' : '', b > 0 && a === b ? 'complete' : ''].join(' ');
    return `<button type="button" class="${cls}" data-d="${d}" aria-pressed="${d === sel}" aria-label="${esc(dayName(d))}, ${num(a)}/${num(b)}">
      <span class="dn">${esc(dayShort(d))}</span><span class="dd">${num(date.getDate())}</span>
      <span class="ring" style="--p:${b ? a / b : 0}"></span>${heartDot(d)}${d === 6 ? `<span class="tag">${esc(t.sunTag)}</span>` : ''}</button>`;
  }).join('');
}

function renderDay() {
  const t = L(), d = sel, bs = blocks(d), prog = dayProg(d);
  const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + d);
  $('#dayTitle').textContent = dayName(d);
  const isSession = SESSION_DAYS.includes(d);
  let meta;
  if (isSession) {
    const len = isBusy(d) ? 15 : sessLen();
    meta = (isBusy(d) ? t.metaBusy : t.metaSession)(clock(S.start), clock(S.start + len), lenWord(len));
  } else if (d === 6) { const tm = bs.filter((b) => b.at); meta = t.metaSun(clock(tm[0].at[0]), clock(tm[tm.length - 1].at[1])); }
  else meta = t.metaLight;
  $('#sunControls').hidden = d !== 6;
  $('#dayMeta').textContent = `${date.toLocaleDateString(S.lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long' })}${SEP()}${meta}${heavy() ? `${SEP()}${t.heavyTag(wk(), nWeeks())}` : ''}`;
  const [a, b] = tally(d);
  $('#dayCount').textContent = t.done(num(a), num(b));

  $('#dayControls').hidden = !isSession;
  if (isSession) {
    const pn = portioned() ? t.portionN : t.partN, pp = parts(), pk = pickedPart(d);
    $('#partPickLbl').textContent = KX().partPickLbl;
    $('#partPick').innerHTML = pn.map((nm, i) => `<option value="${i}"${i === pk ? ' selected' : ''}>${esc(nm)}${pp ? `${SEP()}${esc(span(pp[i]))}` : ''}${i === d ? ` (${esc(KX().planned)})` : ''}</option>`).join('');
    $('#behindNote').hidden = pk === d;
    $('#behindNote').textContent = KX().behindNote;
  } else $('#behindNote').hidden = true;
  const busy = isBusy(d);
  $('#busyBtn').setAttribute('aria-pressed', busy);
  $('#busyBtn').textContent = busy ? t.busyOn : t.busyOff;

  let cursor = S.start;
  let html = '';
  bs.forEach((blk, i) => {
    let time = '';
    if (blk.at) time = `<div class="time"><b>${clockS(blk.at[0])}</b>${S.lang === 'ar' ? 'إلى' : 'to'} ${clockS(blk.at[1])}</div>`;
    else if (blk.min) { time = `<div class="time"><b>${clockS(cursor)}</b>${num(blk.min)} ${S.lang === 'ar' ? 'د' : 'min'}</div>`; cursor += blk.min; }
    const done = !!prog[blk.id];
    const pill = t.types[blk.type] || '';
    const checkable = blk.type !== 'rest';
    const label = blk.title || pill;
    if (blk.group && i > 0 && bs[i - 1].group) html += `<li class="or" aria-hidden="true">${esc(t.or)}</li>`;
    html += `<li class="item t-${blk.type}${time ? '' : ' notime'}${done ? ' done' : ''}">${time}
      <div class="body"><div class="ttl"><span class="pill">${esc(pill)}</span>${esc(blk.title)}</div>
      ${blk.sub ? `<div class="sub">${esc(blk.sub)}</div>` : ''}<div class="det">${esc(blk.det)}</div></div>
      ${checkable ? `<button type="button" class="check" role="checkbox" aria-checked="${done}" aria-label="${esc(label)}" data-id="${blk.id}">${CHECK}</button>` : '<span></span>'}</li>`;
  });
  $('#agenda').innerHTML = html;
  const complete = b > 0 && a === b;
  $('#doneMsg').hidden = !complete;
  $('#doneMsg').textContent = (myName() ? KX().doneN(myName()) : t.doneMsg)[d === TODAY ? 0 : 1];
  renderQuote();
  renderHeart(complete);
}

function renderParts() {
  const t = L(), p = parts(), q = quarter(), n = nWeeks();
  const names = portioned() ? t.portionN : t.partN;
  $('#parts').innerHTML = (p ? p.map((r, i) => `<span class="part">${esc(names[i])}${SEP()}${span(r)}</span>`) : names.map((x) => `<span class="part">${esc(x)}</span>`)).join('');
  const pace = $('#pace');
  [...pace.options].forEach((o) => { o.disabled = o.value[0] === 'w' && !!q && +o.value[1] > maxWeeks(q); });
  pace.value = paceVal();
  $('#heavyBox').hidden = !heavy();
  if (heavy() && q) {
    $('#wkSeg').innerHTML = weekParts(q).map((_, i) => `<button type="button" class="segb" data-k="${i + 1}" aria-pressed="${i + 1 === wk()}">${esc(t.weekN(i + 1))}</button>`).join('');
    counts('#wkCounts', weekParts(q), (i) => t.weekN(i + 1), t.wcLbl, 3);
    $('#heavyNote').textContent = t.heavyNote(n);
  }
  const amt = amount(), am = byAmount();
  $('[data-t="lede"]').textContent = am ? t.ledeAmt : t.lede;
  $('#nPick').parentElement.hidden = am;
  $('#nCustom summary').textContent = am ? t.amtStart : t.customRange;
  $('#nPgBox').hidden = unit() !== 'p';
  if (q && document.activeElement !== $('#nPg')) $('#nPg').value = pageOf(q[0]);
  $('#amtBox').hidden = !am;
  if (am) {
    $('#amtOut').textContent = t.amtN(amt.n, unit());
    $('#amtPer').innerHTML = ['d', 'w'].map((x) => `<button type="button" class="segb" data-per="${x}" aria-pressed="${x === amt.per}">${esc(t.amtPer[x])}</button>`).join('');
    const wks = q ? Math.round(1 / rubCredit(q)) : 0;
    $('#amtNote').textContent = q ? `${t.amtThis(rng(q), pageOf(q[0]) === pageOf(q[1]) ? num(pageOf(q[0])) : `${num(pageOf(q[0]))}–${num(pageOf(q[1]))}`)}${wks >= 2 ? ` ${t.amtWks(wks)}` : ''}` : '';
  }
  $('[data-t="newQwhen"]').textContent = am ? t.amtTxt(amt.n, unit(), amt.per) : heavy() ? t.newQwhenHeavy(n) : t.newQwhen;
  $('[data-t="splitHint"]').textContent = am ? t.splitHintA : heavy() ? t.splitHintH : t.splitHint;
  const nVerses = q ? q[1] - q[0] + 1 : 0;
  $('#heavyHint').hidden = am || heavy() || qpw() > 1 || !q || nVerses > 12 || maxWeeks(q) < 2;
  if (q) $('#heavyHint').textContent = t.heavyHint(num(nVerses));
  const few = !q || active()[1] - active()[0] < 2;  // one or two ayat: nothing to divide
  $('#splits').hidden = !p || few;
  if (p && !few) counts('#splits', p, (i) => names[i], t.pcLbl, 1);
  renderRangeUI('n');
  renderRangeUI('r');
}

// number boxes for "how many verses", one per part except the last, which gets the rest
function counts(sel, segs, name, label, min) {
  const box = $(sel);
  if (box.contains(document.activeElement)) return;
  box.innerHTML = `<span class="lbl">${esc(label)}</span>` + segs.map((r, i) => {
    const n = r[1] - r[0] + 1;
    return i < segs.length - 1
      ? `<label>${esc(name(i))} <input type="number" min="${min}" inputmode="numeric" data-i="${i}" value="${n}"></label>`
      : `<span>${esc(name(i))}: ${esc(L().restN(num(n)))}</span>`;
  }).join('');
}

// session start, session length and tasmeeʿ time: − / + in 15-minute steps, or type any time
const hhmm = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
const fromHHMM = (v) => { const m = /^(\d{1,2}):(\d{2})/.exec(v || ''); return m ? (+m[1] * 60 + +m[2]) % 1440 : null; };
function renderTimers() {
  const len = sessLen();
  if (document.activeElement !== $('#start')) $('#start').value = hhmm(Number.isInteger(S.start) ? S.start : 630);
  if (document.activeElement !== $('#tAt')) $('#tAt').value = hhmm(tasmeeAt());
  $('#lenOut').textContent = durTxt(len);
}

// ---- choosing a quarter: a list of all 240, or any range of ayat (it may cross sūrahs)
let rangeUiFresh = true;
const rangeOf = (p) => (p === 'n' ? quarter() : recentQ());
function renderRangeUI(p) {
  const r = rangeOf(p), k = rubFirst(r, p === 'n' ? qpw() : 1);
  const pick = $('#' + p + 'Pick');
  if (rangeUiFresh || pick.dataset.k !== String(k)) { pick.innerHTML = rubOptions(k); pick.dataset.k = String(k); }
  const other = p === 'n' ? recentQ() : quarter();
  const [sf, af] = r ? sa(r[0]) : [other ? sa(other[0])[0] : 1, ''];
  const [st, at] = r ? sa(r[1]) : [sf, ''];
  const put = (id, html, val) => {
    const el = $('#' + p + id);
    if (document.activeElement === el) return;
    if (html !== null && (rangeUiFresh || el.dataset.v !== String(val))) el.innerHTML = html;
    el.dataset.v = String(val);
    el.value = String(val);
  };
  put('Sf', surahOptions(sf), sf);
  put('St', surahOptions(st), st);
  put('Af', null, af);
  put('At', null, at);
  $('#' + p + 'Af').max = SURAH_AYAT[sf - 1];
  $('#' + p + 'At').max = SURAH_AYAT[st - 1];
  if ((r && k === -1) || (p === 'n' && byAmount())) $('#' + p + 'Custom').open = true;
  if (p === 'r') rangeUiFresh = false;
}
function setRange(p, f, t) {
  if (p === 'n') {
    S.range = { from: String(f), to: String(t), s1: '', s2: '', wb: [] };
    S.wk = 1;
    S.weekKey = WEEK;
  } else S.recent = { from: String(f), to: String(t) };
  save(); renderDynamic();
}
function customChanged(p, e) {
  const v = (id) => $('#' + p + id);
  let sf = +v('Sf').value, st = +v('St').value;
  if (e && e.target === v('Sf') && st < sf) { st = sf; v('St').value = String(st); }
  // by verses or pages: choosing where to start is enough, the end follows the amount
  const starts = p === 'n' && byAmount() && e && (e.target === v('Sf') || e.target === v('Af'));
  if (starts && e.target === v('Sf')) v('Af').value = '1';
  v('Af').max = SURAH_AYAT[sf - 1];
  v('At').max = SURAH_AYAT[st - 1];
  const af = parseInt(v('Af').value, 10), at = parseInt(v('At').value, 10);
  const ok = (n, a) => Number.isInteger(a) && a >= 1 && a <= SURAH_AYAT[n - 1];
  const good = ok(sf, af) && ok(st, at) && gOf(st, at) >= gOf(sf, af);
  v('Af').setAttribute('aria-invalid', String(!!v('Af').value && !ok(sf, af)));
  v('At').setAttribute('aria-invalid', String(!!v('At').value && (!ok(st, at) || (good === false && ok(sf, af)))));
  if (starts) { if (ok(sf, af)) setRange(p, ...amtRange(gOf(sf, af))); return; }
  if (!good) return;
  const f = gOf(sf, af), t = gOf(st, at), cur = rangeOf(p);
  if (cur && cur[0] === f && cur[1] === t) return;
  setRange(p, f, t);
}

function renderGlance() {
  const t = L();
  const rows = [
    [t.rowNew, portioned() ? t.gNewH(wholeQ()) : t.gNew],
    [t.rowReview, [...[0, 1, 2].map((d) => revList(revsOf(d))), '—', '—', '—', t.gAll(num(revN()))]],
    [t.rowRecent, t.gRecent.map((x, d) => (d < 3 ? minsTxt(sessSplit(sessLen())[3]) : x))],
    [t.rowListen, t.gListen(revName(0), revName(revN() - 1))],
  ];
  // one card per day; tapping one opens that day
  const today = S.lang === 'ar' ? 'اليوم' : 'Today';
  $('#glanceDays').innerHTML = t.short.map((_, d) => {
    const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + d);
    const tag = d === TODAY ? today : d === 6 ? t.sunTag : '';
    const lines = rows.filter(([, cells]) => cells[d] && cells[d] !== '—').map(([h, cells]) => `<span class="gl-row"><i>${esc(h)}</i><span>${esc(cells[d])}</span></span>`).join('');
    return `<li><button type="button" class="gl-day${d === 6 ? ' sun' : ''}${d === TODAY ? ' today' : ''}" data-d="${d}">
      <span class="gl-head"><b>${esc(dayName(d))}${SEP()}${num(date.getDate())}</b><span>${esc(tag)}</span></span>${lines}</button></li>`;
  }).join('');
}

function renderBanner() {
  const q = quarter();
  const show = !bannerDismissed && S.weekKey && S.weekKey !== WEEK && q;
  $('#banner').hidden = !show;
  if (!show) return;
  const nextHalf = heavy() && !lastWeek();
  $('#nbInputs').hidden = nextHalf;
  $('#nbHalf2').hidden = !nextHalf;
  $('#nbRepeat').hidden = !nextHalf;
  if (nextHalf) {
    $('#bannerText').textContent = L().bannerNext(wk() + 1, nWeeks(), rng(weekParts(q)[wk()]));
    $('#nbHalf2').textContent = L().startNext(wk() + 1);
    return;
  }
  $('#bannerText').textContent = (byAmount() ? L().bannerAmt : L().bannerText)(rng(q));
  const pk = $('#nbPick');
  if (document.activeElement === pk) return;
  // suggest the quarter after this one (or before it, for those memorizing from the end of the muṣḥaf)
  const back = isBack(), k = rubFirst(q, qpw()), step = qpw();
  bannerCont = null;
  let selK = -1;
  if (byAmount()) bannerCont = amtNext(q);
  else if (k >= 0) selK = back ? Math.max(0, k - step) : Math.min(239, k + step);
  else if (!back && q[1] < TOTAL) bannerCont = [q[1] + 1, Math.min(TOTAL, q[1] + q[1] - q[0] + 1)];
  else selK = rubOf(back ? Math.max(1, q[0] - 1) : Math.min(TOTAL, q[1] + 1));
  const key = `${S.lang}|${q}|${selK}|${bannerCont}`;
  if (pk.dataset.key === key) return;
  pk.dataset.key = key;
  pk.innerHTML = (bannerCont ? `<option value="c" selected>${esc(L().contQ(rng(bannerCont)))}</option>` : '') + rubOptions(selK, !bannerCont);
}
let bannerCont = null;

function renderHow() {
  const t = L(), a = active();
  const items = byAmount() ? [t.howAmt(t.amtTxt(amount().n, unit(), amount().per), a ? rng(a) : ''), ...t.how.slice(1)] : heavy() ? [t.howHeavy(wk(), nWeeks(), a ? rng(a) : ''), ...t.how.slice(1)] : t.how;
  $('#howList').innerHTML = items.map((x) => `<li>${x}</li>`).join('');
}

function renderDynamic() { renderName(); renderExtras(); renderHow(); renderStrip(); renderDay(); renderParts(); renderGlance(); renderBanner(); renderReward(); renderKeep(); renderV2(); }
