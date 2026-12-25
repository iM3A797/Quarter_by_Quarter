// Quarter by Quarter · setup, memorization map, streak, calendar, quizzes
// The app's scripts are plain scripts loaded in order from index.html; they share one scope,
// so a later file can use what an earlier one defines.
'use strict';

// ================================================================ setup, map, streak, calendar, quizzes
const F_TXT = {
  en: {
    stage: 'Test version · its data is kept apart from the main site',
    obTitle: ['Welcome', 'Where do you start?', 'What do you review?', 'Your times'],
    obLang: 'Language', obName: 'Your name (optional)', obNamePh: 'Your name',
    obStartQ: 'The quarter you will memorize this week', obStartA: 'The ayah you will start with', obDir: 'Direction',
    obDirF: 'From the start of the muṣḥaf', obDirB: 'From the end (Juz ʿAmma first)',
    obPace: 'Pace', obRevN: 'How many quarters you already know and want to keep strong',
    obRevNote: (k) => (k ? `We’ll fill them with the ${k} quarters before your starting point. You can change any of them later.` : 'You’re starting at the very beginning, so name your review quarters later in “Your quarters”.'),
    obStart: 'Memorizing session starts', obLen: 'Session length', obTday: 'Tasmeeʿ day', obTat: 'Tasmeeʿ time',
    obNext: 'Next', obBack: 'Back', obDone: 'Start my plan', obSkip: 'Skip', obStep: (i, n) => `Step ${i} of ${n}`,
    obAgain: 'Set up my plan again',
    mapTitle: 'My memorization map', mapOpen: 'Show all 240 quarters', mapHide: 'Hide the map',
    mapSum: (q, h, p) => `${q} quarters memorized · ${h} of 60 aḥzāb · ${p}%`,
    mapHint: 'Each square is one quarter; each row is one juzʾ. Tap a square to mark it memorized or not. Finished weeks are added on their own.',
    mapLegend: ['Memorized', 'This week', 'Review', 'Partly memorized'], mapSome: (n, raw) => `+${n} ${raw === 1 ? 'verse' : 'verses'} of unfinished quarters`,
    streak: (n) => `${n} days in a row`,
    ics: 'Add my times to the calendar', icsSaved: 'Calendar file saved. Open it to add the reminders.',
    icsSession: 'Qur’an memorizing session', icsTasmee: 'Tasmeeʿ', icsDesc: 'Quarter by Quarter',
    plRep: 'Repeat each ayah', plDl: 'Download for offline', plDling: (a, b) => `Downloading ${a} of ${b}…`, plDlDone: 'Saved for offline listening',
    plDlFail: 'Download didn’t finish. Check the connection and try again.', plDlFull: 'Whole-sūrah recordings are not downloaded (they are large).',
    qzTitle: 'Test yourself', qzLede: 'A short quiz from the ayat you choose: complete the ayah, what comes next or before, and where an ayah is.',
    qzType: { r: 'Quarter', h: 'Ḥizb', j: 'Juzʾ' }, qzHizb: (n) => `Ḥizb ${n}`,
    qzN: 'Questions', qzStart: 'Start the quiz', qzLoading: 'Loading the Qur’an text…', qzLoadErr: 'Couldn’t load the text. Check the connection and try again.',
    qzBest: (b, n) => `Your best here: ${b} of ${n}`,
    qzQ: { complete: 'Complete the ayah', next: 'Which ayah comes next?', prev: 'Which ayah comes before it?', where: 'Which quarter is this ayah in?' },
    qzProg: (i, n) => `Question ${i} of ${n}`, qzQuit: 'Stop',
    qzRight: 'Correct, mā shāʾ Allāh!', qzWrong: 'Not quite. The right answer is marked.', qzRef: (r) => `The ayah: ${r}`,
    qzNext: 'Next', qzFinish: 'See my score',
    qzScore: (a, n) => `${a} of ${n}`,
    qzMsg: (p) => (p === 1 ? 'Perfect! May Allah keep it firm in your heart.' : p >= 0.7 ? 'Very good. Review the ones you missed once more.' : 'Keep going: listen to this part again and try once more tomorrow.'),
    qzMissed: (n) => `Questions to review (${n})`, qzYours: 'You chose:', qzTrue: 'The right answer:',
    qzAgain: 'Try again', qzBack: 'Choose other ayat',
    qzSrc: 'Qur’an text: The Noble Qur’an Encyclopedia (quranenc.com), via quran-json, CC BY-SA 4.0.',
    hqTitle: 'My halaqa', hqLede: 'Memorize with a teacher: students join with an invite link, and the teacher follows everyone’s week in one place.',
    hqSignIn: 'Sign in with Google (at the top) to create a halaqa or join one.', hqSignInJoin: 'You were invited to a halaqa. Sign in with Google (at the top) to join it.',
    hqJoinQ: (n) => `Join the halaqa “${n}”? Your teacher will see your weekly progress: your quarter, ticks, tasmeeʿ and streak.`,
    hqJoin: 'Join', hqNotNow: 'Not now', hqNotFound: 'This invite link isn’t valid any more.',
    hqIn: (n) => `You’re in the halaqa “${n}”. Your teacher sees your weekly progress.`, hqLeave: 'Leave the halaqa', hqSure: 'Tap again to confirm',
    hqCreate: 'Create a halaqa (for teachers)', hqNamePh: 'Halaqa name', hqCreateBtn: 'Create', hqCreateNote: 'You’ll get an invite link to send your students. Only you see their progress.',
    hqInvite: 'Invite link', hqCopy: 'Copy link', hqCopied: 'Copied', hqShare: 'Share', hqShareText: (n) => `Join my halaqa “${n}” on Quarter by Quarter`,
    hqMembers: (n) => `${n} students`, hqNone: 'No students yet. Send them the invite link.', hqStudent: 'Student',
    hqTicked: (a, b) => `${a}/${b} this week`, hqTasmee: 'tasmeeʿ ✓', hqSeen: (d) => `last active ${d}`, hqWeek: (w, n) => `week ${w} of ${n}`,
    bdTitle: 'Who are your Qur’an buddies?', bdLede: 'Memorize alongside friends: you and each buddy see one another’s week, and can send a word of encouragement. Your buddies don’t see each other.',
    bdSignIn: 'Sign in with Google (at the top) to invite a buddy.', bdSignInJoin: 'A friend invited you to be Qur’an buddies. Sign in with Google (at the top) to accept.',
    bdInvite: 'Invite a buddy', bdInviteMore: 'Invite another buddy', bdFull: (n) => `You have ${n} buddies and open invitations, the most possible. End one to invite someone else.`, bdInviteLink: 'Invitation link', bdOne: 'Each link is for one friend: make a new one for the next.', bdWaiting: 'Send this link to your friend. Once they accept, you’ll see each other’s week here.', bdCancel: 'Cancel the invitation',
    bdInviteQ: (n) => `${n} invited you to be Qur’an buddies: you’ll see each other’s weekly progress. Accept?`, bdAccept: 'Accept', bdNotNow: 'Not now',
    bdNotFound: 'This buddy link isn’t valid any more, or someone already accepted it.', bdYou: 'Your buddy', bdNoData: 'Your buddy hasn’t opened the app since you paired up.',
    bdCheer: (n) => `Encourage ${n}`, bdCheered: 'Encouragement sent', bdGotCheer: (n) => `${n} sent you encouragement. Keep going!`, bdEnd: 'End the buddy pairing',
    bdShareText: 'Be my Qur’an buddy on Quarter by Quarter: we’ll see each other’s week and keep each other going.',
    hqMem: (n) => `${n} quarters memorized`, hqStreak: (n) => `${n} days in a row`, hqDelete: 'Delete this halaqa', hqErr: 'That didn’t work. Check the connection and try again.',
  },
  ar: {
    stage: 'نسخة تجريبية — بياناتها منفصلة عن الموقع الأساسي',
    obTitle: ['أهلًا بك', 'من أين تبدأ؟', 'ماذا تراجع؟', 'مواعيدك'],
    obLang: 'اللغة', obName: 'الاسم (اختياري)', obNamePh: 'الاسم',
    obStartQ: 'الربع الذي ستحفظه هذا الأسبوع', obStartA: 'الآية التي ستبدأ بها', obDir: 'اتجاه الحفظ',
    obDirF: 'من أول المصحف', obDirB: 'من آخر المصحف (جزء عمّ أولًا)',
    obPace: 'الوتيرة', obRevN: 'كم ربعًا تحفظه بالفعل وتريد تثبيته',
    obRevNote: (k) => (k ? `سنختار لها الأرباع الـ${k} السابقة لبدايتك، ويمكن تغيير أي منها لاحقًا.` : 'أنت تبدأ من البداية، فاختر أرباع المراجعة لاحقًا من «الأرباع».'),
    obStart: 'بداية جلسة الحفظ', obLen: 'مدة الجلسة', obTday: 'يوم التسميع', obTat: 'موعد التسميع',
    obNext: 'التالي', obBack: 'رجوع', obDone: 'ابدأ خطتي', obSkip: 'تخطٍّ', obStep: (i, n) => `الخطوة ${i} من ${n}`,
    obAgain: 'إعداد الخطة من جديد',
    mapTitle: 'خريطة حفظي', mapOpen: 'عرض الأرباع الـ٢٤٠', mapHide: 'إخفاء الخريطة',
    mapSum: (q, h, p) => `${q} ربعًا محفوظًا — ${h} من ٦٠ حزبًا — ${p}٪`,
    mapHint: 'كل مربع ربع، وكل سطر جزء. اضغط على مربع لتعليمه محفوظًا أو لا. الأسابيع المكتملة تُضاف وحدها.',
    mapLegend: ['محفوظ', 'هذا الأسبوع', 'مراجعة', 'محفوظ جزء منه'], mapSome: (n, raw) => `+${L().amtN(raw, 'v')} من أرباع لم تكتمل`,
    streak: (n) => `${n} أيام متتالية`,
    ics: 'إضافة المواعيد إلى التقويم', icsSaved: 'تم حفظ ملف التقويم؛ افتحه لإضافة التذكيرات.',
    icsSession: 'جلسة حفظ القرآن', icsTasmee: 'التسميع', icsDesc: 'ربعًا ربعًا',
    plRep: 'تكرار كل آية', plDl: 'تنزيل للاستماع بدون إنترنت', plDling: (a, b) => `جارٍ التنزيل ${a} من ${b}…`, plDlDone: 'محفوظ للاستماع بدون إنترنت',
    plDlFail: 'لم يكتمل التنزيل. تأكد من الاتصال وحاول مرة أخرى.', plDlFull: 'تسجيلات السور الكاملة لا تُنزَّل لأنها كبيرة.',
    qzTitle: 'اختبر حفظك', qzLede: 'اختبار قصير من الآيات التي تختارها: أكمل الآية، وما الآية التالية أو السابقة، وفي أي ربع هذه الآية.',
    qzType: { r: 'ربع', h: 'حزب', j: 'جزء' }, qzHizb: (n) => `الحزب ${n}`,
    qzN: 'عدد الأسئلة', qzStart: 'ابدأ الاختبار', qzLoading: 'جارٍ تحميل نص القرآن…', qzLoadErr: 'تعذّر تحميل النص. تأكد من الاتصال وحاول مرة أخرى.',
    qzBest: (b, n) => `أفضل نتيجة هنا: ${b} من ${n}`,
    qzQ: { complete: 'أكمل الآية', next: 'ما الآية التالية؟', prev: 'ما الآية السابقة لها؟', where: 'في أي ربع هذه الآية؟' },
    qzProg: (i, n) => `السؤال ${i} من ${n}`, qzQuit: 'إنهاء',
    qzRight: 'إجابة صحيحة، ما شاء الله!', qzWrong: 'ليست هذه. الإجابة الصحيحة معلَّمة.', qzRef: (r) => `الآية: ${r}`,
    qzNext: 'التالي', qzFinish: 'عرض النتيجة',
    qzScore: (a, n) => `${a} من ${n}`,
    qzMsg: (p) => (p === 1 ? 'ممتاز! ثبّته الله في قلبك.' : p >= 0.7 ? 'جيد جدًا. راجع ما أخطأت فيه مرة أخرى.' : 'استمر: استمع لهذا الجزء مرة أخرى وأعد المحاولة غدًا.'),
    qzMissed: (n) => `أسئلة للمراجعة (${n})`, qzYours: 'اخترت:', qzTrue: 'الصحيح:',
    qzAgain: 'إعادة المحاولة', qzBack: 'اختيار آيات أخرى',
    qzSrc: 'نص القرآن: موسوعة القرآن الكريم (quranenc.com) عبر quran-json، برخصة CC BY-SA 4.0.',
    hqTitle: 'حلقتي', hqLede: 'الحفظ مع محفّظ: ينضم الطلاب برابط دعوة، ويتابع المحفّظ أسبوع كل واحد منهم في مكان واحد.',
    hqSignIn: 'سجّل الدخول بحساب Google (بالأعلى) لإنشاء حلقة أو الانضمام إلى حلقة.', hqSignInJoin: 'وصلتك دعوة لحلقة. سجّل الدخول بحساب Google (بالأعلى) للانضمام.',
    hqJoinQ: (n) => `الانضمام إلى حلقة «${n}»؟ سيرى المحفّظ تقدّمك الأسبوعي: الربع والإنجاز والتسميع والأيام المتتالية.`,
    hqJoin: 'انضمام', hqNotNow: 'ليس الآن', hqNotFound: 'رابط الدعوة هذا لم يعد صالحًا.',
    hqIn: (n) => `أنت في حلقة «${n}». المحفّظ يرى تقدّمك الأسبوعي.`, hqLeave: 'مغادرة الحلقة', hqSure: 'اضغط مرة أخرى للتأكيد',
    hqCreate: 'إنشاء حلقة (للمحفّظين)', hqNamePh: 'اسم الحلقة', hqCreateBtn: 'إنشاء', hqCreateNote: 'ستحصل على رابط دعوة ترسله لطلابك، ولا يرى تقدّمهم أحد غيرك.',
    hqInvite: 'رابط الدعوة', hqCopy: 'نسخ الرابط', hqCopied: 'تم النسخ', hqShare: 'مشاركة', hqShareText: (n) => `انضم إلى حلقتي «${n}» على ربعًا ربعًا`,
    hqMembers: (n) => `${n} طالب`, hqNone: 'لا طلاب بعد. أرسل لهم رابط الدعوة.', hqStudent: 'طالب',
    hqTicked: (a, b) => `${a}/${b} هذا الأسبوع`, hqTasmee: 'التسميع ✓', hqSeen: (d) => `آخر نشاط ${d}`, hqWeek: (w, n) => `الأسبوع ${w} من ${n}`,
    bdTitle: 'من هم أصحابك في القرآن؟', bdLede: 'احفظ مع أصحابك: ترى أسبوع كل صاحب ويرى أسبوعك، ويمكنكما تشجيع بعضكما. ولا يرى أصحابك تقدّم بعضهم.',
    bdSignIn: 'سجّل الدخول بحساب Google (بالأعلى) لدعوة صاحب.', bdSignInJoin: 'صاحبك دعاك لتكونا صاحبين في القرآن. سجّل الدخول بحساب Google (بالأعلى) للقبول.',
    bdInvite: 'ادعُ صاحبك', bdInviteMore: 'ادعُ صاحبًا آخر', bdFull: (n) => `لديك ${n} من الأصحاب والدعوات المفتوحة، وهو الحد الأقصى. أنهِ واحدة لتدعو غيرها.`, bdInviteLink: 'رابط الدعوة', bdOne: 'كل رابط لصاحب واحد؛ أنشئ رابطًا جديدًا للتالي.', bdWaiting: 'أرسل هذا الرابط لصاحبك. عندما يقبل، سيرى كل منكما أسبوع الآخر هنا.', bdCancel: 'إلغاء الدعوة',
    bdInviteQ: (n) => `${n} يدعوك لتكونا صاحبين في القرآن: سيرى كل منكما تقدّم الآخر الأسبوعي. قبول؟`, bdAccept: 'قبول', bdNotNow: 'ليس الآن',
    bdNotFound: 'رابط الصاحب هذا لم يعد صالحًا، أو قبله شخص آخر.', bdYou: 'صاحبك', bdNoData: 'صاحبك لم يفتح التطبيق منذ ارتباطكما.',
    bdCheer: (n) => `شجّع ${n}`, bdCheered: 'تم إرسال التشجيع', bdGotCheer: (n) => `${n} أرسل لك تشجيعًا. استمر!`, bdEnd: 'إنهاء الصحبة',
    bdShareText: 'كن صاحبي في القرآن على «ربعًا ربعًا»: نرى أسبوع بعض ونشجّع بعض.',
    hqMem: (n) => `${n} ربعًا محفوظًا`, hqStreak: (n) => `${n} أيام متتالية`, hqDelete: 'حذف هذه الحلقة', hqErr: 'لم يتم ذلك. تأكد من الاتصال وحاول مرة أخرى.',
  },
};
const FX = () => txt('F', F_TXT);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- quarters fully inside a range, and the memorization map
const quartersIn = (r) => { const out = []; if (!r) return out; for (let k = rubOf(r[0]); k < 240 && RUB_START[k] <= r[1]; k++) { const x = rubRange(k); if (x[0] >= r[0] && x[1] <= r[1]) out.push(k); } return out; };
function memSeed() {
  if (Array.isArray(S.mem)) return;
  const set = new Set(quartersIn(recentQ()));
  for (const h of S.history || []) if (h.success && Array.isArray(h.range) && (!h.heavy || h.hw === (h.weeks || 2))) quartersIn(h.range).forEach((k) => set.add(k));
  S.mem = [...set].sort((a, b) => a - b);
}
const memHas = (k) => (S.mem || []).includes(k);
function memAdd(ks) { if (!ks.length) return; const set = new Set(S.mem || []); ks.forEach((k) => set.add(k)); S.mem = [...set].sort((a, b) => a - b); }
// what has been memorized as ranges of ayat, so slow and custom weeks add up to whole quarters
function memAddRange(r) {
  if (!r) return;
  const out = [];
  for (const x of [...(S.memR || []), [r[0], r[1]]].sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1];
    if (last && x[0] <= last[1] + 1) last[1] = Math.max(last[1], x[1]); else out.push([x[0], x[1]]);
  }
  S.memR = out;
  const ks = [];
  for (let k = rubOf(r[0]); k < 240 && RUB_START[k] <= r[1]; k++) if (memVerses(k) === RUB_START[k + 1] - RUB_START[k]) ks.push(k);
  memAdd(ks);
}
const memVerses = (k) => { const x = rubRange(k); return (S.memR || []).reduce((s, [f, t]) => s + Math.max(0, Math.min(t, x[1]) - Math.max(f, x[0]) + 1), 0); };
function renderMap() {
  const f = FX(), n = (S.mem || []).length;
  $('#mapTitle').textContent = f.mapTitle;
  const some = {};
  for (let k = 0; k < 240; k++) if (!memHas(k)) { const v = memVerses(k); if (v && v < RUB_START[k + 1] - RUB_START[k]) some[k] = v; }
  const extra = Object.values(some).reduce((a, b) => a + b, 0);
  $('#mapSum').textContent = f.mapSum(num(n), qty(n / 4), num(Math.round((n / 240) * 100))) + (extra ? `${SEP()}${f.mapSome(num(extra), extra)}` : '');
  $('#mapBar').style.setProperty('--p', n / 240);
  $('#mapOpen').textContent = $('#mapDet').open ? f.mapHide : f.mapOpen;
  if (!$('#mapDet').open) return;
  $('#mapHint').textContent = f.mapHint;
  $('#mapLegend').innerHTML = f.mapLegend.map((x, i) => `<span><i class="qc ${['m', 'cur', 'rev', 'some'][i]}"></i>${esc(x)}</span>`).join('');
  const cur = new Set(quartersIn(quarter()).concat(quarter() ? [rubOf(quarter()[0])] : [])), rev = new Set([...Array(revN()).keys()].map(revQ).filter((k) => k >= 0));
  let h = '';
  for (let j = 0; j < 30; j++) {
    h += `<div class="qrow"><span class="qj">${num(j + 1)}</span>`;
    for (let k = j * 8; k < j * 8 + 8; k++) {
      const cls = ['qc', memHas(k) ? 'm' : '', cur.has(k) ? 'cur' : '', rev.has(k) ? 'rev' : '', some[k] ? 'some' : ''].join(' ');
      h += `<button type="button" class="${cls}" data-k="${k}"${some[k] ? ` style="--f:${Math.max(12, Math.round((some[k] / (RUB_START[k + 1] - RUB_START[k])) * 100))}%"` : ''} aria-pressed="${memHas(k)}" title="${esc(rubLabel(k))}" aria-label="${esc(rubLabel(k))}"></button>`;
    }
    h += '</div>';
  }
  $('#qmap').innerHTML = h;
}

