// Quarter by Quarter · name, catch-up, week card, backup and history
// The app's scripts are plain scripts loaded in order from index.html; they share one scope,
// so a later file can use what an earlier one defines.
'use strict';

// ---------------------------------------------------------------- name, catch-up, week card, backup, history
const K_TXT = {
  en: {
    helloQ: 'Make it yours: what’s your name?', namePh: 'Your name', saveName: 'Save',
    nameEn: 'In English', nameAr: 'In Arabic', nameCheck: 'Your name is shown in both languages. We filled in the other spelling: correct it if it isn’t right.',
    hello: (n) => `As-salāmu ʿalaykum, ${n}`, edit: 'Edit name', planOf: (n) => `${n}’s plan`,
    doneN: (n) => [`Done for today, ${n}. May Allah accept it.`, `This day is complete, ${n}. May Allah accept it.`],
    heartQN: (n) => `How is your heart after today, ${n}?`,
    unlockedN: (n) => `Week complete, ${n}. Alhamdulillah, enjoy it!`,
    partPickLbl: 'Today I’m memorizing', planned: 'planned for today',
    behindNote: 'Running behind is completely normal. Pick the part you’re actually on. From Thursday, a catch-up slot appears for any part still missing.',
    catchTitle: (n) => `Catch-up: ${n}`,
    catchDet: 'If you have 30 minutes today, memorize this missing part the usual way. It counts for today, so the light session below becomes optional.',
    keepTitle: 'Keep a copy',
    keepLede: 'Save your week as an image to keep or send, or save a backup file that restores everything on a new phone. A screenshot of the card works too.',
    saveCard: 'Save week card', saveBackup: 'Save backup file', restore: 'Restore from backup',
    restoreQ: 'This replaces everything on this phone with the backup. Restore it?', restoreYes: 'Restore', restoreNo: 'Cancel',
    restored: 'Restored. Welcome back!', savedImg: 'Week card saved.', savedBackup: 'Backup saved.', declined: 'Not saved.',
    badFile: 'That file isn’t a Quarter by Quarter backup.', noSave: 'Saving isn’t available here. Take a screenshot of the card instead.',
    pastTitle: 'Past weeks', pastEmpty: 'Finished weeks will appear here, starting next week.', saveImgShort: 'Save image',
    cardEyebrow: 'QUARTER BY QUARTER', cardWeek: (n) => (n ? `${n}’s week` : 'My week'),
    cardQuarter: 'This week’s quarter', cardPart: 'This week’s part', cardTicked: 'Ticked', cardTasmee: 'Tasmeeʿ', cardVerses: 'Verses in diary',
    done: 'Done', notYet: 'Not yet', cardReward: 'This week’s reward', cardNoReward: 'No reward chosen',
    cardQuarters: (q) => `Quarters completed with this plan: ${q}`, longWeek: (w, n) => `Long quarter · week ${w} of ${n}`,
    cardQuote: 'The deeds most loved by Allah are the most consistent, even if small.', cardSrc: 'Al-Bukhārī & Muslim',
    unlockedTag: 'Reward unlocked',
  },
  ar: {
    helloQ: 'لتكن الخطة باسمك: ما الاسم؟', namePh: 'الاسم', saveName: 'حفظ',
    nameEn: 'بالإنجليزية', nameAr: 'بالعربية', nameCheck: 'يظهر الاسم باللغتين، وكُتبت التهجئة الأخرى تلقائيًا؛ تُعدَّل إن لم تكن صحيحة.',
    hello: (n) => `السلام عليكم يا ${n}`, edit: 'تعديل الاسم', planOf: (n) => `خطة ${n}`,
    doneN: (n) => [`اكتمل ورد اليوم يا ${n}. تقبّل الله.`, `اكتمل هذا اليوم يا ${n}. تقبّل الله.`],
    heartQN: (n) => `كيف القلب بعد ورد اليوم يا ${n}؟`,
    unlockedN: (n) => `اكتمل الأسبوع يا ${n}. الحمد لله، هنيئًا بالمكافأة!`,
    partPickLbl: 'حفظ اليوم', planned: 'المقرر اليوم',
    behindNote: 'التأخر أمر طبيعي تمامًا. يُختار الجزء الذي وصل إليه الحفظ فعلًا، ومن الخميس تظهر خانة تعويض لأي جزء متبقٍّ.',
    catchTitle: (n) => `تعويض — ${n}`,
    catchDet: 'إن توفرت ٣٠ دقيقة اليوم، يُحفظ هذا الجزء المتبقي بالطريقة المعتادة، ويُحسب ورد اليوم، فتصبح الجلسة الخفيفة اختيارية.',
    keepTitle: 'نسخة للاحتفاظ',
    keepLede: 'حفظ الأسبوع صورةً للاحتفاظ بها أو إرسالها، أو ملف نسخة احتياطية يعيد كل شيء على هاتف جديد. ويكفي أيضًا تصوير البطاقة (سكرين شوت).',
    saveCard: 'حفظ بطاقة الأسبوع', saveBackup: 'حفظ نسخة احتياطية', restore: 'استرجاع من نسخة',
    restoreQ: 'سيُستبدل كل ما على هذا الهاتف بالنسخة الاحتياطية. استرجاع؟', restoreYes: 'استرجاع', restoreNo: 'إلغاء',
    restored: 'تم الاسترجاع. أهلًا بالعودة!', savedImg: 'تم حفظ بطاقة الأسبوع.', savedBackup: 'تم حفظ النسخة الاحتياطية.', declined: 'لم يتم الحفظ.',
    badFile: 'هذا الملف ليس نسخة احتياطية من «ربعًا ربعًا».', noSave: 'الحفظ غير متاح هنا؛ يمكن تصوير البطاقة بدلًا من ذلك.',
    pastTitle: 'الأسابيع السابقة', pastEmpty: 'ستظهر الأسابيع المكتملة هنا بدءًا من الأسبوع القادم.', saveImgShort: 'حفظ الصورة',
    cardEyebrow: 'ربعًا ربعًا', cardWeek: (n) => (n ? `أسبوع ${n}` : 'أسبوعي'),
    cardQuarter: 'ربع هذا الأسبوع', cardPart: 'جزء هذا الأسبوع', cardTicked: 'المنجز', cardTasmee: 'التسميع', cardVerses: 'آيات في الدفتر',
    done: 'تم', notYet: 'لم يتم', cardReward: 'مكافأة الأسبوع', cardNoReward: 'لم تُختر مكافأة',
    cardQuarters: (q) => `الأرباع المكتملة بهذا الجدول: ${q}`, longWeek: (w, n) => `ربع طويل — الأسبوع ${num(w)} من ${num(n)}`,
    cardQuote: '', cardSrc: 'متفق عليه',
    unlockedTag: 'المكافأة مستحقة',
  },
};
const KX = () => txt('K', K_TXT);


