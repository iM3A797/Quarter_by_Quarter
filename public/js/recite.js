// Quarter by Quarter · recite from memory: record it, keep it on this device, listen back, send it to a teacher
// The app's scripts are plain scripts loaded in order from index.html; they share one scope,
// so a later file can use what an earlier one defines.
'use strict';

const RC_TXT = {
  en: {
    title: 'Recite from memory', lede: 'Record what you memorized, then listen to yourself beside the ayat.', ledeJ: 'Record what you memorized, then have it checked, now or later: the words, and some of the tajwīd rules.',
    what: 'What will you recite?', other: 'Another quarter…', range: 'Choose the ayat…', from: 'From', to: 'To',
    show: 'Show the ayat while I recite', start: 'Start recording', opens: 'It starts with', priv: 'Recordings stay on this device. Nothing is sent anywhere.',
    opening: 'Starting the microphone…', allow: 'If your browser asks, allow the microphone.', cancel: 'Cancel',
    rec: 'Recording', paused: 'Paused', pause: 'Pause', resume: 'Continue', done: 'Finish', drop: 'Discard', sure: 'Tap again to discard',
    noMic: 'This browser can’t record. Open the app in Safari on iPhone, or Chrome on Android.',
    denied: 'The microphone is blocked. Allow it for this site in your browser’s settings, then try again.',
    silent: 'No sound is coming from the microphone. Check that nothing covers it and no other app is using it.',
    cut: 'Recording paused: another app or a call took the microphone.', short: 'That was too short to keep.', full: 'The recording stopped at its longest length and was saved.',
    noRoom: 'There isn’t enough space on this device to keep the recording.', lost: 'Something interrupted the recording. What was recorded is saved below.',
    list: 'My recordings', none: 'No recordings yet.', open: 'Open', del: 'Delete', delSure: 'Tap again to delete', back: 'All recordings', send: 'Send to my teacher', size: (n) => `${n} MB on this device`,
    sendTxt: (r) => `My recitation: ${r}`, sheikh: (n) => `Listen to ${n}`, loading: 'Loading the ayat…', noText: 'Couldn’t load the ayat. Check the connection and try again.',
    judge: 'Check my recitation', again: 'Check again', judging: (p) => `Checking your recitation… ${p}%`, getting: (p) => `Downloading the checker… ${p}%`, judgeFail: 'Checking didn’t finish. Try again; the recording is safe.',
    fetchQ: (mb) => `Checking needs a one-time download of ${mb} MB. Wi-Fi is best. Everything after that happens on this device, even without internet.`, fetchYes: 'Download and check', later: 'Later',
    trial: 'Experimental', stay: 'Keep the app open until it finishes.', closed: 'The last check didn’t finish because the app was closed. If this keeps happening, this phone may not have enough memory for it: close other apps and try again.',
    op: { q: 'Was this check right?', yes: 'Yes', no: 'It got something wrong', ph: 'What was wrong, or what would you like to see? (optional)', send: 'Send my opinion', what: 'With your account, we receive your answer, the version and language of the app, the kind of device with its system and memory, how long the recording, the download and the check took, how many places were marked, and the kind of any you removed. Not your recording or the ayat.', sign: 'Sign in with Google (at the top) to send your opinion.', thanks: 'Thank you, your opinion reached us.', err: 'It wasn’t sent. Check the connection and try again.' },
    small: 'There isn’t enough free space on this device for the checker. Free some space, or delete old recordings, and try again.', by: 'It listens with the Quran Muaalem model', lic: 'license',
    resQasr: 'You read the separated madd short (two counts) throughout. That is a known way of Ḥafṣ, by the way of aṭ-Ṭayyibah; by the way of ash-Shāṭibiyyah it is four or five counts.',
    nofit: 'What we heard doesn’t match these ayat. Check that you chose the right passage, and that the recording is clear.',
    res: 'What we heard', resRead: (a, b) => `${a} of ${b} words read`, resNone: 'No words to review. May Allah keep it firm in your heart.', resWords: (n) => `Words to review: ${n}`, resRules: (n) => `Tajwīd places to review: ${n}`, resVowels: (n) => `Vowels to review: ${n}`, vowels: ['fatḥah', 'ḍammah', 'kasrah'], vowel: (a, b) => `We heard a ${a} here instead of the ${b}. Listen to yourself and make sure.`, resLeft: (n, raw) => `Not reached: ${n} ${raw === 1 ? 'word' : 'words'}`,
    st: { missing: 'We didn’t hear this word.', wrong: 'We heard something else here.', skipped: 'This ayah wasn’t read.', unclear: 'We couldn’t hear this word clearly.', unread: 'The recording stops before this word.' },
    note: { madd: (n, raw) => `The madd sounded short: about ${n} ${raw === 1 ? 'count' : 'counts'}.`, hold: 'The nasal sound was short or missing.', ikhfa: 'The nūn was said clearly instead of hidden.', echo: 'We didn’t hear the echo.' },
    mine: 'Hear yourself here', mineS: 'You', sheikhS: 'The sheikh', places: (n) => `Places to review (${n})`, more: (n) => `Show ${n} more`,
    kind: { missing: (n) => (n > 1 ? 'Words left out' : 'Word left out'), wrong: (n) => (n > 1 ? 'Words changed' : 'Word changed'), skipped: () => 'Ayah not read', vowel: () => 'Vowel' },
    say: { colon: ': ', missing: (w) => `We didn’t hear ${w}`, wrong: (a, w) => `It sounded like ${a} instead of ${w}`, other: (w) => `Something else was said in place of ${w}`, skipped: (w) => `We didn’t hear this ayah: ${w}`, unclear: (w) => w, vowel: (a, b) => `a ${a} was heard instead of the ${b}`, dim: 'Not heard clearly, so not counted:' }, notWrong: 'This was right', tapMark: 'Tap a marked word to see what we heard.',
    scope: 'We check the words, a vowel that clearly changed, and in tajwīd: the madd before a hamzah, ghunnah, ikhfāʾ, iqlāb and qalqalah. We don’t judge the exits of the letters, shaddah, sukūn or anything else: that is for your teacher.',
    ai: 'This check is made by artificial intelligence, which can make mistakes. It is only an aid and must not be relied upon. It does not replace a proficient, authorized teacher, because the Qur’an is only received by word of mouth.',
    qasr: 'I read the separated madd short (two counts)', checked: 'Checked', toReview: (n) => `${n} to review`,
    withText: 'read with the text shown', rules: 'Show tajwīd rules', tapWord: 'Tap a coloured word to see its rule.', key: { madd: 'Madd', nasal: 'Ghunnah and ikhfāʾ', qalq: 'Qalqalah', merge: 'Idghām without ghunnah' }, today: 'Record today’s portion',
  },
  ar: {
    title: 'سمّع من حفظك', lede: 'سجّل ما حفظته، ثم استمع لنفسك والآيات أمامك.', ledeJ: 'سجّل ما حفظته، ثم قيّم تلاوتك: الكلمات وأحكام من التجويد، الآن أو لاحقًا.',
    what: 'ماذا ستسمّع؟', other: 'ربع آخر…', range: 'اختيار الآيات…', from: 'من', to: 'إلى',
    show: 'أظهر الآيات أثناء التلاوة', start: 'ابدأ التسجيل', opens: 'تبدأ بـ', priv: 'التسجيلات تبقى على هذا الجهاز، ولا يُرسل شيء إلى أي مكان.',
    opening: 'جارٍ تشغيل الميكروفون…', allow: 'إن سألك المتصفح، فاسمح باستخدام الميكروفون.', cancel: 'إلغاء',
    rec: 'جارٍ التسجيل', paused: 'متوقف مؤقتًا', pause: 'إيقاف مؤقت', resume: 'متابعة', done: 'إنهاء', drop: 'حذف', sure: 'اضغط مرة أخرى للحذف',
    noMic: 'هذا المتصفح لا يدعم التسجيل. افتح التطبيق في Safari على الآيفون، أو Chrome على الأندرويد.',
    denied: 'الميكروفون غير مسموح به. اسمح به لهذا الموقع من إعدادات المتصفح، ثم حاول مرة أخرى.',
    silent: 'لا يصل صوت من الميكروفون. تأكد أن شيئًا لا يغطيه وأن تطبيقًا آخر لا يستخدمه.',
    cut: 'توقف التسجيل مؤقتًا: أخذت مكالمة أو تطبيق آخر الميكروفون.', short: 'التسجيل قصير جدًا فلم يُحفظ.', full: 'وصل التسجيل إلى أقصى مدة فتوقف وتم حفظه.',
    noRoom: 'لا توجد مساحة كافية على هذا الجهاز لحفظ التسجيل.', lost: 'انقطع التسجيل. ما سُجّل منه محفوظ بالأسفل.',
    list: 'تسجيلاتي', none: 'لا توجد تسجيلات بعد.', open: 'فتح', del: 'حذف', delSure: 'اضغط مرة أخرى للحذف', back: 'كل التسجيلات', send: 'إرسال لمحفّظي', size: (n) => `${n} ميجابايت على هذا الجهاز`,
    sendTxt: (r) => `تسميعي: ${r}`, sheikh: (n) => `استمع إلى ${n}`, loading: 'جارٍ تحميل الآيات…', noText: 'تعذّر تحميل الآيات. تأكد من الاتصال وحاول مرة أخرى.',
    judge: 'قيّم تلاوتي', again: 'أعد التقييم', judging: (p) => `جارٍ تقييم تلاوتك… ${p}٪`, getting: (p) => `جارٍ تنزيل المقيّم… ${p}٪`, judgeFail: 'لم يكتمل التقييم. حاول مرة أخرى؛ والتسجيل محفوظ.',
    fetchQ: (mb) => `يحتاج التقييم إلى تنزيل ${mb} ميجابايت مرة واحدة، والأفضل عبر Wi-Fi. بعدها يتم كل شيء على هذا الجهاز، حتى بدون إنترنت.`, fetchYes: 'نزّل وقيّم', later: 'لاحقًا',
    trial: 'تجريبي', stay: 'أبقِ التطبيق مفتوحًا حتى ينتهي.', closed: 'لم يكتمل التقييم السابق لأن التطبيق أُغلق. إن تكرر ذلك، فقد لا تكفي ذاكرة هذا الهاتف له: أغلق التطبيقات الأخرى وحاول مرة أخرى.',
    op: { q: 'هل كان هذا التقييم صحيحًا؟', yes: 'نعم', no: 'أخطأ في شيء', ph: 'ما الذي أخطأ فيه، أو ما الذي تتمنى أن تراه؟ (اختياري)', send: 'أرسل رأيي', what: 'يصلنا مع حسابك: جوابك، ورقم إصدار التطبيق ولغته، ونوع الجهاز ونظامه وذاكرته، ومدة التسجيل والتنزيل والتقييم، وعدد المواضع المعلَّمة، ونوع ما أزلته منها. ولا يصلنا تسجيلك ولا الآيات.', sign: 'سجّل الدخول بحساب Google (بالأعلى) لإرسال رأيك.', thanks: 'شكرًا، وصلنا رأيك.', err: 'لم يُرسل. تأكد من الاتصال وحاول مرة أخرى.' },
    small: 'لا توجد مساحة كافية على هذا الجهاز لتنزيل المقيّم. وفّر مساحة أو احذف تسجيلات قديمة، ثم حاول مرة أخرى.', by: 'يستمع بنموذج «المعلم القرآني»', lic: 'الرخصة',
    resQasr: 'قرأت المد المنفصل بالقصر (حركتين) في كل المواضع، وهو وجه معروف لحفص من طريق الطيبة. أما من طريق الشاطبية فيُمد أربع حركات أو خمسًا.',
    nofit: 'ما سمعناه لا يشبه هذه الآيات. تأكد أنك اخترت الموضع الصحيح، وأن التسجيل واضح.',
    res: 'ما سمعناه', resRead: (a, b) => `قرأت ${a} من ${b} كلمة`, resNone: 'لا توجد كلمات تحتاج مراجعة. ثبّته الله في قلبك.', resWords: (n) => `كلمات تحتاج مراجعة: ${n}`, resRules: (n) => `مواضع تجويد تحتاج مراجعة: ${n}`, resVowels: (n) => `حركات تحتاج مراجعة: ${n}`, vowels: ['فتحة', 'ضمة', 'كسرة'], vowel: (a, b) => `سمعنا هنا ${a} بدل ال${b}. استمع لنفسك وتأكد.`, resLeft: (n, raw) => `لم تصل إليها: ${raw === 1 ? 'كلمة واحدة' : raw === 2 ? 'كلمتان' : raw <= 10 ? `${n} كلمات` : `${n} كلمة`}`,
    st: { missing: 'لم نسمع هذه الكلمة.', wrong: 'سمعنا هنا شيئًا آخر.', skipped: 'لم تُقرأ هذه الآية.', unclear: 'لم نسمع هذه الكلمة بوضوح.', unread: 'انتهى التسجيل قبل هذه الكلمة.' },
    note: { madd: (n, raw) => `سمعنا المد قصيرًا: ${raw < 2 ? 'نحو حركة واحدة' : raw === 2 ? 'نحو حركتين' : `نحو ${n} حركات`}.`, hold: 'كانت الغنة قصيرة أو غير موجودة.', ikhfa: 'نُطقت النون واضحة بدل إخفائها.', echo: 'لم نسمع نبرة القلقلة.' },
    mine: 'اسمع تلاوتك هنا', mineS: 'تلاوتك', sheikhS: 'الشيخ', places: (n) => `مواضع المراجعة (${n})`, more: (n) => `عرض ${n} أخرى`,
    kind: { missing: (n) => (n > 1 ? 'كلمات ناقصة' : 'كلمة ناقصة'), wrong: (n) => (n > 1 ? 'كلمات تغيّرت' : 'كلمة تغيّرت'), skipped: () => 'آية لم تُقرأ', vowel: () => 'حركة' },
    say: { colon: ': ', missing: (w) => `لم نسمع ${w}`, wrong: (a, w) => `قرأت ما يشبه ${a} بدل ${w}`, other: (w) => `سمعنا شيئًا آخر بدل ${w}`, skipped: (w) => `لم نسمع هذه الآية: ${w}`, unclear: (w) => w, vowel: (a, b) => `سمعنا ${a} بدل ال${b}`, dim: 'لم نسمعها بوضوح، فلم نحسبها:' }, notWrong: 'هذه صحيحة', tapMark: 'اضغط على كلمة معلَّمة لترى ما سمعناه.',
    scope: 'نراجع الكلمات، والحركة إذا تغيّرت بوضوح، ومن التجويد: المد الذي بعده همزة، والغنة، والإخفاء، والإقلاب، والقلقلة. ولا نحكم على مخارج الحروف ولا الشدة والسكون ولا غير ذلك؛ فهذا لمحفّظك.',
    ai: 'هذا التقييم من نموذج ذكاء اصطناعي قد يخطئ؛ فهو للإعانة فقط ولا يُعتمد عليه، وليس بديلًا عن معلّمٍ مُتقِنٍ مُجاز؛ لأن القرآن لا يُؤخذ إلا بالمشافهة.',
    qasr: 'أقرأ المد المنفصل بالقصر (حركتين)', checked: 'تم تقييمها', toReview: (n) => `${n} للمراجعة`,
    withText: 'والآيات ظاهرة', rules: 'أظهر أحكام التجويد', tapWord: 'اضغط على كلمة ملوّنة لترى حكمها.', key: { madd: 'المدود', nasal: 'الغنة والإخفاء', qalq: 'القلقلة', merge: 'الإدغام بغير غنة' }, today: 'سجّل ورد اليوم',
  },
};
const RX = () => txt('RC', RC_TXT);
const RC = { op: null, lex: null, more: false, busy: null, ask: false, snd: null, what: '', rub: null, range: null, rec: null, takes: null, open: null, url: '', msg: '', arm: '', tj: null, word: null };
const RC_RATE = 16000, RC_MAX = 45 * 60;          // samples a second; the longest recording, in seconds