// ---- days in a row with something ticked (past weeks from the history, this week from the ticks)
function streak() {
  const done = {};
  for (const h of S.history || []) for (const d of h.days || []) if (d.a > 0) done[d.date] = true;
  for (let d = 0; d <= TODAY; d++) if (tally(d)[0] > 0) done[dayKey(d)] = true;
  let n = 0;
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!done[isoDate(day)]) day.setDate(day.getDate() - 1); // today still counts until it ends
  while (done[isoDate(day)]) { n++; day.setDate(day.getDate() - 1); }
  return n;
}

// ---- calendar file with the weekly sessions and tasmeeʿ (works with Apple, Google and Outlook calendars)
function icsFile() {
  const f = FX(), stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const dt = (d, m) => { const x = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + d, 0, m); return `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`; };
  const ev = (id, d, m, len, title, alarm) => ['BEGIN:VEVENT', `UID:qbq-${id}-${stamp}@quarter-by-quarter`, `DTSTAMP:${stamp}`, `DTSTART:${dt(d, m)}`, `DURATION:PT${len}M`,
    'RRULE:FREQ=WEEKLY', `SUMMARY:${title}`, `DESCRIPTION:${f.icsDesc}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, `TRIGGER:-PT${alarm}M`, 'END:VALARM', 'END:VEVENT'];
  const start = Number.isInteger(S.start) ? S.start : 630;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Quarter by Quarter//EN', 'CALSCALE:GREGORIAN',
    ...SESSION_DAYS.flatMap((d) => ev('s' + d, d, start, sessLen(), f.icsSession, 10)),
    ...ev('t', 6, tasmeeAt(), 60, f.icsTasmee, 30), 'END:VCALENDAR'];
  return lines.join('\r\n') + '\r\n';
}

// ---- first-run setup
const OB = { step: 0, d: null };
function obOpen() {
  const q = quarter(), k = q ? rubOf(q[0]) : 0;
  OB.step = 0;
  const [su, ay] = q ? sa(q[0]) : [S.dir === 'back' ? 114 : 1, 1];
  OB.d = { su, ay, amt: amount(), name: myName(), k, dir: S.dir === 'back' ? 'back' : 'fwd', pace: paceVal(), revN: revN(), start: Number.isInteger(S.start) ? S.start : 630, len: sessLen(), tday: TDAY, tAt: tasmeeAt() };
  $('#onboard').hidden = false;
  document.body.style.overflow = 'hidden';
  obRender();
}
function obClose() { $('#onboard').hidden = true; if (!SHR.open) document.body.style.overflow = ''; }
// the review quarters a new plan starts with: the ones just before the start (or just after it, from the end of the muṣḥaf)
const obRevs = (d) => { const out = []; for (let i = 1; out.length < d.revN; i++) { const k = d.dir === 'back' ? d.k + i : d.k - i; if (k < 0 || k > 239) break; out.push(k); } return out; };
function obRender() {
  const f = FX(), t = L(), d = OB.d, n = 4, box = $('#obBox');
  const timer = (id, val) => `<span class="timer"><button type="button" data-step="${id}:-15" aria-label="−15">−</button><input type="time" step="900" id="${id}" value="${hhmm(val)}"><button type="button" data-step="${id}:15" aria-label="+15">+</button></span>`;
  let body = '';
  if (OB.step === 0) body = `<div class="ob-f"><span class="ob-l">${esc(f.obLang)}</span><div class="seg" role="group"><button type="button" class="segb" data-lang="ar" aria-pressed="${S.lang === 'ar'}">عربي</button><button type="button" class="segb" data-lang="en" aria-pressed="${S.lang === 'en'}">English</button></div></div>
    <label class="ob-f"><span class="ob-l">${esc(f.obName)}</span><input type="text" id="obName" maxlength="30" autocomplete="given-name" placeholder="${esc(f.obNamePh)}" value="${esc(d.name)}"></label>`;
  const am = d.pace === 'v' || d.pace === 'p';
  // the pace comes first: by verses or pages you start at an ayah, otherwise at a quarter
  if (OB.step === 1) body = `<label class="ob-f"><span class="ob-l">${esc(f.obPace)}</span><select id="obPace">${PACES.map((v) => `<option value="${v}"${v === d.pace ? ' selected' : ''}>${esc(t.paceOpt(v))}</option>`).join('')}</select></label>
    ${am ? `<div class="ob-f"><div class="size"><span class="timer"><button type="button" data-amt="-1" aria-label="−1">−</button><output>${esc(t.amtN(d.amt.n, d.pace))}</output><button type="button" data-amt="1" aria-label="+1">+</button></span>
      <div class="seg" role="group">${['d', 'w'].map((x) => `<button type="button" class="segb" data-per="${x}" aria-pressed="${x === d.amt.per}">${esc(t.amtPer[x])}</button>`).join('')}</div></div></div>` : ''}
    ${am ? `<div class="ob-f"><span class="ob-l">${esc(f.obStartA)}</span><div class="size"><select id="obSu">${surahOptions(d.su)}</select><input type="number" id="obAy" min="1" max="${SURAH_AYAT[d.su - 1]}" inputmode="numeric" value="${d.ay}" aria-label="Ayah"></div></div>`
      : `<label class="ob-f"><span class="ob-l">${esc(f.obStartQ)}</span><select id="obK" class="qsel">${rubOptions(d.k, false)}</select></label>`}
    <div class="ob-f"><span class="ob-l">${esc(f.obDir)}</span><div class="seg" role="group"><button type="button" class="segb" data-dir="fwd" aria-pressed="${d.dir === 'fwd'}">${esc(f.obDirF)}</button><button type="button" class="segb" data-dir="back" aria-pressed="${d.dir === 'back'}">${esc(f.obDirB)}</button></div></div>`;
  if (OB.step === 2) body = `<div class="ob-f"><span class="ob-l">${esc(f.obRevN)}</span><span class="timer"><button type="button" data-rev="-1" aria-label="−1">−</button><output>${num(d.revN)}</output><button type="button" data-rev="1" aria-label="+1">+</button></span></div>
    <p class="hint">${esc(f.obRevNote(obRevs(d).length ? num(obRevs(d).length) : 0))}</p>
    <ul class="ob-revs">${obRevs(d).map((k) => `<li>${esc(rubLabel(k))}</li>`).join('')}</ul>`;
  if (OB.step === 3) body = `<div class="ob-f"><span class="ob-l">${esc(f.obStart)}</span>${timer('obStartT', d.start)}</div>
    <div class="ob-f"><span class="ob-l">${esc(f.obLen)}</span><span class="timer"><button type="button" data-len="-15" aria-label="−15">−</button><output>${esc(durTxt(d.len))}</output><button type="button" data-len="15" aria-label="+15">+</button></span></div>
    <label class="ob-f"><span class="ob-l">${esc(f.obTday)}</span><select id="obTday">${T[S.lang].days.map((x, i) => `<option value="${i}"${i === d.tday ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
    <div class="ob-f"><span class="ob-l">${esc(f.obTat)}</span>${timer('obTatT', d.tAt)}</div>`;
  box.innerHTML = `<p class="ob-step">${esc(f.obStep(num(OB.step + 1), num(n)))}</p><h2 id="obTitle">${esc(f.obTitle[OB.step])}</h2>${body}
    <div class="ob-actions"><button type="button" class="linkbtn" id="obSkip">${esc(f.obSkip)}</button><span>
    ${OB.step ? `<button type="button" class="toggle" id="obBack">${esc(f.obBack)}</button>` : ''}
    <button type="button" class="toggle save" id="obNext">${esc(OB.step === n - 1 ? f.obDone : f.obNext)}</button></span></div>`;
}
function obRead() {
  const d = OB.d, v = (id) => { const el = document.getElementById(id); return el ? el.value : null; };
  if (v('obName') !== null) d.name = v('obName').trim();
  if (v('obK') !== null) { d.k = +v('obK'); [d.su, d.ay] = sa(RUB_START[d.k]); }
  if (v('obSu') !== null) {
    const su = +v('obSu');
    d.ay = su === d.su ? Math.min(SURAH_AYAT[su - 1], Math.max(1, parseInt(v('obAy'), 10) || 1)) : 1;
    d.su = su; d.k = rubOf(gOf(d.su, d.ay));
  }
  if (v('obPace') !== null) d.pace = v('obPace');
  if (v('obTday') !== null) d.tday = +v('obTday');
  if (v('obStartT') !== null && fromHHMM(v('obStartT')) !== null) d.start = fromHHMM(v('obStartT'));
  if (v('obTatT') !== null && fromHHMM(v('obTatT')) !== null) d.tAt = fromHHMM(v('obTatT'));
}
function obFinish() {
  const d = OB.d;
  if (d.name) { S.names = namesFrom(d.name); S.name = S.names[S.lang] || d.name; }
  const am = d.pace === 'v' || d.pace === 'p';
  S.unit = am ? d.pace : 'q'; S.amt = d.amt; S.dir = d.dir;
  if (am) { S.weeks = 1; S.qpw = 1; } else if (d.pace[0] === 'w') { S.weeks = +d.pace[1]; S.qpw = 1; } else { S.weeks = 1; S.qpw = +d.pace[1]; }
  const [f, t] = am ? amtRange(gOf(d.su, d.ay), d.dir === 'back') : rubSpan(d.k, qpw());
  S.range = { from: String(f), to: String(t), s1: '', s2: '', wb: [] };
  S.wk = 1; S.dir = d.dir; S.revN = d.revN;
  const rv = obRevs(d);
  S.revQ = [...Array(d.revN).keys()].map((i) => (rv[i] !== undefined ? rv[i] : null));
  memAdd(rv);
  S.start = d.start; S.len = d.len; S.tAt = d.tAt;
  S.onboarded = true; S.weekKey = WEEK;
  if (d.tday !== TDAY) { rekeyWeek(WEEK, isoDate(weekStartFor(d.tday))); S.tday = d.tday; save(); location.reload(); return; }
  save(); obClose(); renderStatic(); renderDynamic(); goPage('today');
}
function setupOnboarding() {
  $('#obBox').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    obRead();
    const d = OB.d;
    if (b.dataset.lang) { S.lang = b.dataset.lang; if (d.name) S.names = namesFrom(d.name); save(); renderStatic(); renderDynamic(); obRender(); return; }
    if (b.dataset.dir) {
      d.dir = b.dataset.dir;
      // by verses: the natural first sūrah for each direction, unless another one was chosen
      if (d.ay === 1 && d.su === (d.dir === 'back' ? 1 : 114) && (d.pace === 'v' || d.pace === 'p')) { d.su = d.dir === 'back' ? 114 : 1; d.k = rubOf(gOf(d.su, 1)); }
      obRender(); return;
    }
    if (b.dataset.amt) { d.amt = { ...d.amt, n: Math.min(AMT_MAX[d.pace + d.amt.per], Math.max(1, d.amt.n + +b.dataset.amt)) }; obRender(); return; }
    if (b.dataset.per) { d.amt = { per: b.dataset.per, n: Math.min(AMT_MAX[d.pace + b.dataset.per], d.amt.n) }; obRender(); return; }
    if (b.dataset.rev) { d.revN = Math.min(20, Math.max(1, d.revN + +b.dataset.rev)); obRender(); return; }
    if (b.dataset.len) { d.len = Math.min(600, Math.max(15, d.len + +b.dataset.len)); obRender(); return; }
    if (b.dataset.step) { const [id, st] = b.dataset.step.split(':'); const key = id === 'obStartT' ? 'start' : 'tAt'; d[key] = (((d[key] + +st) % 1440) + 1440) % 1440; obRender(); return; }
    if (b.id === 'obSkip') { S.onboarded = true; save(); obClose(); return; }
    if (b.id === 'obBack') { OB.step = Math.max(0, OB.step - 1); obRender(); return; }
    if (b.id === 'obNext') { if (OB.step < 3) { OB.step++; obRender(); } else obFinish(); }
  });
  $('#obBox').addEventListener('change', (e) => { obRead(); if (['obPace', 'obSu', 'obAy'].includes(e.target.id)) obRender(); });
  $('#obAgain').addEventListener('click', obOpen);
}