// ---- which part is memorized on a session day (defaults catch up automatically)
function memorizedBefore(d) {
  const set = new Set();
  for (const dd of SESSION_DAYS) if (dd < d && dayProg(dd).new) set.add(pickedPart(dd));
  return set;
}
function pickedPart(d) {
  const o = ((S.partPick || {})[WEEK] || {})[d];
  if (o !== undefined) return o;
  if (d > TODAY) return d;                      // future days follow the plan
  const before = memorizedBefore(d);
  for (let i = 0; i <= d; i++) if (!before.has(i)) return i;
  return d;
}
function memorizedAll() {
  const set = new Set();
  for (const dd of SESSION_DAYS) if (dayProg(dd).new) set.add(pickedPart(dd));
  for (const ld of [3, 4, 5]) for (let i = 0; i < 3; i++) if (dayProg(ld)['catch' + i]) set.add(i);
  return set;
}
function catchPart(ld) {
  if (TODAY < 3) return undefined;
  for (let i = 0; i < 3; i++) if (dayProg(ld)['catch' + i]) return i;
  const have = memorizedAll();
  for (let i = 0; i < 3; i++) if (!have.has(i)) return i;
  return undefined;
}

// ---- week snapshot (for the card and the history)
function tallyWith(d, prog) {
  const bs = blocks(d);
  const req = bs.filter((b) => !b.optional && !b.group);
  let total = req.length, done = req.filter((b) => prog[b.id]).length;
  if (bs.some((b) => b.group)) { total += 1; if (bs.some((b) => b.group && prog[b.id])) done += 1; }
  return [done, total];
}
const quartersTotal = () => (S.wins || []).reduce((s, k) => s + ((S.winW || {})[k] ?? 1), 0);
function snapshot(key) {
  const prog = (S.progress || {})[key] || {};
  const [y, m, d0] = key.split('-').map(Number);
  const days = [];
  let done = 0, total = 0;
  for (let d = 0; d < 7; d++) {
    const [a, b] = tallyWith(d, prog[d] || {});
    done += a; total += b;
    days.push({ a, b, date: isoDate(new Date(y, m - 1, d0 + d)), heart: (S.heart || {})[isoDate(new Date(y, m - 1, d0 + d))] || 0 });
  }
  const end = isoDate(new Date(y, m - 1, d0 + 6));
  return {
    key, end, days, done, total,
    tasmee: !!(prog[6] || {}).sunTasmee,
    success: (S.wins || []).includes(key),
    reward: (((S.reward || {})[key]) || '').trim(),
    range: active(), heavy: heavy(), hw: wk(), weeks: nWeeks(), unit: unit(),
    verses: (S.diary || []).filter((e) => e.date >= key && e.date <= end).length,
    quarters: quartersTotal(),
  };
}
function archiveOldWeeks() {
  const keys = Object.keys(S.progress || {}).filter((k) => k !== WEEK);
  if (!keys.length) return;
  S.history = Array.isArray(S.history) ? S.history : [];
  for (const k of keys) {
    const snap = snapshot(k);
    if (snap.done > 0) S.history = [snap, ...S.history.filter((h) => h.key !== k)];
  }
  S.history.sort((a, b) => (a.key < b.key ? 1 : -1));
  S.history = S.history.slice(0, 104);
  S.progress = { [WEEK]: (S.progress || {})[WEEK] || {} };
  save();
}