// ---- the recordings, in this browser's own database: a row for each recording and its sound in five-second pieces,
// written while recording so that a call or a closed tab loses a few seconds at most
let rcDbP = null;
const rcDb = () => (rcDbP ||= new Promise((ok, no) => {
  const q = indexedDB.open('qbq-rec', 1);
  q.onupgradeneeded = () => { q.result.createObjectStore('takes', { keyPath: 'id' }); q.result.createObjectStore('pcm'); };
  q.onsuccess = () => ok(q.result); q.onerror = () => { rcDbP = null; no(q.error); };
}));
async function rcTx(stores, mode, fn) {
  const db = await rcDb();
  return new Promise((ok, no) => { const t = db.transaction(stores, mode); let out; t.oncomplete = () => ok(out && 'result' in out ? out.result : out); t.onerror = t.onabort = () => no(t.error); out = fn(t); });
}
const rcAll = () => rcTx(['takes'], 'readonly', (t) => t.objectStore('takes').getAll());
const rcPut = (take) => rcTx(['takes'], 'readwrite', (t) => { t.objectStore('takes').put(take); });
const rcPiece = (id, n, pcm) => rcTx(['pcm'], 'readwrite', (t) => { t.objectStore('pcm').put(pcm.buffer, [id, n]); });
const rcPieces = (id) => rcTx(['pcm'], 'readonly', (t) => t.objectStore('pcm').getAll(IDBKeyRange.bound([id, 0], [id, Infinity]))).then((a) => a.map((b) => new Int16Array(b)));
const rcDelete = (id) => rcTx(['takes', 'pcm'], 'readwrite', (t) => { t.objectStore('takes').delete(id); t.objectStore('pcm').delete(IDBKeyRange.bound([id, 0], [id, Infinity])); });
async function rcLoad() {
  try { RC.takes = (await rcAll()).sort((a, b) => b.at - a.at); } catch (e) { RC.takes = []; return; }
  // a recording that never finished (the app was closed) is kept with what it has
  for (const t of RC.takes.filter((x) => x.live && (!RC.rec || RC.rec.take.id !== x.id))) {
    const n = (await rcPieces(t.id)).reduce((s, p) => s + p.length, 0);
    if (n < RC_RATE * 2) { await rcDelete(t.id); RC.takes = RC.takes.filter((x) => x !== t); continue; }
    delete t.live; t.secs = n / RC_RATE; await rcPut(t); RC.msg = 'lost';
  }
  for (const t of RC.takes.filter((x) => x.trying && !(RC.busy && RC.busy.id === x.id))) { delete t.trying; await rcPut(t); RC.msg = 'closed'; }
}
function rcWav(pieces) {
  const n = pieces.reduce((s, p) => s + p.length, 0) * 2, h = new DataView(new ArrayBuffer(44)), str = (o, s) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); h.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, RC_RATE, true); h.setUint32(28, RC_RATE * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); str(36, 'data'); h.setUint32(40, n, true);
  return new Blob([h, ...pieces], { type: 'audio/wav' });
}
const rcTime = (s) => { s = Math.floor(s); return `${num(Math.floor(s / 60))}:${num2(s % 60)}`; };