// ---- quizzes over a quarter, ḥizb or juzʾ
let QTEXT = null;
const QZ = { type: 'r', which: null, n: 5, qs: [], i: 0, right: 0, answered: false, key: '' };
async function loadQuran() {
  if (QTEXT) return QTEXT;
  const r = await fetch('/data/quran.json');
  if (!r.ok) throw new Error('quran.json ' + r.status);
  QTEXT = await r.json();
  return QTEXT;
}
const qzRange = (type, i) => (type === 'r' ? rubRange(i) : type === 'h' ? [RUB_START[i * 4], RUB_START[i * 4 + 4] - 1] : [RUB_START[i * 8], RUB_START[i * 8 + 8] - 1]);
const qzCount = (type) => (type === 'r' ? 240 : type === 'h' ? 60 : 30);
function qzDefault(type) { const q = quarter(), k = q ? rubOf(q[0]) : 0; return type === 'r' ? k : type === 'h' ? Math.floor(k / 4) : Math.floor(k / 8); }
function qzLabel(type, i) {
  const f = FX(), r = qzRange(type, i);
  if (type === 'r') return rubLabel(i);
  if (type === 'h') return `${f.qzHizb(num(i + 1))}${S.lang === 'ar' ? ': ' : ' — '}${rng(r)}${SEP()}«${RUB_HEAD[i * 4]}»`;
  return `${L().juz(num(i + 1))}${S.lang === 'ar' ? ': ' : ' — '}${rng(r)}`;
}
const words = (g) => QTEXT[g - 1].split(' ');
const clip = (ws, n) => ws.slice(0, n).join(' ') + (ws.length > n ? ' …' : '');
function makeQuiz(r, n) {
  const pool = []; for (let g = r[0]; g <= r[1]; g++) pool.push(g);
  const near = []; for (let g = Math.max(1, r[0] - 30); g <= Math.min(TOTAL, r[1] + 30); g++) near.push(g);
  const ks = quartersIn(r);
  const pick = (cands, avoid, fn, need = 3) => {
    const out = [], seen = new Set(avoid);
    for (const g of shuffle([...cands])) { const s = fn(g); if (s && !seen.has(s)) { seen.add(s); out.push(s); if (out.length === need) break; } }
    return out;
  };
  const gens = {
    complete: (g) => {
      const w = words(g); if (w.length < 6) return null;
      const cut = Math.min(w.length - 2, Math.max(3, Math.ceil(w.length / 2))), m = Math.min(8, w.length - cut);
      const tail = (x) => { const ww = words(x); if (ww.length < 4) return null; const c = Math.min(ww.length - 2, Math.max(2, Math.ceil(ww.length / 2))); return clip(ww.slice(c), m); };
      const ans = clip(w.slice(cut), m);
      let wrong = pick(pool.filter((x) => x !== g), [ans], tail);
      if (wrong.length < 3) wrong = wrong.concat(pick(near.filter((x) => x !== g), [ans, ...wrong], tail, 3 - wrong.length));
      return { kind: 'complete', g, prompt: w.slice(0, cut).join(' ') + ' …', ans, wrong };
    },
    next: (g) => {
      if (g + 1 > r[1]) return null;
      const head = (x) => clip(words(x), 6), ans = head(g + 1);
      let wrong = pick(pool.filter((x) => x !== g + 1 && x !== g), [ans], head);
      if (wrong.length < 3) wrong = wrong.concat(pick(near.filter((x) => x !== g + 1 && x !== g), [ans, ...wrong], head, 3 - wrong.length));
      const w = words(g);
      return { kind: 'next', g, ref: g + 1, prompt: w.length > 20 ? '… ' + w.slice(-14).join(' ') : w.join(' '), ans, wrong };
    },
    prev: (g) => {
      if (g - 1 < r[0]) return null;
      const head = (x) => clip(words(x), 6), ans = head(g - 1);
      let wrong = pick(pool.filter((x) => x !== g - 1 && x !== g), [ans], head);
      if (wrong.length < 3) wrong = wrong.concat(pick(near.filter((x) => x !== g - 1 && x !== g), [ans, ...wrong], head, 3 - wrong.length));
      return { kind: 'prev', g, ref: g - 1, prompt: clip(words(g), 16), ans, wrong };
    },
    where: (g) => {
      if (ks.length < 2) return null;
      const k = rubOf(g), name = (x) => `${rubName(x)}${SEP()}«${RUB_HEAD[x]}»`, ans = name(k);
      return { kind: 'where', g, prompt: clip(words(g), 16), ans, wrong: pick(ks.filter((x) => x !== k), [ans], name) };
    },
  };
  const kinds = ks.length >= 2 ? ['complete', 'next', 'where', 'prev', 'complete', 'next'] : ['complete', 'next', 'prev', 'complete'];
  const qs = [], used = new Set(), order = shuffle([...pool]);
  for (let tries = 0; qs.length < n && tries < order.length * 2; tries++) {
    const g = order[tries % order.length], kind = kinds[qs.length % kinds.length];
    if (used.has(kind + g)) continue;
    const q = gens[kind](g);
    if (!q || q.wrong.length < 1) continue;
    used.add(kind + g);
    q.opts = shuffle([q.ans, ...q.wrong]);
    qs.push(q);
  }
  return qs;
}
function renderQuizSetup() {
  const f = FX();
  $('#qzTitle').textContent = f.qzTitle;
  $('#qzLede').textContent = f.qzLede;
  $('#qzSrc').textContent = f.qzSrc;
  $('#qzType').innerHTML = ['r', 'h', 'j'].map((ty) => `<button type="button" class="segb" data-type="${ty}" aria-pressed="${ty === QZ.type}">${esc(f.qzType[ty])}</button>`).join('');
  if (QZ.which === null) QZ.which = qzDefault(QZ.type);
  const sel = $('#qzWhich');
  if (document.activeElement !== sel) {
    let h = '';
    if (QZ.type === 'r') h = rubOptions(QZ.which, false);
    else for (let i = 0; i < qzCount(QZ.type); i++) h += `<option value="${i}"${i === QZ.which ? ' selected' : ''}>${esc(qzLabel(QZ.type, i))}</option>`;
    sel.innerHTML = h;
  }
  $('#qzNLbl').textContent = f.qzN;
  $('#qzN').innerHTML = [5, 10, 15].map((x) => `<button type="button" class="segb" data-n="${x}" aria-pressed="${x === QZ.n}">${num(x)}</button>`).join('');
  $('#qzStart').textContent = f.qzStart;
  const best = (S.quiz || {})[`${QZ.type}${QZ.which}`];
  $('#qzBest').textContent = best ? f.qzBest(num(best.best), num(best.n)) : '';
}
function qzShow() {
  const f = FX(), q = QZ.qs[QZ.i];
  $('#qzProg').textContent = f.qzProg(num(QZ.i + 1), num(QZ.qs.length));
  $('#qzQuit').textContent = f.qzQuit;
  $('#qzQ').textContent = f.qzQ[q.kind];
  $('#qzAyah').textContent = q.prompt;
  const arOpts = q.kind !== 'where';
  $('#qzOpts').innerHTML = q.opts.map((o, i) => `<button type="button" class="qz-opt${arOpts ? ' ar' : ''}" data-i="${i}"${arOpts ? ' lang="ar" dir="rtl"' : ''}>${esc(o)}</button>`).join('');
  $('#qzFb').textContent = '';
  $('#qzNext').hidden = true;
  QZ.answered = false;
}
function qzAnswer(i) {
  if (QZ.answered) return;
  QZ.answered = true;
  const f = FX(), q = QZ.qs[QZ.i], ok = q.opts[i] === q.ans;
  q.got = q.opts[i];
  if (ok) QZ.right++;
  $('#qzOpts').querySelectorAll('.qz-opt').forEach((b, j) => { b.disabled = true; if (q.opts[j] === q.ans) b.classList.add('ok'); else if (j === i) b.classList.add('no'); });
  $('#qzFb').textContent = `${ok ? f.qzRight : f.qzWrong} ${f.qzRef(rng([q.ref || q.g, q.ref || q.g]))}`;
  $('#qzFb').className = 'qz-fb ' + (ok ? 'ok' : 'no');
  $('#qzNext').textContent = QZ.i === QZ.qs.length - 1 ? f.qzFinish : f.qzNext;
  $('#qzNext').hidden = false;
  $('#qzNext').focus({ preventScroll: true });
}
function qzEnd() {
  const f = FX(), n = QZ.qs.length, p = n ? QZ.right / n : 0;
  const prev = (S.quiz || {})[QZ.key];
  S.quiz = { ...(S.quiz || {}), [QZ.key]: { best: Math.max(QZ.right, prev && prev.n === n ? prev.best : 0), n, last: QZ.right, at: isoDate(new Date()) } };
  save();
  $('#qzRun').hidden = true; $('#qzEnd').hidden = false;
  $('#qzScore').textContent = f.qzScore(num(QZ.right), num(n));
  $('#qzMsg').textContent = f.qzMsg(p);
  // what was missed: the question, the answer given and the right one
  const miss = QZ.qs.filter((q) => q.got !== q.ans), ar = (q, s) => (q.kind === 'where' ? `<span>${esc(s)}</span>` : `<q lang="ar" dir="rtl">${esc(s)}</q>`);
  $('#qzMissed').hidden = !miss.length;
  $('#qzMissed').textContent = f.qzMissed(num(miss.length));
  $('#qzWrong').innerHTML = miss.map((q) => `<li class="rc-place"><div class="rc-kind"><span>${esc(f.qzQ[q.kind])}</span> <span class="rc-where">${esc(rng([q.ref || q.g, q.ref || q.g]))}</span></div>
    <div class="rc-say"><q lang="ar" dir="rtl">${esc(q.prompt)}</q></div>
    <p class="qz-was">${esc(f.qzYours)} ${ar(q, q.got)}</p><p class="qz-is">${esc(f.qzTrue)} ${ar(q, q.ans)}</p></li>`).join('');
  $('#qzAgain').textContent = f.qzAgain; $('#qzBack').textContent = f.qzBack;
}
async function qzStart() {
  const f = FX();
  $('#qzBest').textContent = f.qzLoading;
  try { await loadQuran(); } catch (e) { $('#qzBest').textContent = f.qzLoadErr; return; }
  QZ.key = `${QZ.type}${QZ.which}`;
  QZ.qs = makeQuiz(qzRange(QZ.type, QZ.which), QZ.n); QZ.i = 0; QZ.right = 0;
  if (!QZ.qs.length) { $('#qzBest').textContent = f.qzLoadErr; return; }
  $('#qzSetup').hidden = true; $('#qzEnd').hidden = true; $('#qzRun').hidden = false;
  qzShow();
}
function setupQuiz() {
  $('#qzType').addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (!b) return; QZ.type = b.dataset.type; QZ.which = qzDefault(QZ.type); renderQuizSetup(); });
  $('#qzWhich').addEventListener('change', (e) => { QZ.which = +e.target.value; renderQuizSetup(); });
  $('#qzN').addEventListener('click', (e) => { const b = e.target.closest('[data-n]'); if (!b) return; QZ.n = +b.dataset.n; renderQuizSetup(); });
  $('#qzStart').addEventListener('click', qzStart);
  $('#qzOpts').addEventListener('click', (e) => { const b = e.target.closest('.qz-opt'); if (b) qzAnswer(+b.dataset.i); });
  $('#qzNext').addEventListener('click', () => { if (QZ.i < QZ.qs.length - 1) { QZ.i++; qzShow(); } else qzEnd(); });
  $('#qzQuit').addEventListener('click', () => { $('#qzRun').hidden = true; $('#qzSetup').hidden = false; renderQuizSetup(); });
  $('#qzAgain').addEventListener('click', qzStart);
  $('#qzBack').addEventListener('click', () => { $('#qzEnd').hidden = true; $('#qzSetup').hidden = false; renderQuizSetup(); });
}