// ---- dates
const parseIso = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
function weekRange(sn) {
  const loc = S.lang === 'ar' ? 'ar-EG' : 'en-GB';
  const a = parseIso(sn.key), b = parseIso(sn.end);
  return `${a.toLocaleDateString(loc, { day: 'numeric', month: 'short' })} – ${b.toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' })}`;
}

// ---- the week card (canvas → PNG)
const CARD = { bg: '#f4f6f3', surface: '#ffffff', ink: '#1a2624', muted: '#5f6d69', line: '#dde3df', accent: '#2c6a5c', accentSoft: '#e3efea', gold: '#b98a2e', goldSoft: '#f6ecd6' };
const HEART_PATH = 'M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.9 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.7 0 5.7 4 4.2 7.3C19.5 16.4 12 21 12 21z';
function rrect(g, x, y, w, h, r, fill, stroke) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
}
function wrapLines(g, text, maxW) {
  const words = String(text).split(/\s+/), lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}
async function drawWeekCard(sn) {
  try { await document.fonts.ready; } catch (e) { /* fonts optional */ }
  const W = 1080, H = 1350, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d'), ar = S.lang === 'ar', K = KX(), t = L();
  const sans = (w, s) => `${w} ${s}px "IBM Plex Sans Arabic", "Segoe UI", system-ui, sans-serif`;
  const disp = (s) => (ar ? `700 ${s}px "Amiri QBQ", Amiri, "Traditional Arabic", serif` : `italic 500 ${s}px Newsreader, Georgia, serif`);
  g.direction = ar ? 'rtl' : 'ltr';
  const X = (x) => (ar ? W - x : x);
  const side = (s) => (ar ? (s === 'left' ? 'right' : s === 'right' ? 'left' : s) : s);
  g.fillStyle = CARD.bg; g.fillRect(0, 0, W, H);

  // header band
  rrect(g, 40, 40, W - 80, 250, 36, CARD.accent);
  g.textAlign = side('left');
  g.fillStyle = 'rgba(255,255,255,.72)'; g.font = sans(600, 24);
  g.fillText(K.cardEyebrow, X(90), 105);
  g.fillStyle = '#ffffff'; g.font = disp(74);
  g.fillText(K.cardWeek(myName()), X(90), 192);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = sans(400, 28);
  g.fillText(weekRange(sn), X(90), 248);

  // quarter
  g.fillStyle = CARD.muted; g.font = sans(500, 25);
  g.fillText(sn.unit && sn.unit !== 'q' ? K.cardPart : K.cardQuarter, X(90), 352);
  g.fillStyle = CARD.accent; g.font = sans(600, 42);
  g.fillText(sn.range ? rng(sn.range) : '—', X(90), 404);
  if (sn.heavy) { g.textAlign = side('right'); g.fillStyle = CARD.gold; g.font = sans(600, 24); g.fillText(K.longWeek(sn.hw, sn.weeks || 2), X(W - 90), 404); g.textAlign = side('left'); }

  // seven calendar sheets
  const top = 450, n = 7, gap = 14, w = (W - 180 - gap * (n - 1)) / n, h = 196;
  for (let i = 0; i < n; i++) {
    const d = ar ? n - 1 - i : i, day = sn.days[d], x = 90 + i * (w + gap);
    rrect(g, x + 4, top + 8, w, h, 16, CARD.line);
    rrect(g, x, top, w, h, 16, CARD.surface, CARD.line);
    g.save(); g.beginPath(); g.rect(x, top, w, 50); g.clip();
    rrect(g, x, top, w, h, 16, d === 6 ? CARD.gold : CARD.accent); g.restore();
    g.fillStyle = '#5b6662';
    rrect(g, x + w * 0.27, top - 10, 7, 22, 3, '#5b6662'); rrect(g, x + w * 0.73 - 7, top - 10, 7, 22, 3, '#5b6662');
    g.textAlign = 'center';
    g.fillStyle = '#ffffff'; g.font = sans(600, 21); g.fillText(dayShort(d), x + w / 2, top + 34);
    g.fillStyle = CARD.ink; g.font = sans(600, 52); g.fillText(num(parseIso(day.date).getDate()), x + w / 2, top + 116);
    const full = day.b > 0 && day.a === day.b;
    if (full) {
      g.beginPath(); g.arc(x + w / 2, top + 160, 17, 0, Math.PI * 2); g.fillStyle = CARD.accent; g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(x + w / 2 - 8, top + 160); g.lineTo(x + w / 2 - 2, top + 166); g.lineTo(x + w / 2 + 9, top + 153); g.stroke();
    } else { g.fillStyle = CARD.muted; g.font = sans(500, 23); g.fillText(`${num(day.a)}/${num(day.b)}`, x + w / 2, top + 168); }
    if (day.heart) {
      g.save(); g.translate(x + w / 2 - 15, top + h + 18); g.scale(1.25, 1.25);
      g.globalAlpha = 0.35 + day.heart * 0.13; g.fillStyle = CARD.gold; g.fill(new Path2D(HEART_PATH)); g.restore();
    }
  }
  g.textAlign = side('left');

  // stats
  const sy = 720, tw = (W - 180 - 40) / 3;
  const stats = [[K.cardTicked, `${num(sn.done)}/${num(sn.total)}`], [K.cardTasmee, sn.tasmee ? `✓ ${K.done}` : K.notYet], [K.cardVerses, num(sn.verses)]];
  stats.forEach(([lbl, val], i) => {
    const x = 90 + i * (tw + 20);
    rrect(g, x, sy, tw, 140, 22, CARD.surface, CARD.line);
    g.textAlign = 'center';
    g.fillStyle = CARD.muted; g.font = sans(500, 23); g.fillText(lbl, x + tw / 2, sy + 50);
    g.fillStyle = i === 1 && sn.tasmee ? CARD.accent : CARD.ink; g.font = sans(600, 44); g.fillText(val, x + tw / 2, sy + 108);
  });

  // reward
  const ry = 890;
  rrect(g, 90, ry, W - 180, 150, 22, sn.success ? CARD.goldSoft : CARD.surface, sn.success ? CARD.gold : CARD.line);
  g.textAlign = side('left');
  g.fillStyle = CARD.gold; g.font = sans(600, 23);
  g.fillText(sn.success ? `${K.cardReward} · ${K.unlockedTag}`.replace(' · ', ar ? ' — ' : ' · ') : K.cardReward, X(122), ry + 46);
  g.fillStyle = CARD.ink; g.font = sans(500, 32);
  wrapLines(g, sn.reward || K.cardNoReward, W - 260).slice(0, 2).forEach((ln, i) => g.fillText(ln, X(122), ry + 94 + i * 42));

  // quote
  g.textAlign = 'center';
  g.fillStyle = CARD.ink; g.font = `400 46px "Amiri QBQ", Amiri, "Traditional Arabic", serif`; g.direction = 'rtl';
  g.fillText('«أحبُّ الأعمال إلى الله أدومُها وإن قلَّ»', W / 2, 1118);
  g.direction = ar ? 'rtl' : 'ltr';
  if (!ar) { g.fillStyle = CARD.muted; g.font = `italic 400 25px Newsreader, Georgia, serif`; g.fillText(K.cardQuote, W / 2, 1162); }
  g.fillStyle = CARD.gold; g.font = sans(500, 22); g.fillText(K.cardSrc, W / 2, ar ? 1164 : 1200);

  // quarters progress toward a ḥizb
  const q = sn.quarters, inH = q % 4;
  g.textAlign = side('left'); g.fillStyle = CARD.muted; g.font = sans(500, 24);
  g.fillText(K.cardQuarters(qty(q)), X(90), 1262);
  for (let i = 0; i < 4; i++) {
    const segW = 60, x = W - 90 - (4 - i) * (segW + 8) + 8, fillAmt = Math.max(0, Math.min(1, inH - i));
    const xx = ar ? W - x - segW : x;
    rrect(g, xx, 1246, segW, 16, 8, CARD.line);
    if (fillAmt > 0) rrect(g, ar ? xx + segW * (1 - fillAmt) : xx, 1246, segW * fillAmt, 16, 8, CARD.gold);
  }
  return c;
}