// ---- what to recite
function rcChoices() { const f = RX(); return [...plChoices(), ['other', f.other, null], ['range', f.range, null]]; }
function rcRange() {
  if (RC.what === 'other') return rubRange(RC.rub);
  if (RC.what === 'range') return RC.range;
  const c = plChoices().find((x) => x[0] === RC.what);
  return c ? c[2] : null;
}
function rcPick(v) {
  const q = rcRange() || quarter() || rubRange(0);
  RC.what = v;
  if (v === 'other') RC.rub = rubOf(q[0]);
  if (v === 'range') RC.range = [...q];
}

// ---- recording
async function rcStart() {
  const f = RX(), r = rcRange();
  if (!r || RC.rec) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { RC.msg = 'noMic'; rcRender(); return; }
  plStop(); plShow();
  const take = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: Date.now(), from: r[0], to: r[1], secs: 0, live: true, text: !!S.rcShow };
  const R = RC.rec = { take, ctx: null, stream: null, node: null, buf: [], held: 0, n: 0, samples: 0, level: 0, quiet: 0, state: 'wait', writes: Promise.resolve(), lock: null };
  RC.msg = '';
  try {
    R.ctx = new Ctx();                            // made and started inside the tap: iPhones insist on it
    R.ctx.resume();
    rcRender();
    R.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (R.state === 'end') { rcRelease(R); return; }  // cancelled while the browser was asking
    R.node = await rcNode(R);
    await rcPut(take);
    if (R.state === 'end') { rcRelease(R); await rcDelete(take.id); return; }
  } catch (e) {
    rcRelease(R);
    if (R.state === 'end') return;
    RC.rec = null;
    RC.msg = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'denied' : e && e.name === 'QuotaExceededError' ? 'noRoom' : 'noMic';
    rcRender(); return;
  }
  const src = R.ctx.createMediaStreamSource(R.stream), mute = R.ctx.createGain();
  mute.gain.value = 0;
  src.connect(R.node); R.node.connect(mute); mute.connect(R.ctx.destination);
  const cut = () => { if (R.state === 'on') { RC.msg = 'cut'; rcPause(true); } };
  R.ctx.onstatechange = () => { if (R.ctx.state !== 'running' && R.ctx.state !== 'closed') cut(); };
  R.stream.getAudioTracks().forEach((t) => { t.onended = () => { if (RC.rec === R) { RC.msg = 'lost'; rcFinish(); } }; });
  R.state = 'on';
  rcLock(R);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  rcRender();
}
// The sound is collected on the audio thread. Where that thread doesn't start within a few seconds, the page does it.
async function rcNode(R) {
  const w = R.ctx.audioWorklet;
  if (w && window.AudioWorkletNode) {
    try {
      const load = w.addModule('/js/rec-core.js').then(() => w.addModule('/js/rec-worklet.js'));
      await Promise.race([load, new Promise((_, no) => setTimeout(() => no(new Error('worklet')), 4000))]);
      const n = new AudioWorkletNode(R.ctx, 'rec-worklet', { numberOfInputs: 1, numberOfOutputs: 1 });
      n.port.onmessage = (e) => rcSound(R, e.data);
      R.tell = (what) => n.port.postMessage(what);
      return n;
    } catch (e) { /* below */ }
  }
  if (!window.RecCore) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/js/rec-core.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const core = new window.RecCore(R.ctx.sampleRate, (m) => rcSound(R, m)), n = R.ctx.createScriptProcessor(4096, 1, 1);
  n.onaudioprocess = (e) => core.push([e.inputBuffer.getChannelData(0)]);
  R.tell = (what) => core.tell(what);
  return n;
}
function rcSound(R, m) {
  if (m.end) { if (R.ended) R.ended(); return; }
  if (RC.rec !== R) return;
  R.buf.push(m.pcm); R.held += m.pcm.length; R.samples += m.pcm.length; R.level = m.rms;
  R.quiet = m.peak < 0.0005 ? R.quiet + 1 : 0;
  if (R.held >= RC_RATE * 5) rcWrite(R);
  if (R.quiet === 6) { RC.msg = 'silent'; rcTick(); } else if (!R.quiet && RC.msg === 'silent') { RC.msg = ''; rcTick(); }
  rcTick();
  if (R.samples >= RC_MAX * RC_RATE) { RC.msg = 'full'; rcFinish(); }
}
function rcWrite(R) {
  if (!R.held) return;
  const all = new Int16Array(R.held); let k = 0;
  for (const p of R.buf) { all.set(p, k); k += p.length; }
  R.buf = []; R.held = 0;
  const n = R.n++;
  R.writes = R.writes.then(() => rcPiece(R.take.id, n, all)).catch(() => { if (RC.rec === R && R.state !== 'end') { RC.msg = 'noRoom'; rcFinish(); } });
}
async function rcLock(R) { try { R.lock = await navigator.wakeLock.request('screen'); } catch (e) { /* the screen may sleep on this browser */ } }
function rcPause(on) {
  const R = RC.rec;
  if (!R || (R.state !== 'on' && R.state !== 'pause')) return;
  R.state = on ? 'pause' : 'on';
  R.tell(on ? 'pause' : 'resume');
  if (!on) { RC.msg = ''; R.quiet = 0; R.ctx.resume(); rcLock(R); }
  rcRender();
}
function rcRelease(R) {
  if (R.stream) R.stream.getTracks().forEach((t) => { t.onended = null; t.stop(); });
  if (R.ctx) { R.ctx.onstatechange = null; R.ctx.close().catch(() => {}); }
  if (R.lock) R.lock.release().catch(() => {});
}
async function rcFinish(drop) {
  const R = RC.rec;
  if (!R || R.state === 'end') return;
  if (R.state === 'wait') { R.state = 'end'; RC.rec = null; rcRender(); return; }
  R.state = 'end';
  await new Promise((ok) => { R.ended = ok; R.tell('stop'); setTimeout(ok, 1200); });
  rcWrite(R);
  rcRelease(R);
  await R.writes;
  const t = R.take;
  t.secs = R.samples / RC_RATE; delete t.live;
  RC.rec = null;
  if (drop || t.secs < 2) { if (!drop) RC.msg = 'short'; await rcDelete(t.id).catch(() => {}); } else { await rcPut(t).catch(() => { RC.msg = 'noRoom'; }); }
  await rcLoad();
  if (!drop && RC.takes.some((x) => x.id === t.id)) await rcOpen(t.id); else rcRender();
}