function renderV2() {
  renderTabs();
  renderShare();
  $('#stageBar').hidden = !window.QBQ.staging;
  $('#stageBar').textContent = FX().stage;
  $('#obAgain').textContent = FX().obAgain;
  $('#icsBtn').textContent = FX().ics;
  const n = streak();
  $('#streak').hidden = n < 2;
  $('#streak').textContent = FX().streak(num(n));
  renderMap();
  renderRecite();
  $('#rcToday').hidden = !quarter();
  $('#rcToday').textContent = RX().today;
  if (!$('#qzSetup').hidden) renderQuizSetup();
  if (window.QBQ.renderHalaqa) window.QBQ.renderHalaqa();
  if (window.QBQ.renderBuddy) window.QBQ.renderBuddy();
}
function setupV2() {
  Object.assign(window.QBQ, {
    FX, num, week: WEEK,
    fmt: (a, b) => rng([+a, +b]),
    set(obj) { Object.assign(S, obj); save(); renderDynamic(); },
    summary(cheer) {
      const q = quarter(), st = weekStats(), nm = S.names || {};
      return { name: (nm.en || S.name || '').slice(0, 40), nameAr: (nm.ar || '').slice(0, 40), from: q ? q[0] : 0, to: q ? q[1] : 0, wk: wk(), weeks: nWeeks(),
        done: st.done, total: st.total, tasmee: st.tasmee, streak: streak(), mem: (S.mem || []).length, week: WEEK, cheer: cheer || 0, t: Date.now() };
    },
  });
  setupOnboarding();
  setupQuiz();
  $('#qmap').addEventListener('click', (e) => {
    const b = e.target.closest('.qc');
    if (!b) return;
    const k = +b.dataset.k;
    S.mem = memHas(k) ? S.mem.filter((x) => x !== k) : [...(S.mem || []), k].sort((a, c) => a - c);
    save(); renderMap();
  });
  $('#mapDet').addEventListener('toggle', renderMap);
  $('#icsBtn').addEventListener('click', async () => {
    const r = await saveFile('Quarter by Quarter.ics', new Blob([icsFile()], { type: 'text/calendar' }));
    keepStatus(r === 'saved' ? FX().icsSaved : r === 'declined' ? KX().declined : KX().noSave);
  });
}