// ---- saving files: platform download prompt in the app, plain download in the standalone file
async function saveFile(filename, data) {
  let dl = null;
  try { dl = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('downloads') : null; } catch (e) { dl = null; }
  if (dl) {
    try { await dl.save({ filename, data }); return 'saved'; }
    catch (e) { return e && e.code === 'declined' ? 'declined' : 'error'; }
  }
  try {
    const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return 'saved';
  } catch (e) { return 'error'; }
}
const canvasBlob = (c) => new Promise((res) => c.toBlob(res, 'image/png'));
function keepStatus(msg) { const el = $('#keepStatus'); el.textContent = msg; clearTimeout(keepStatus.t); keepStatus.t = setTimeout(() => (el.textContent = ''), 5000); }
async function saveCard(sn) {
  const c = await drawWeekCard(sn);
  const blob = await canvasBlob(c);
  const who = myName() ? myName().replace(/[\\/:*?"<>|]/g, '') + ' - ' : '';
  const r = await saveFile(`${who}Quarter by Quarter - week of ${sn.key}.png`, blob);
  keepStatus(r === 'saved' ? KX().savedImg : r === 'declined' ? KX().declined : KX().noSave);
}

let previewTimer = 0;
function renderKeep() {
  const K = KX();
  $('#keepTitle').textContent = K.keepTitle;
  $('#keepLede').textContent = K.keepLede;
  $('#saveCardBtn').textContent = K.saveCard;
  $('#saveBackupBtn').textContent = K.saveBackup;
  $('#restoreLbl').textContent = K.restore;
  $('#restoreQ').textContent = K.restoreQ;
  $('#restoreYes').textContent = K.restoreYes;
  $('#restoreNo').textContent = K.restoreNo;
  $('#pastTitle').textContent = K.pastTitle;
  const hist = S.history || [];
  $('#pastList').innerHTML = hist.length ? hist.map((h, i) => {
    const hearts = h.days.map((d) => `<span class="ph" style="--h:${d.heart}">${d.heart ? HEART_SVG : ''}</span>`).join('');
    return `<li class="past-item${h.success ? ' won' : ''}"><div class="past-top"><strong>${esc(weekRange(h))}</strong>
      <button type="button" class="toggle past-save" data-i="${i}">${esc(K.saveImgShort)}</button></div>
      <div class="past-meta">${esc(h.range ? rng(h.range) : '—')}${SEP()}${num(h.done)}/${num(h.total)}${SEP()}${esc(K.cardTasmee)}: ${esc(h.tasmee ? K.done : K.notYet)}${h.success ? `${SEP()}${esc(K.unlockedTag)}` : ''}</div>
      <div class="past-hearts" aria-hidden="true">${hearts}</div></li>`;
  }).join('') : `<li class="past-item empty">${esc(K.pastEmpty)}</li>`;
  clearTimeout(previewTimer);
  previewTimer = setTimeout(async () => {
    try { const c = await drawWeekCard(snapshot(WEEK)); $('#cardPreview').src = c.toDataURL('image/png'); $('#cardPreview').alt = `${K.cardWeek(myName())}, ${weekRange(snapshot(WEEK))}`; } catch (e) { /* preview optional */ }
  }, 350);
}

let nameEditing = false;
function renderName() {
  const K = KX(), n = myName(), nm = S.names || { en: '', ar: '' };
  $('#planOf').hidden = !n;
  if (n) $('#planOf').textContent = K.planOf(n);
  const box = $('#hello');
  if (n && !nameEditing) {
    box.innerHTML = `<p class="hello-line">${esc(K.hello(n))} <button type="button" class="linkbtn" id="nameEdit">${esc(K.edit)}</button></p>`;
  } else if (n) {
    // both spellings, so a wrong automatic one can be corrected
    box.innerHTML = `<form class="name-form" id="nameForm" data-both="1"><span class="name-pair">
      <label for="nameEn">${esc(K.nameEn)}</label><input type="text" id="nameEn" maxlength="30" lang="en" dir="ltr" autocomplete="off" value="${esc(nm.en)}">
      <label for="nameAr">${esc(K.nameAr)}</label><input type="text" id="nameAr" maxlength="30" lang="ar" dir="rtl" autocomplete="off" value="${esc(nm.ar)}">
      </span><p class="hint name-note">${esc(K.nameCheck)}</p>
      <button type="submit" class="toggle save" style="align-self:flex-start">${esc(K.saveName)}</button></form>`;
  } else {
    box.innerHTML = `<form class="name-form" id="nameForm"><label for="nameIn">${esc(K.helloQ)}</label>
      <span class="name-row"><input type="text" id="nameIn" maxlength="30" autocomplete="given-name" placeholder="${esc(K.namePh)}">
      <button type="submit" class="toggle save">${esc(K.saveName)}</button></span></form>`;
  }
}

function setupKeep() {
  $('#hello').addEventListener('click', (e) => {
    if (e.target.id === 'nameEdit') { nameEditing = true; renderName(); $(S.lang === 'ar' ? '#nameAr' : '#nameEn').focus(); }
  });
  $('#hello').addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.dataset.both) {
      const en = $('#nameEn').value.trim().slice(0, 30), ar = $('#nameAr').value.trim().slice(0, 30);
      // a field left empty is filled from the other one
      S.names = { en: en || translateName(ar, 'en'), ar: ar || translateName(en, 'ar') };
      S.name = S.names[S.lang] || S.names.en || S.names.ar;
      nameEditing = false;
    } else {
      S.names = namesFrom($('#nameIn').value);
      S.name = S.names[S.lang] || '';
      nameEditing = !!S.name; // show both spellings once, to check the automatic one
    }
    save(); renderName(); renderDynamic();
    if (nameEditing) $(S.lang === 'ar' ? '#nameEn' : '#nameAr').focus();
  });
  $('#saveCardBtn').addEventListener('click', () => saveCard(snapshot(WEEK)));
  $('#rewardCardBtn').addEventListener('click', () => saveCard(snapshot(WEEK)));
  $('#pastList').addEventListener('click', (e) => {
    const b = e.target.closest('.past-save');
    if (b) saveCard((S.history || [])[+b.dataset.i]);
  });
  $('#saveBackupBtn').addEventListener('click', async () => {
    const data = JSON.stringify({ app: 'quarter-by-quarter', v: 1, savedAt: new Date().toISOString(), state: S }, null, 1);
    const r = await saveFile(`Quarter by Quarter backup ${isoDate(new Date())}.json`, data);
    keepStatus(r === 'saved' ? KX().savedBackup : r === 'declined' ? KX().declined : KX().noSave);
  });
  let pending = null;
  $('#restoreFile').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const obj = JSON.parse(rd.result);
        if (!obj || obj.app !== 'quarter-by-quarter' || typeof obj.state !== 'object') throw new Error('bad');
        pending = obj.state;
        $('#restoreConfirm').hidden = false;
      } catch (err) { keepStatus(KX().badFile); }
    };
    rd.readAsText(f);
  });
  $('#restoreLbl').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#restoreFile').click(); } });
  $('#restoreNo').addEventListener('click', () => { pending = null; $('#restoreConfirm').hidden = true; });
  $('#restoreYes').addEventListener('click', () => {
    if (!pending) return;
    for (const k of Object.keys(S)) delete S[k];
    Object.assign(S, JSON.parse(JSON.stringify(defaults)), pending);
    migrate(S);
    if ((Number.isInteger(S.tday) ? S.tday : 6) !== TDAY) { save(); location.reload(); return; }
    pending = null; $('#restoreConfirm').hidden = true;
    archiveOldWeeks(); save(); renderStatic(); renderDynamic();
    keepStatus(KX().restored);
  });
  $('#partPick').addEventListener('change', (e) => {
    S.partPick = { [WEEK]: { ...(((S.partPick || {})[WEEK]) || {}), [sel]: +e.target.value } };
    save(); renderStrip(); renderDay(); renderReward();
  });
}