// ---- one recording: listen back beside the ayat
async function rcOpen(id) {
  if (RC.url) { URL.revokeObjectURL(RC.url); RC.url = ''; }
  RC.open = id; RC.word = null; RC.arm = ''; RC.ask = false; RC.more = false;
  if (id) { try { RC.url = URL.createObjectURL(rcWav(await rcPieces(id))); } catch (e) { /* shown without a player */ } }
  rcRender();
}
async function loadTajweed() {
  if (RC.tj) return RC.tj;
  const r = await fetch('/data/tajweed.json');
  if (!r.ok) throw new Error('tajweed.json ' + r.status);
  return (RC.tj = await r.json());
}
// ---- judging. window.QBQ.hear(pieces, onProgress) → [{ c, t }], the sounds that were heard and when (seconds);
// window.QBQ.hearReady() → { ready, mb }: whether its files are already on this device, and their size.
async function loadSounds() {
  if (RC.snd) return RC.snd;
  const r = await fetch('/data/sounds.json');
  if (!r.ok) throw new Error('sounds.json ' + r.status);
  return (RC.snd = await r.json());
}
async function rcJudge(t, agreed) {
  if (RC.busy || !window.QBQ.hear) return;
  const st = window.QBQ.hearReady ? await window.QBQ.hearReady() : { ready: true, mb: 0 };
  if (!st.ready && !agreed) { RC.ask = st.mb; rcRender(); return; }
  if (!st.ready) {
    let free = Infinity; try { const e = await navigator.storage.estimate(); if (e.quota) free = e.quota - (e.usage || 0); } catch (e) { /* unknown: try */ }
    if (free < st.mb * 1.2e6) { RC.ask = false; RC.msg = 'small'; rcRender(); return; }
  }
  RC.ask = false; RC.msg = ''; RC.word = null; RC.busy = { id: t.id, p: 0, what: 'judging' };
  rcRender();
  const t0 = Date.now(); let got = t0, lock = null; // got: when the download ended, if there was one try { lock = await navigator.wakeLock.request('screen'); } catch (e) { /* the screen may sleep on this browser */ }
  // if a phone closes the app in the middle (too little memory), the next opening can say so
  t.trying = t0; await rcPut(t).catch(() => {});
  try {
    const [snd, pieces] = await Promise.all([loadSounds(), rcPieces(t.id), loadTajweed(), loadQuran()]);
    const heard = await window.QBQ.hear(pieces, (what, p) => { if (what === 'getting') got = Date.now(); RC.busy.what = what; RC.busy.p = Math.round(p * 100); const e = $('#rcBusy'); if (e) e.textContent = RX()[what](num(RC.busy.p)); });
    const ayat = []; for (let g = t.from; g <= t.to; g++) ayat.push({ g, text: snd.ayat[g - 1] });
    const r = JUDGE.judge(heard, ayat, { munfasil: S.rcQasr ? 2 : 4, known: (x) => rcLex().has(rcAs(x)) });
    const said = r.said.map((x) => ({ g: x.g, i: x.i, w: rcSaid(x.heard, [t.from, t.to], snd.ayat[x.g - 1].split(' ')[x.i]) })).filter((x) => x.w);
    delete t.trying;
    t.result = { v: 2, took: Math.round((Date.now() - got) / 1000), got: Math.round((got - t0) / 1000), said, at: Date.now(), fits: r.fits, qasr: r.qasr, off: [], notes: r.notes.map((n) => ({ ...n, t: +(n.t || 0).toFixed(2) })), words: r.words.filter((w) => w.state !== 'ok').map((w) => [w.g, w.i, w.state]),
      times: r.words.filter((w) => w.t0 !== undefined).map((w) => [w.g, w.i, +w.t0.toFixed(2)]), total: r.words.length };
    await rcPut(t);
  } catch (e) { RC.msg = 'judgeFail'; delete t.trying; await rcPut(t).catch(() => {}); }
  if (lock) lock.release().catch(() => {});
  RC.busy = null;
  if (window.QBQ.hearDone) window.QBQ.hearDone();
  rcRender();
  const box = RC.open === t.id && $('#rcRes');
  if (box) box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
// What was said in place of a word, as a word of the Qur'an when it sounds like one, else spelled as it sounded.
const rcAs = (s) => s.replace(/[a-zڇ ]/g, '').replace(/ں/g, 'ن').replace(/۾/g, 'م').replace(/(.)\1+/g, '$1');
function rcSpell(h) {
  const g = []; for (const c of h.replace(/ڇ/g, '').replace(/ں/g, 'ن').replace(/۾/g, 'م')) { const l = g[g.length - 1]; if (l && l.c === c) l.n++; else g.push({ c, n: 1 }); }
  const V = 'َُِ', M = { 'ا': 'ا', 'ۥ': 'و', 'ۦ': 'ي' }; let out = '';
  g.forEach(({ c, n }, i) => {
    const next = g[i + 1] && g[i + 1].c, prev = g[i - 1] && g[i - 1].c;
    if (V.includes(c) || M[c]) { out += M[c] || c; return; }
    const still = next && !V.includes(next) && !M[next];
    out += (c === 'ء' ? (next === 'ِ' ? (prev ? 'ئ' : 'إ') : prev === 'ِ' ? 'ئ' : prev === 'ُ' ? 'ؤ' : next ? 'أ' : 'ء') : c) + (n > 1 ? 'ّ' : still ? 'ْ' : '');
  });
  return out;
}
// every different-sounding word of the Qur'an → where it is first
function rcLex() {
  if (RC.lex) return RC.lex;
  RC.lex = new Map();
  RC.snd.ayat.forEach((a, n) => a.split(' ').forEach((w, i) => { const k = rcAs(w); if (!RC.lex.has(k)) RC.lex.set(k, [n + 1, i]); }));
  return RC.lex;
}
function rcFar(a, b, most) {                       // how many sounds apart; stops counting past `most`
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const n = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) { n[j] = Math.min(p[j] + 1, n[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (n[j] < low) low = n[j]; }
    if (low > most) return most + 1;
    p = n;
  }
  return p[b.length];
}
function rcSaid(h, r, own) {                     // own: the right word; it is never what was said instead
  // a sound or two of the words on either side often comes along
  const k = rcAs(h); if (k.length < 3) return '';
  const lex = rcLex(), near = new Map(); for (let g = r[0]; g <= r[1]; g++) RC.snd.ayat[g - 1].split(' ').forEach((w, i) => { const x = rcAs(w); if (!near.has(x)) near.set(x, [g, i]); });
  const right = own ? rcAs(own) : '', show = ([g, i]) => words(g)[i].replace(/[\u06d6-\u06dc\u06e9]/g, '');
  if (near.has(k)) return show(near.get(k));
  if (lex.has(k)) return show(lex.get(k));
  const most = Math.min(3, Math.max(1, Math.floor(k.length * 0.3)));
  for (const L of [near, lex]) {
    let best = null, d = most + 1;
    for (const [x, at] of L) { if (x === right || x.length < 4 || Math.abs(x.length - k.length) > most) continue; const f = rcFar(k, x, most); if (f < d) { d = f; best = at; } }
    if (best) return show(best);
  }
  return rcSpell(h.replace(/^[ڇَُِاۥۦ]+/, '').replace(/^(.)\1*(?=[^َُِ])/, ''));
}
// the places to review, in the order they were read: { k, keys: its words, kind, note }
function rcPlaces(t) {
  const res = t.result, m = rcMarks(t), out = []; if (!res || !res.fits) return out;
  let last = null;
  for (const [g, i, s] of res.words) {
    const k = rcWordKey(g, i); if (!m.has(k) || s === 'unread') { last = null; continue; }
    // a skipped ayah is one place; so are words in a row that were left out or changed together
    if (last && last.kind === s && last.g === g && (s === 'skipped' || last.i + 1 === i) && s !== 'unclear') { last.keys.push(k); last.i = i; continue; }
    out.push(last = { g, i, at: i, keys: [k], kind: s });
  }
  for (const n of res.notes) if ((m.get(rcWordKey(n.g, n.i)) || { n: [] }).n.includes(n)) out.push({ g: n.g, i: n.i, at: n.i, keys: [rcWordKey(n.g, n.i)], kind: n.code === 'v' ? 'vowel' : 'rule', note: n });
  return out.sort((a, b) => a.g - b.g || a.at - b.at);
}
// one place in plain words
function rcSay(t, p, f) {
  const ws = p.keys.map((k) => { const [g, i] = k.split(':').map(Number); return words(g)[i]; }), q = (s) => `<q lang="ar" dir="rtl">${esc(s)}</q>`, w = q(p.kind === 'skipped' ? clip(ws, 4) : clip(ws, 7)), x = TJ_TXT[S.lang === 'ar' ? 'ar' : 'en'];
  if (p.kind === 'skipped') return f.say.skipped(w);
  if (p.kind === 'missing') return f.say.missing(w);
  if (p.kind === 'unclear') return f.say.unclear(w);
  if (p.kind === 'vowel') return `${w}${esc(f.say.colon)}${esc(f.say.vowel(f.vowels[p.note.got], f.vowels[p.note.want]))}`;
  if (p.kind === 'rule') return `${w}${esc(f.say.colon)}${esc(rcNoteText(f, p.note))} ${esc(x[p.note.code][1])}`;
  const s = (t.result.said || []).filter((z) => p.keys.includes(rcWordKey(z.g, z.i))).map((z) => z.w).join(' ');
  return s ? f.say.wrong(q(s), w) : f.say.other(w);
}
// what is marked on one word: its state, and the rules missed in it
const rcWordKey = (g, i) => `${g}:${i}`;
function rcMarks(t) {
  const m = new Map(), res = t.result, off = new Set(res.off);
  for (const [g, i, s] of res.words) if (!off.has(rcWordKey(g, i))) m.set(rcWordKey(g, i), { s, n: [] });
  for (const n of res.notes) { const k = rcWordKey(n.g, n.i); if (off.has(k) || off.has(`${k}:${n.code}`)) continue; if (!m.has(k)) m.set(k, { s: 'ok', n: [] }); m.get(k).n.push(n); }
  return m;
}
const RC_WORD = ['missing', 'wrong', 'skipped'];
function rcCount(t) {
  const m = [...rcMarks(t).values()];
  return { words: m.filter((x) => RC_WORD.includes(x.s)).length, rules: m.reduce((n, x) => n + x.n.filter((z) => z.code !== 'v').length, 0), vowels: m.reduce((n, x) => n + x.n.filter((z) => z.code === 'v').length, 0), left: m.filter((x) => x.s === 'unread').length, unclear: m.filter((x) => x.s === 'unclear').length };
}
const rcTotal = (t) => rcPlaces(t).filter((p) => p.kind !== 'unclear').length;
const rcNoteText = (f, n) => ('bcd'.includes(n.code) ? f.note.madd(num(Math.max(1, n.held)), Math.max(1, n.held)) : n.code === 'k' ? f.note.ikhfa : 'qr'.includes(n.code) ? f.note.echo : f.note.hold);
function rcResult(t, f) {
  const res = t.result;
  if (!res.fits) return `<div class="rc-info" id="rcRes"><p>${esc(f.nofit)}</p></div>`;
  if (!QTEXT) { rcNeedText(); return ''; }
  const c = rcCount(t), read = res.total - c.words - c.left - c.unclear, all = rcPlaces(t), places = all.filter((p) => p.kind !== 'unclear'), dim = all.filter((p) => p.kind === 'unclear');
  const line = (s, cls) => `<li${cls ? ` class="${cls}"` : ''}>${esc(s)}</li>`, few = RC.more ? places : places.slice(0, 12), x = TJ_TXT[S.lang === 'ar' ? 'ar' : 'en'];
  const row = (p) => {
    const [g, i] = p.keys[0].split(':').map(Number), at = res.times.filter((z) => z[0] < g || (z[0] === g && z[1] <= i)).at(-1);
    return `<li class="rc-place k-${p.kind}"><div class="rc-kind"><span>${esc(p.kind === 'rule' ? x[p.note.code][0] : f.kind[p.kind](p.keys.length))}</span> <span class="rc-where">${esc(rng([g, g]))}</span></div>
      <button type="button" class="rc-say" data-rc="show" data-k="${p.keys[0]}">${rcSay(t, p, f)}</button>
      <div class="rc-acts">${at && RC.url ? `<button type="button" data-rc="mine" data-t="${at[2]}">▶ ${esc(f.mineS)}</button>` : ''}<button type="button" data-rc="sheikh" data-g="${g}">▶ ${esc(f.sheikhS)}</button><button type="button" data-rc="right" data-keys="${p.note ? `${p.keys[0]}:${p.note.code}` : p.keys.join()}">${esc(f.notWrong)}</button></div></li>`;
  };
  return `<div class="rc-info" id="rcRes"><h3>${esc(f.res)}</h3><ul class="rc-sum">${line(f.resRead(num(Math.max(0, read)), num(res.total)))}
    ${places.length ? '' : line(f.resNone, 'good')}${c.left ? line(f.resLeft(num(c.left), c.left)) : ''}${res.qasr ? line(f.resQasr) : ''}</ul>
    ${places.length ? `<h3 class="rc-h">${esc(f.places(num(places.length)))}</h3><ol class="rc-places">${few.map(row).join('')}</ol>` : ''}
    ${places.length > few.length ? `<button type="button" class="toggle" data-rc="more">${esc(f.more(num(places.length - few.length)))}</button>` : ''}
    ${dim.length ? `<p class="hint">${f.say.dim} ${dim.map((p) => `<button type="button" class="linkbtn rc-dim" data-rc="show" data-k="${p.keys[0]}" lang="ar" dir="rtl">${esc(words(p.g)[p.at])}</button>`).join(' ')}</p>` : ''}</div>`;
}
// was the check right? A short opinion, sent only when the user presses send
// What kind of device. The old text that browsers send hides it: since iOS 26 every iPhone says 18 there (Safari's own number is the
// real one), and Chrome calls every Android phone "Android 10". So the truthful sources are asked first.
async function rcDevice(nav = navigator) {
  const u = nav.userAgent, n = (re) => +(u.match(re) || [])[1] || 0;
  const b = [['EdgiOS|EdgA|Edg', 'Edge'], ['OPR', 'Opera'], ['SamsungBrowser', 'Samsung Internet'], ['FxiOS|Firefox', 'Firefox'], ['CriOS|Chrome', 'Chrome'], ['Version', 'Safari']].map(([k, name]) => [name, n(new RegExp(`(?:${k})/(\\d+)`))]).find((x) => x[1]);
  const pad = /iPad/.test(u) || (/Macintosh/.test(u) && nav.maxTouchPoints > 1), old = n(/(?:iPhone|iPad).*? OS (\d+)/), safari = b && b[0] === 'Safari' ? b[1] : 0;
  let hint = {}, what = (u.match(/Windows|Mac|CrOS|Linux/) || ['other'])[0];
  try { hint = await nav.userAgentData.getHighEntropyValues(['model', 'platformVersion']); } catch (e) { /* only Chrome and its relatives have it */ }
  if (/iPhone/.test(u) || pad) what = `${pad ? 'iPad' : 'iPhone'}, iOS ${safari || (old ? `${old}${old >= 18 ? ' or later' : ''}` : '?')}`;
  else if (/Android/.test(u)) { const v = parseInt(hint.platformVersion, 10) || (/Android 10; K/.test(u) ? 0 : n(/Android (\d+)/)); what = `${hint.model ? `${hint.model.slice(0, 40)}, ` : ''}Android${v ? ` ${v}` : ''}`; }
  return `${what}, ${b ? b.join(' ') : nav.standalone ? 'installed app' : 'in-app browser'}${nav.deviceMemory ? `, ${nav.deviceMemory} GB` : ''}`;
}
// what goes with an opinion: the kinds of the marks that were removed say what the check gets wrong, without the ayah
async function rcInfo(t) {
  const r = t.result, off = new Set(r.off), VOW = ['fathah', 'dammah', 'kasrah'], all = rcPlaces({ ...t, result: { ...r, off: [] } }), kinds = new Map();
  const gone = all.filter((p) => p.keys.some((k) => off.has(k) || (p.note && off.has(`${k}:${p.note.code}`))));
  for (const p of gone) { const k = p.kind === 'vowel' ? `vowel (${VOW[p.note.got]} heard for ${VOW[p.note.want]})` : p.kind === 'rule' ? TJ_TXT.en[p.note.code][0] : { missing: 'word left out', wrong: 'word changed', skipped: 'ayah not read', unclear: 'word not clear' }[p.kind]; kinds.set(k, (kinds.get(k) || 0) + 1); }
  // results from before 2.3.3 have one time for the download and the check together
  const time = r.took === undefined ? '' : r.got === undefined ? `, checked in ${r.took}s with any download` : `, checked in ${r.took}s${r.got ? `, downloaded in ${r.got}s` : ''}`;
  return [($('.foot.ver') || {}).textContent, S.lang, await rcDevice(), `${Math.round(t.secs)}s recording${time}`,
    `${all.filter((p) => p.kind !== 'unclear').length} places, ${gone.length} removed${gone.length ? `: ${[...kinds].map(([k, c]) => (c > 1 ? `${c} × ${k}` : k)).join(', ')}` : ''}`].join(' | ');
}
function rcOpinion(t, f) {
  if (!window.QBQ.sendOpinion) return '';
  if (t.told) return `<p class="hint" id="rcOp">${esc(f.op.thanks)}</p>`;
  const o = RC.op && RC.op.id === t.id ? RC.op : null, b = (v, s) => `<button type="button" class="toggle" data-rc="op" data-v="${v}" aria-pressed="${!!o && o.good === !!v}">${esc(s)}</button>`;
  return `<div class="rc-op" id="rcOp"><strong>${esc(f.op.q)}</strong><div class="keep-actions">${b(1, f.op.yes)}${b(0, f.op.no)}</div>
    ${o ? (window.QBQ.signedIn() ? `<textarea id="rcOpText" rows="3" maxlength="600" placeholder="${esc(f.op.ph)}">${esc(o.text)}</textarea><button type="button" class="toggle save" data-rc="opSend">${esc(f.op.send)}</button><p class="hint">${esc(o.err ? f.op.err : f.op.what)}</p>` : `<p class="hint">${esc(f.op.sign)}</p>`) : ''}</div>`;
}
function rcWordInfo(t, f) {
  const [g, i] = RC.word.split(':').map(Number), x = TJ_TXT[S.lang === 'ar' ? 'ar' : 'en'], m = t.result ? rcMarks(t).get(RC.word) : null;
  let body = '';
  if (m && m.s !== 'ok') body += `<p>${esc(f.st[m.s])}</p>`;
  if (m) for (const n of m.n) body += n.code === 'v' ? `<p>${esc(f.vowel(f.vowels[n.got], f.vowels[n.want]))}</p>` : `<p><b>${esc(x[n.code][0])}</b> ${esc(rcNoteText(f, n))} ${esc(x[n.code][1])}</p>`;
  else if (RC.tj) body += [...tjShown(RC.tj.ayat[g - 1].split(' ')[i])].map((c) => `<p><b>${esc(x[c][0])}</b> ${esc(x[c][1])}</p>`).join('');
  const heardAt = t.result && t.result.times.filter((z) => z[0] < g || (z[0] === g && z[1] <= i)).at(-1);
  return `<div class="rc-info" id="rcWordInfo"><strong lang="ar" dir="rtl">${esc(words(g)[i])}</strong>${body}<div class="keep-actions">
    ${heardAt && RC.url && m && m.s !== 'unread' ? `<button type="button" class="toggle" data-rc="mine" data-t="${heardAt[2]}">${esc(f.mine)}</button>` : ''}
    <button type="button" class="toggle" data-rc="sheikh" data-g="${g}">${esc(f.sheikh(sheikhNow()[S.lang === 'ar' ? 'ar' : 'en']))}</button>
    ${m && m.s !== 'unread' ? `<button type="button" class="toggle" data-rc="right">${esc(f.notWrong)}</button>` : ''}</div></div>`;
}

// the ayat of a range, word by word: <span data-w="ayah:word">
function rcText(r, rules, marks) {
  let out = '', last = 0;
  for (let g = r[0]; g <= r[1]; g++) {
    const [n, a] = sa(g), ws = words(g), tj = rules && RC.tj ? RC.tj.ayat[g - 1].split(' ') : null;
    if (n !== last && (last || a === 1)) out += `<span class="rc-su">${esc(SURAH_AR[n - 1])}</span>`;
    last = n;
    out += ws.map((w, i) => {
      const c = tj ? tjShown(tj[i]) : '', k = rcWordKey(g, i), m = marks && marks.get(k);
      if (m) return `<button type="button" class="rc-w rm-${m.s}${m.n.length ? ' rm-rule' : ''}${RC.word === k ? ' on' : ''}" data-w="${k}">${esc(w)}</button>`;
      return c ? `<button type="button" class="rc-w tj-${TJ_GROUP[c[0]]}${RC.word === `${g}:${i}` ? ' on' : ''}" data-w="${g}:${i}">${esc(w)}</button>` : `<span class="rc-w">${esc(w)}</span>`;
    }).join(' ') + ` <span class="rc-a">﴿${new Intl.NumberFormat('ar-EG', { useGrouping: false }).format(a)}﴾</span> `;
  }
  return out;
}
function rcSend(t) {
  const f = RX(), name = `${rng([t.from, t.to]).replace(/[\\/:*?"<>|]/g, '-')}.wav`, label = f.sendTxt(rng([t.from, t.to]));
  rcPieces(t.id).then(async (p) => {
    const file = new File([rcWav(p)], name, { type: 'audio/wav' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text: label }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    saveFile(name, file);
  }).catch(() => {});
}

// ---- drawing
function rcTick() {
  const R = RC.rec, el = $('#rcClock');
  if (!R || !el) return;
  el.textContent = rcTime(R.samples / RC_RATE);
  $('#rcLevel').style.setProperty('--v', Math.min(1, Math.max(0, (20 * Math.log10(R.level + 1e-5) + 60) / 50)).toFixed(2));
  $('#rcMsg').textContent = RC.msg ? RX()[RC.msg] : '';
}
function rcRender() {
  const f = RX(), box = $('#rcBody'), R = RC.rec;
  $('#rcTitle').innerHTML = `${esc(f.title)}${window.QBQ.hear ? ` <span class="rc-new">${esc(f.trial)}</span>` : ''}`;
  $('#rcLede').textContent = window.QBQ.hear ? f.ledeJ : f.lede;
  window.QBQ.recording = !!R || !!RC.busy;          // no automatic reload while recording or checking
  if (R) box.innerHTML = rcRecView(R, f);
  else if (RC.open && (RC.takes || []).some((t) => t.id === RC.open)) box.innerHTML = rcTakeView(RC.takes.find((t) => t.id === RC.open), f);
  else box.innerHTML = rcHomeView(f);
  if (R) rcTick();
}
// the notice that this is a machine: in the app's language, and always in Arabic (the model's license asks for both)
const rcNotice = (f) => `<div class="rc-ai">${S.lang === 'ar' ? '' : `<p>${esc(f.ai)}</p>`}<p lang="ar" dir="rtl">${esc(RC_TXT.ar.ai)}</p></div>`;
const rcNote = (f) => `<p class="hint rc-msg" id="rcMsg" role="status">${RC.msg ? esc(f[RC.msg]) : ''}</p>`;
function rcNeedText(then) { if (QTEXT) return true; loadQuran().then(rcRender, () => { const e = $('#rcAyat'); if (e) e.textContent = RX().noText; }); return false; }
function rcHomeView(f) {
  const ch = rcChoices();
  if (!ch.some((c) => c[0] === RC.what)) { RC.what = ch[0][0]; if (RC.what === 'other') rcPick('other'); }
  const r = rcRange();
  let extra = '';
  if (RC.what === 'other') extra = `<select id="rcRub" class="qsel" aria-label="${esc(f.other)}">${rubOptions(RC.rub, false)}</select>`;
  if (RC.what === 'range') {
    const end = (k, g) => { const [n, a] = sa(g); return `<span class="pair"><span>${esc(k ? f.to : f.from)}</span><select data-rs="${k}" aria-label="Sūrah">${surahOptions(n)}</select><input type="number" data-ra="${k}" min="1" max="${SURAH_AYAT[n - 1]}" value="${a}" inputmode="numeric" aria-label="Ayah"></span>`; };
    extra = `<div class="custom-range">${end(0, r[0])}${end(1, r[1])}</div>`;
  }
  const opens = QTEXT && r ? `<p class="hint">${esc(f.opens)}</p><p class="rc-opens" lang="ar" dir="rtl">${esc(clip(words(r[0]), 4))}</p>` : (rcNeedText(), '');
  const takes = RC.takes || [], mb = takes.reduce((s, t) => s + t.secs, 0) * RC_RATE * 2 / 1e6;
  return `<label class="size-lbl" for="rcWhat">${esc(f.what)}</label>
    <select id="rcWhat" class="qsel">${ch.map(([v, l]) => `<option value="${v}"${v === RC.what ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>${extra}${opens}
    <label class="pl-teach"><input type="checkbox" id="rcShow"${S.rcShow ? ' checked' : ''}> ${esc(f.show)}</label>
    <button type="button" class="toggle save rc-go" data-rc="start"><span class="rc-dot" aria-hidden="true"></span>${esc(f.start)}</button>
    ${rcNote(f)}<p class="hint">${esc(f.priv)}</p>
    <h3 class="rc-h">${esc(f.list)}</h3>
    ${takes.length ? `<ul class="rc-list">${takes.map((t) => `<li><button type="button" class="rc-take" data-rc="open" data-id="${t.id}"><strong>${esc(rng([t.from, t.to]))}</strong>
      <span>${esc(new Date(t.at).toLocaleDateString(S.lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short' }))}${SEP()}${rcTime(t.secs)}${t.text ? `${SEP()}${esc(f.withText)}` : ''}${t.result ? `${SEP()}${esc(t.result.fits && rcTotal(t) ? f.toReview(num(rcTotal(t))) : f.checked)}` : ''}</span></button></li>`).join('')}</ul>
      <p class="hint">${esc(f.size(num(Math.max(1, Math.round(mb)))))}</p>` : `<p class="hint">${esc(RC.takes ? f.none : '')}</p>`}${window.QBQ.hear ? rcNotice(f) : ''}`;
}
function rcRecView(R, f) {
  if (R.state === 'wait') return `<p class="rc-now" role="status"><span class="rc-dot live" aria-hidden="true"></span><strong>${esc(f.opening)}</strong></p><p class="hint">${esc(f.allow)}</p>
    <div class="keep-actions"><button type="button" class="toggle" data-rc="finish">${esc(f.cancel)}</button></div>`;
  const on = R.state === 'on', r = [R.take.from, R.take.to];
  const text = S.rcShow ? `<div class="rc-ayat" id="rcAyat" lang="ar" dir="rtl">${QTEXT ? rcText(r) : (rcNeedText(), esc(f.loading))}</div>`
    : QTEXT ? `<p class="hint">${esc(f.opens)}</p><p class="rc-opens" lang="ar" dir="rtl">${esc(clip(words(r[0]), 4))}</p>` : '';
  return `<p class="rc-now"><span class="rc-dot${on ? ' live' : ''}" aria-hidden="true"></span><strong>${esc(on ? f.rec : f.paused)}</strong> <span id="rcClock" class="rc-clock"></span></p>
    <p class="rc-pass">${esc(rng(r))}</p><div class="rc-level" id="rcLevel"><span></span></div>${rcNote(f)}
    <div class="keep-actions"><button type="button" class="toggle save" data-rc="finish">${esc(f.done)}</button>
      <button type="button" class="toggle" data-rc="pause">${esc(on ? f.pause : f.resume)}</button>
      <button type="button" class="toggle" data-rc="drop">${esc(RC.arm === 'drop' ? f.sure : f.drop)}</button></div>
    <label class="pl-teach"><input type="checkbox" id="rcShow"${S.rcShow ? ' checked' : ''}> ${esc(f.show)}</label>${text}`;
}
function rcTakeView(t, f) {
  const r = [t.from, t.to], ready = QTEXT ? true : rcNeedText(), can = !!window.QBQ.hear, marks = t.result && t.result.fits ? rcMarks(t) : null, busy = RC.busy && RC.busy.id === t.id;
  const judge = !can ? '' : busy ? `<p class="hint" id="rcBusy" role="status">${esc(f[RC.busy.what](num(RC.busy.p)))}</p><p class="hint">${esc(f.stay)}</p>`
    : RC.ask ? `<div class="rc-info"><p>${esc(f.fetchQ(num(RC.ask)))}</p>${rcNotice(f)}<div class="keep-actions"><button type="button" class="toggle save" data-rc="fetch">${esc(f.fetchYes)}</button><button type="button" class="toggle" data-rc="later">${esc(f.later)}</button></div></div>`
    : `<button type="button" class="toggle save rc-judge" data-rc="judge">${esc(t.result ? f.again : f.judge)}</button>`;
  if (S.rcRules && !RC.tj) loadTajweed().then(rcRender, () => {});
  let info = '';
  if (RC.word && ready) info = rcWordInfo(t, f);
  else if (S.rcRules && RC.tj) info = `<p class="hint">${esc(f.tapWord)}</p>`;
  const key = S.rcRules && RC.tj ? `<p class="rc-key">${Object.entries(f.key).map(([k, v]) => `<span class="tj-${k}">${esc(v)}</span>`).join('')}</p>` : '';
  return `<button type="button" class="linkbtn rc-back" data-rc="back">${esc(f.back)}</button>
    <p class="rc-pass">${esc(rng(r))}</p>${rcNote(f)}
    ${RC.url ? `<audio class="rc-play" id="rcPlay" controls preload="metadata" src="${RC.url}"></audio>` : ''}
    ${judge}${t.result && !busy ? rcResult(t, f) + rcOpinion(t, f) : ''}
    <div class="keep-actions"><button type="button" class="toggle" data-rc="send">${esc(f.send)}</button>
      <button type="button" class="toggle" data-rc="del">${esc(RC.arm === 'del' ? f.delSure : f.del)}</button></div>
    <label class="pl-teach"><input type="checkbox" id="rcRules"${S.rcRules ? ' checked' : ''}> ${esc(f.rules)}</label>
    ${key}${info}<div class="rc-ayat" id="rcAyat" lang="ar" dir="rtl">${ready ? rcText(r, S.rcRules, marks) : esc(f.loading)}</div>
    ${can ? `<label class="pl-teach"><input type="checkbox" id="rcQasr"${S.rcQasr ? ' checked' : ''}> ${esc(f.qasr)}</label><p class="hint">${esc(f.scope)}</p>${rcNotice(f)}<p class="hint"><a href="https://github.com/obadx/quran-muaalem" target="_blank" rel="noopener">${esc(f.by)}</a>${SEP()}<a href="/licenses/quran-muaalem.txt" target="_blank" rel="noopener">${esc(f.lic)}</a></p>` : ''}
    <audio id="rcSheikh" preload="none"></audio>`;
}
function renderRecite() { if (!RC.rec) rcRender(); }

function setupRecite() {
  const box = $('#rcBody');
  box.addEventListener('click', async (e) => {
    const w = e.target.closest('[data-w]');
    if (w) { RC.word = RC.word === w.dataset.w ? null : w.dataset.w; const keep = $('#rcPlay'), at = keep ? keep.currentTime : 0; rcRender(); if (at) $('#rcPlay').currentTime = at; return; }
    const b = e.target.closest('[data-rc]');
    if (!b) return;
    const act = b.dataset.rc, t = (RC.takes || []).find((x) => x.id === RC.open);
    if (act !== 'drop' && act !== 'del') RC.arm = '';
    if (act === 'start') rcStart();
    if (act === 'pause') rcPause(RC.rec && RC.rec.state === 'on');
    if (act === 'finish') rcFinish();
    if (act === 'drop') { if (RC.arm === 'drop') { RC.arm = ''; RC.msg = ''; rcFinish(true); } else { RC.arm = 'drop'; rcRender(); } }
    if (act === 'open') { RC.msg = ''; rcOpen(b.dataset.id); }
    if (act === 'back') { RC.msg = ''; rcOpen(null); }
    if (act === 'judge' && t) rcJudge(t);
    if (act === 'fetch' && t) rcJudge(t, true);
    if (act === 'later') { RC.ask = false; rcRender(); }
    if (act === 'right' && t) { t.result.off = [...new Set([...t.result.off, ...(b.dataset.keys ? b.dataset.keys.split(',') : [RC.word])])]; RC.word = null; await rcPut(t); rcRender(); }
    if (act === 'op' && t) { RC.op = { id: t.id, good: b.dataset.v === '1', text: ($('#rcOpText') || {}).value || (RC.op || {}).text || '', err: false }; rcRender(); }
    if (act === 'opSend' && t && RC.op) {
      RC.op.text = $('#rcOpText').value.trim(); b.disabled = true;
      try { await window.QBQ.sendOpinion({ about: 'recite', good: RC.op.good, text: RC.op.text, info: await rcInfo(t) }); t.told = true; RC.op = null; await rcPut(t); } catch (x) { RC.op.err = true; }
      rcRender();
    }
    if (act === 'more') { RC.more = true; rcRender(); }
    if (act === 'show') { RC.word = b.dataset.k; rcRender(); const w = box.querySelector(`#rcAyat [data-w="${b.dataset.k}"]`); if (w) w.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); }
    if (act === 'mine') { const p = $('#rcPlay'), at = Math.max(0, +b.dataset.t - 1.2), sh = $('#rcSheikh'); if (sh) sh.pause(); p.currentTime = at; p.play().catch(() => {}); clearTimeout(RC.stopAt); RC.stopAt = setTimeout(() => p.pause(), 6000); }
    if (act === 'send' && t) rcSend(t);
    if (act === 'del' && t) { if (RC.arm === 'del') { RC.arm = ''; await rcDelete(t.id); await rcLoad(); rcOpen(null); } else { RC.arm = 'del'; b.textContent = RX().delSure; } }
    if (act === 'sheikh') {
      const au = $('#rcSheikh'), g = +b.dataset.g, [n, a] = sa(g), sh = sheikhNow(), it = plQueue([g, g], sh).find((x) => x.a === a);
      const own = $('#rcPlay'); if (own) own.pause();
      au.src = await plSrc(it.full ? `${EA}${SHEIKHS[0].ea}/${p3(n)}${p3(a)}.mp3` : it.url); au.play().catch(() => {});
    }
  });
  box.addEventListener('change', (e) => {
    const x = e.target;
    if (x.id === 'rcWhat') { rcPick(x.value); rcRender(); }
    if (x.id === 'rcRub') { RC.rub = +x.value; rcRender(); }
    if (x.id === 'rcShow') { S.rcShow = x.checked; save(); if (RC.rec && x.checked) RC.rec.take.text = true; if (RC.rec) rcRender(); }
    if (x.id === 'rcQasr') { S.rcQasr = x.checked; save(); }
    if (x.id === 'rcRules') { S.rcRules = x.checked; RC.word = null; save(); const p = $('#rcPlay'), at = p ? p.currentTime : 0; rcRender(); if (at) $('#rcPlay').currentTime = at; }
    if (x.dataset.rs !== undefined || x.dataset.ra !== undefined) {
      const k = +(x.dataset.rs ?? x.dataset.ra), n = +box.querySelector(`[data-rs="${k}"]`).value, a = x.dataset.rs !== undefined ? (k ? SURAH_AYAT[n - 1] : 1) : Math.min(SURAH_AYAT[n - 1], Math.max(1, parseInt(box.querySelector(`[data-ra="${k}"]`).value, 10) || 1));
      RC.range[k] = gOf(n, a);
      if (RC.range[1] < RC.range[0]) RC.range[1 - k] = k ? gOf(n, 1) : gOf(n, SURAH_AYAT[n - 1]);
      rcRender();
    }
  });
  $('#rcToday').addEventListener('click', () => { const c = plChoices(); RC.what = (c.find((x) => x[0] === 'p') || c[0] || ['other'])[0]; if (RC.what === 'other') rcPick('other'); RC.open = null; window.QBQ.goPage('quiz'); rcRender(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && RC.rec && RC.rec.state === 'on') rcLock(RC.rec); });
  rcLoad().then(() => { if (!RC.rec) rcRender(); });
}
