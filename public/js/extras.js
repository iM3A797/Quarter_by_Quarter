// Quarter by Quarter · quotes, weekly reward, sheikhs and the player, diary, heart
// The app's scripts are plain scripts loaded in order from index.html; they share one scope,
// so a later file can use what an earlier one defines.
'use strict';

// ---------------------------------------------------------------- encouragement
// Quran verses (with sūrah:āyah) and well-known authentic hadith. English is a translation of the meaning.
// tags: new = Mon–Wed, light = Thu–Sat, sun = Sunday, any = every day
const QUOTES = [
  { k: 'q', tags: ['any', 'new'], ar: 'وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ',
    en: 'And We have certainly made the Quran easy to remember. So is there anyone who will take heed?', src: ['Al-Qamar 54:17', 'سورة القمر: ١٧'] },
  { k: 'q', tags: ['new'], ar: 'بَلْ هُوَ آيَاتٌ بَيِّنَاتٌ فِي صُدُورِ الَّذِينَ أُوتُوا الْعِلْمَ',
    en: 'Rather, it is clear verses kept in the hearts of those who have been given knowledge.', src: ['Al-ʿAnkabūt 29:49', 'سورة العنكبوت: ٤٩'] },
  { k: 'q', tags: ['light'], ar: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    en: 'Truly, in the remembrance of Allah do hearts find rest.', src: ['Ar-Raʿd 13:28', 'سورة الرعد: ٢٨'] },
  { k: 'q', tags: ['any'], ar: 'إِنَّ الَّذِينَ يَتْلُونَ كِتَابَ اللَّهِ وَأَقَامُوا الصَّلَاةَ وَأَنفَقُوا مِمَّا رَزَقْنَاهُمْ سِرًّا وَعَلَانِيَةً يَرْجُونَ تِجَارَةً لَّن تَبُورَ',
    en: 'Those who recite the Book of Allah, establish prayer, and spend from what We have provided them, secretly and openly, hope for a trade that will never fail.', src: ['Fāṭir 35:29', 'سورة فاطر: ٢٩'] },
  { k: 'q', tags: ['new', 'sun'], ar: 'وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا',
    en: 'And recite the Quran slowly and distinctly.', src: ['Al-Muzzammil 73:4', 'سورة المزمل: ٤'] },
  { k: 'q', tags: ['any'], ar: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ',
    en: 'Our Lord, do not let our hearts swerve after You have guided us, and grant us mercy from Yourself. You are the Giver.', src: ['Āl ʿImrān 3:8', 'سورة آل عمران: ٨'] },
  { k: 'h', tags: ['any'], ar: 'خيرُكم مَن تعلَّم القرآنَ وعلَّمه',
    en: 'The best of you are those who learn the Quran and teach it.', src: ['Al-Bukhārī', 'رواه البخاري'] },
  { k: 'h', tags: ['any', 'sun'], ar: 'اقرؤوا القرآنَ، فإنه يأتي يومَ القيامة شفيعًا لأصحابه',
    en: 'Recite the Quran, for it will come on the Day of Resurrection as an intercessor for its companions.', src: ['Muslim', 'رواه مسلم'] },
  { k: 'h', tags: ['any', 'new', 'light', 'sun'], ar: 'اقرؤوا الزَّهراوَين: البقرةَ وسورةَ آل عمران، فإنهما تأتيان يومَ القيامة كأنهما غمامتان، أو كأنهما غَيايتان، أو كأنهما فِرْقان من طيرٍ صوافَّ، تُحاجّان عن أصحابهما',
    en: 'Recite the two radiant ones, Al-Baqarah and Āl ʿImrān, for on the Day of Resurrection they will come like two clouds, or two canopies, or two flocks of birds in ranks, pleading for their companions.', src: ['Muslim', 'رواه مسلم'] },
  { k: 'h', tags: ['light', 'new'], ar: 'الماهرُ بالقرآن مع السَّفَرة الكرام البَرَرة، والذي يقرأ القرآنَ ويتتعتع فيه وهو عليه شاقٌّ له أجران',
    en: 'The one skilled in the Quran is with the noble, righteous scribes. And the one who recites it while stumbling, finding it hard, has a double reward.', src: ['Al-Bukhārī & Muslim', 'متفق عليه'] },
  { k: 'h', tags: ['any'], ar: 'مَن قرأ حرفًا من كتاب الله فله به حسنة، والحسنةُ بعشر أمثالها، لا أقول «الم» حرف، ولكن ألفٌ حرف، ولامٌ حرف، وميمٌ حرف',
    en: 'Whoever reads a letter from the Book of Allah has a good deed for it, and each good deed is multiplied ten times. I do not say Alif-Lām-Mīm is one letter: Alif is a letter, Lām is a letter and Mīm is a letter.', src: ['At-Tirmidhī', 'رواه الترمذي'] },
  { k: 'h', tags: ['sun'], ar: 'يُقال لصاحب القرآن: اقرأْ وارتقِ ورتِّلْ كما كنتَ ترتِّل في الدنيا، فإنَّ منزلتك عند آخر آيةٍ تقرؤها',
    en: 'It will be said to the companion of the Quran: recite and rise, and recite slowly as you used to in the world, for your rank is at the last verse you recite.', src: ['Abū Dāwūd & At-Tirmidhī', 'رواه أبو داود والترمذي'] },
  { k: 'h', tags: ['new', 'light'], ar: 'تعاهدوا هذا القرآنَ، فوالذي نفسُ محمدٍ بيده لهو أشدُّ تفلُّتًا من الإبل في عُقُلها',
    en: 'Keep revising this Quran. By the One in whose hand is Muhammad’s soul, it slips away faster than camels from their tethers. (This is why review matters.)', src: ['Muslim', 'رواه مسلم'] },
  { k: 'h', tags: ['light'], ar: 'أحبُّ الأعمال إلى الله أدومُها وإن قلَّ',
    en: 'The deeds most loved by Allah are the most consistent ones, even if they are small.', src: ['Al-Bukhārī & Muslim', 'متفق عليه'] },
  { k: 'h', tags: ['any'], ar: 'إنَّ الله يرفع بهذا الكتاب أقوامًا ويضع به آخرين',
    en: 'Allah raises some people by this Book and lowers others by it.', src: ['Muslim', 'رواه مسلم'] },
  { k: 'h', tags: ['sun'], ar: 'ما اجتمع قومٌ في بيتٍ من بيوت الله يتلون كتابَ الله ويتدارسونه بينهم إلا نزلت عليهم السَّكينة، وغشيتهم الرحمة، وحفَّتهم الملائكة، وذكرهم الله فيمن عنده',
    en: 'No people gather in one of the houses of Allah, reciting the Book of Allah and studying it together, without tranquillity descending on them, mercy covering them, the angels surrounding them, and Allah mentioning them among those with Him.', src: ['Muslim', 'رواه مسلم'] },
];
let quoteShift = 0;
function dayKind(d) { return d === 6 ? 'sun' : SESSION_DAYS.includes(d) ? 'new' : 'light'; }
function renderQuote() {
  const kind = dayKind(sel);
  const pool = QUOTES.filter((q) => q.tags.includes(kind) || q.tags.includes('any'));
  const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + sel);
  const doy = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 864e5);
  const q = pool[(((doy * 5 + quoteShift) % pool.length) + pool.length) % pool.length];
  const ar = S.lang === 'ar';
  const open = q.k === 'q' ? '﴿' : '«', close = q.k === 'q' ? '﴾' : '»';
  $('#quoteText').textContent = `${open}${q.ar}${close}`;
  $('#quoteText').className = 'quote-ar' + (q.k === 'q' ? ' is-quran' : '');
  $('#quoteMeaning').hidden = ar;
  $('#quoteMeaning').textContent = q.en;
  $('#quoteSrc').textContent = (q.k === 'h' && !ar ? 'Hadith · ' : '') + q.src[ar ? 1 : 0];
  $('#quoteNext').textContent = ar ? 'غيرها' : 'Another';
  $('#quoteLabel').textContent = ar ? (q.k === 'q' ? 'من كتاب الله' : 'من السنة') : (q.k === 'q' ? 'From the Quran' : 'From the Sunnah');
}

// ---------------------------------------------------------------- weekly reward
const REWARD_TXT = {
  en: {
    title: 'This week’s reward',
    lede: 'Pick it now, enjoy it after Sunday’s tasmeeʿ. It unlocks when tasmeeʿ is ticked and about 80% of the week is done.',
    meter: (d, t) => `${d} of ${t} ticked this week`,
    tasmeeNo: 'Tasmeeʿ: not yet', tasmeeYes: 'Tasmeeʿ: done',
    ideas: 'Small ideas', ideasChange: 'Change reward', custom: 'or write your own…',
    chosen: (r) => `Your reward: ${r}`,
    none: 'No reward picked yet. Choosing it on Monday gives the week something to look forward to.',
    unlocked: 'Week complete. Alhamdulillah, enjoy it!',
    earned: (r) => (r ? `You earned: ${r}` : 'Pick something below and enjoy it.'),
    thanks: 'A lovely habit: say alhamdulillah, and give a little sadaqah as thanks.',
    hizb: (n, left) => `Quarters completed with this plan: ${n} · ${left} more to a full ḥizb`,
    hizbDone: 'A full ḥizb completed! That deserves something bigger:',
    hizbNext: 'When you reach a full ḥizb (4 quarters), go bigger:',
    small: [
      'Your favourite coffee or drink, somewhere nice', 'A dessert you love', 'A walk somewhere beautiful',
      'Coloured tajwīd pens or a new mushaf bookmark', 'A book you’ve been wanting', 'A calm evening with people you love',
      'A small plant for your reading corner', 'An hour of rest with no obligations', 'A favourite meal at home', 'A sadaqah as thanks to Allah',
    ],
    big: ['A meal at your favourite restaurant', 'A beautiful new mushaf or cover', 'A day trip somewhere new', 'Treat the family to something sweet, to share the joy'],
  },
  ar: {
    title: 'مكافأة هذا الأسبوع',
    lede: 'تُختار الآن، ويُستمتع بها بعد تسميع الأحد. تُفتح عند إتمام التسميع وإنجاز نحو ٨٠٪ من الأسبوع.',
    meter: (d, t) => `تم ${d} من ${t} هذا الأسبوع`,
    tasmeeNo: 'التسميع: لم يتم بعد', tasmeeYes: 'التسميع: تم',
    ideas: 'أفكار بسيطة', ideasChange: 'تغيير المكافأة', custom: 'أو اكتب مكافأة أخرى…',
    chosen: (r) => `المكافأة: ${r}`,
    none: 'لم تُختر مكافأة بعد. اختيارها يوم الاثنين يجعل للأسبوع شيئًا يُنتظر.',
    unlocked: 'اكتمل الأسبوع. الحمد لله، هنيئًا بالمكافأة!',
    earned: (r) => (r ? `المكافأة المستحقة: ${r}` : 'اختر شيئًا من الأفكار واستمتع به.'),
    thanks: 'عادة جميلة: حمد الله، وصدقة صغيرة شكرًا له.',
    hizb: (n, left) => `الأرباع المكتملة بهذا الجدول: ${n} — باقٍ ${left} على حزب كامل`,
    hizbDone: 'اكتمل حزب كامل! هذا يستحق مكافأة أكبر:',
    hizbNext: 'عند إكمال حزب كامل (٤ أرباع)، مكافأة أكبر:',
    small: [
      'المشروب المفضل في مكان جميل', 'حلوى مفضلة', 'نزهة في مكان جميل',
      'أقلام تجويد ملونة أو فاصل جديد للمصحف', 'كتاب طال انتظاره', 'أمسية هادئة مع الأحبة',
      'نبتة صغيرة لركن القراءة', 'ساعة راحة بلا أي التزام', 'وجبة مفضلة في البيت', 'صدقة شكرًا لله',
    ],
    big: ['وجبة في المطعم المفضل', 'مصحف جديد جميل أو غلاف له', 'رحلة يوم إلى مكان جديد', 'حلوى للعائلة مشاركةً للفرحة'],
  },
};

function weekStats() {
  let done = 0, total = 0;
  for (let d = 0; d < 7; d++) { const [a, b] = tally(d); done += a; total += b; }
  const tasmee = !!dayProg(6).sunTasmee;
  return { done, total, tasmee, success: tasmee && total > 0 && done / total >= 0.8 };
}

function renderReward() {
  const R = txt('R', REWARD_TXT);
  const st = weekStats();
  // keep the record of successful weeks in step with the ticks
  S.wins = Array.isArray(S.wins) ? S.wins : [];
  const had = S.wins.includes(WEEK);
  S.winW = S.winW || {};
  const w = byAmount() ? rubCredit(quarter()) : heavy() ? 1 / nWeeks() : qpw();
  if (st.success && (!had || Math.abs((S.winW[WEEK] ?? 1) - w) > 1e-6)) { if (!had) { S.wins.push(WEEK); if (lastWeek()) memAddRange(quarter()); } S.winW[WEEK] = w; save(); }
  if (!st.success && had) { S.wins = S.wins.filter((x) => x !== WEEK); delete S.winW[WEEK]; save(); }

  const reward = ((S.reward || {})[WEEK] || '').trim();
  const n = S.wins.reduce((sum, k) => sum + (S.winW[k] ?? 1), 0);
  const left = n % 4 === 0 ? 4 : 4 - (n % 4);
  const hizbNow = st.success && Math.floor(n / 4 + 1e-6) > Math.floor((n - w) / 4 + 1e-6); // this week completed a ḥizb

  const card = $('#reward');
  card.classList.toggle('won', st.success);
  $('#rewardTitle').textContent = R.title;
  $('#rewardLede').textContent = st.success ? (myName() ? KX().unlockedN(myName()) : R.unlocked) : R.lede;
  $('#rewardCardBtn').hidden = !st.success;
  $('#rewardCardBtn').textContent = KX().saveCard;
  $('#rewardLede').classList.toggle('big', st.success);
  $('#rewardBar').style.setProperty('--p', st.total ? Math.min(1, st.done / st.total) : 0);
  $('#rewardMeter').textContent = R.meter(num(st.done), num(st.total));
  $('#rewardTasmee').textContent = st.tasmee ? R.tasmeeYes : R.tasmeeNo;
  $('#rewardTasmee').classList.toggle('ok', st.tasmee);
  $('#rewardChosen').textContent = st.success ? R.earned(reward) : reward ? R.chosen(reward) : R.none;
  $('#rewardThanks').hidden = !st.success;
  $('#rewardThanks').textContent = R.thanks;
  $('#rewardIdeasLabel').textContent = reward ? R.ideasChange : R.ideas;
  if (rewardOpenSync) { $('#rewardPick').open = !reward; $('#rewardBigPick').open = hizbNow; rewardOpenSync = false; }
  $('#rewardIdeas').innerHTML = R.small.map((x) => `<button type="button" class="idea${x === reward ? ' on' : ''}" aria-pressed="${x === reward}">${esc(x)}</button>`).join('');
  const custom = $('#rewardCustom');
  custom.placeholder = R.custom;
  if (document.activeElement !== custom) custom.value = R.small.includes(reward) || R.big.includes(reward) ? '' : reward;
  $('#rewardHizb').textContent = R.hizb(qty(n), qty(left));
  $('#rewardBigLabel').textContent = hizbNow ? R.hizbDone : R.hizbNext;
  $('#rewardBig').innerHTML = R.big.map((x) => `<button type="button" class="idea big${x === reward ? ' on' : ''}" aria-pressed="${x === reward}">${esc(x)}</button>`).join('');
  $('#rewardBigWrap').classList.toggle('lit', hizbNow);
}

let rewardOpenSync = true;
const qty = (x) => {
  const v = Math.round(x * 12) / 12, whole = Math.floor(v + 1e-9), f = v - whole;
  const frac = [[1 / 4, '¼'], [1 / 3, '⅓'], [1 / 2, '½'], [2 / 3, '⅔'], [3 / 4, '¾']].find(([a]) => Math.abs(f - a) < 0.05);
  return whole === 0 && frac ? frac[1] : `${num(whole)}${frac ? frac[1] : ''}`;
};
function setReward(text) {
  rewardOpenSync = true;
  S.reward = { [WEEK]: text };
  save();
  renderReward();
}

// ---------------------------------------------------------------- sheikhs, diary, heart
const X_TXT = {
  en: {
    shTitle: 'Sheikhs to listen to',
    shLede: 'Every time you listen to a sheikh’s recitation, or share it, their good trace in the world grows. For those who have passed away it is a continuing charity (ṣadaqah jāriyah). Pick one for your listening days, and remember them in your duʿāʾ.',
    late: '(raḥimahullāh)',
    pick: 'Listen with him', picked: 'Your listening reciter',
    tags: { mem: 'Best for memorizing', listen: 'For listening', tajwid: 'Tajwīd model', heart: 'Moves the heart' },
    links: 'Listen online on Quran.com, where you can choose any of these reciters:',
    linkQ: 'This week’s quarter',
    teacherLbl: 'Your tasmeeʿ teacher', teacherPh: 'Name (optional)',
    teacherNote: 'Teaching the Quran is a continuing charity for your teacher. A short duʿāʾ for them is added after every Sunday tasmeeʿ.',
    withReciter: (n) => `with ${n}`,
    plTitle: 'Listen now', plVoice: (n) => `Recited by ${n}`, plPick: 'Recited by al-Ḥuṣarī. Tap “Listen with him” on any sheikh to change the voice.',
    plQ: 'This week’s quarter', plP: 'Today’s portion', plR: 'Last week’s quarter', plQa: 'This week’s part', plRa: 'Last week’s part', plRev: (n) => `Review ${n}`,
    plNone: 'Choose this week’s quarter first, then it can be played here.', plBasmala: 'Basmala', plWhole: 'whole sūrah',
    plFull: (a) => `This sūrah plays as one full recording in this sheikh’s voice: move ahead to ayah ${a}.`,
    plTeach: 'Teaching (muʿallim) version', plPlay: 'Play', plPause: 'Pause', plPrev: 'Previous ayah', plNext: 'Next ayah', plErr: 'This ayah didn’t load; moving on.',
    duaTitle: 'Duʿāʾ for your teacher',
    duaDet: (n) => `Ask Allah to reward ${n || 'your teacher'} for every letter of the Quran they taught you.`,
    diaryTitle: 'Verses that touched my heart',
    diaryLede: 'When an ayah moves you while memorizing or reviewing, save it here with a few words about why.',
    diaryCount: (n) => (n === 1 ? '1 verse' : `${n} verses`),
    otherPh: 'Sūrah name', ayahLbl: 'Ayah', notePh: 'What did this ayah say to you?',
    save: 'Save to diary', saved: 'Saved',
    empty: 'No verses yet. The first one you save will appear here.',
    del: 'Delete', delSure: 'Tap again to delete',
    heartQ: 'How is your heart after today?',
    levels: ['Heavy', 'Tired', 'Okay', 'Peaceful', 'Full of light'],
    say: [
      'Some days are heavy. The effort itself is worship, and the one who recites with difficulty has a double reward. Rest now, and come back tomorrow.',
      'Tired is allowed. You still showed up today, and that is what counts. أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
      'Steady is good. The deeds most loved by Allah are the consistent ones, even if small.',
      'Alhamdulillah. Hold on to this feeling. If a verse touched you today, save it in your diary.',
      'Alhamdulillah! This is the sweetness of the Quran. Save the verse that lit up your day.',
    ],
    toDiary: 'Save a verse in my diary',
  },
  ar: {
    shTitle: 'مشايخ للاستماع',
    shLede: 'كل استماع لتلاوة شيخ أو مشاركتها يزيد أثره الطيب في الدنيا، وهي لمن رحل منهم صدقة جارية. يمكن اختيار أحدهم لأيام الاستماع، مع ذكرهم في الدعاء.',
    late: 'رحمه الله',
    pick: 'الاستماع له', picked: 'قارئ أيام الاستماع',
    tags: { mem: 'للحفظ', listen: 'للاستماع', tajwid: 'قدوة في التجويد', heart: 'يحرّك القلب' },
    links: 'للاستماع على Quran.com مع اختيار أي قارئ من هؤلاء:',
    linkQ: 'ربع هذا الأسبوع',
    teacherLbl: 'معلّم التسميع', teacherPh: 'الاسم (اختياري)',
    teacherNote: 'تعليم القرآن صدقة جارية للمعلّم، ويُضاف دعاء قصير له بعد تسميع كل أحد.',
    withReciter: (n) => `بصوت ${n}`,
    plTitle: 'استمع الآن', plVoice: (n) => `بصوت ${n}`, plPick: 'بصوت الحصري. اضغط «الاستماع له» عند أي شيخ لتغيير الصوت.',
    plQ: 'ربع هذا الأسبوع', plP: 'ورد اليوم', plR: 'ربع الأسبوع الماضي', plQa: 'جزء هذا الأسبوع', plRa: 'جزء الأسبوع الماضي', plRev: (n) => `المراجعة ${n}`,
    plNone: 'اختر ربع هذا الأسبوع أولًا ليمكن تشغيله هنا.', plBasmala: 'البسملة', plWhole: 'السورة كاملة',
    plFull: (a) => `هذه السورة تُشغَّل تسجيلًا كاملًا بصوت الشيخ: تقدّم إلى الآية ${a}.`,
    plTeach: 'المصحف المعلّم', plPlay: 'تشغيل', plPause: 'إيقاف مؤقت', plPrev: 'الآية السابقة', plNext: 'الآية التالية', plErr: 'لم تُحمَّل هذه الآية؛ ننتقل للتالية.',
    duaTitle: 'الدعاء للمعلّم',
    duaDet: (n) => `«جزى الله ${n || 'المعلّم'} خيرًا عن كل حرف من القرآن»، دعاء قصير بعد التسميع.`,
    diaryTitle: 'آيات لمست القلب',
    diaryLede: 'حين تؤثّر آية أثناء الحفظ أو المراجعة، تُحفظ هنا مع كلمات قليلة عن سبب أثرها.',
    diaryCount: (n) => `${n} ${n === 1 ? 'آية' : n === 2 ? 'آيتان' : n <= 10 ? 'آيات' : 'آية'}`,
    otherPh: 'اسم السورة', ayahLbl: 'الآية', notePh: 'ماذا قالت هذه الآية للقلب؟',
    save: 'حفظ في الدفتر', saved: 'تم الحفظ',
    empty: 'لا آيات بعد. أول آية تُحفظ ستظهر هنا.',
    del: 'حذف', delSure: 'اضغط مرة أخرى للحذف',
    heartQ: 'كيف القلب بعد ورد اليوم؟',
    levels: ['مُثقَل', 'متعب', 'لا بأس', 'مطمئن', 'ممتلئ نورًا'],
    say: [
      'بعض الأيام ثقيلة، والجهد نفسه عبادة، ومن يقرأ القرآن وهو عليه شاق له أجران. الراحة الآن، والعودة غدًا بإذن الله.',
      'التعب مقبول، والحضور اليوم هو المهم. ﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾',
      'الثبات جميل؛ أحب الأعمال إلى الله أدومها وإن قل.',
      'الحمد لله. هذا الشعور يستحق أن يُحفظ؛ وإن لمست آيةٌ القلبَ اليوم، فمكانها الدفتر.',
      'الحمد لله! هذه حلاوة القرآن. الآية التي أنارت اليوم مكانها الدفتر.',
    ],
    toDiary: 'حفظ آية في الدفتر',
  },
};
const X = () => txt('X', X_TXT);

const SHEIKHS = [
  { id: 'husary', ea: 'Husary_128kbps', eaTeach: 'Husary_Muallim_128kbps', ar: 'محمود خليل الحصري', en: 'Maḥmūd Khalīl al-Ḥuṣarī', late: true, meta: ['Egypt · 1917–1980', 'مصر — ١٩١٧–١٩٨٠'], tags: ['mem', 'tajwid'],
    why: ['His muʿallim (teaching) recording is made for memorizing: slow and precise, with pauses to repeat after him.', 'مصحفه المعلّم مصنوع للحفظ: بطيء ودقيق، مع وقفات للترديد خلفه.'] },
  { id: 'minshawi', ea: 'Minshawy_Murattal_128kbps', ar: 'محمد صديق المنشاوي', en: 'Muḥammad Ṣiddīq al-Minshāwī', late: true, meta: ['Egypt · 1920–1969', 'مصر — ١٩٢٠–١٩٦٩'], tags: ['heart', 'mem'],
    why: ['A deeply moving murattal, and a teaching recording where children repeat each ayah after him.', 'ترتيل مؤثر جدًا، وله مصحف معلّم يردد فيه الأطفال كل آية خلفه.'] },
  { id: 'abdulbasit', ea: 'Abdul_Basit_Murattal_192kbps', ar: 'عبد الباسط عبد الصمد', en: 'ʿAbd al-Bāsiṭ ʿAbd aṣ-Ṣamad', late: true, meta: ['Egypt · 1927–1988', 'مصر — ١٩٢٧–١٩٨٨'], tags: ['listen', 'heart'],
    why: ['One of the most loved voices in the world. His murattal is clear and beautiful for listening days.', 'من أحب الأصوات إلى الناس في العالم، وترتيله واضح وجميل لأيام الاستماع.'] },
  { id: 'banna', ea: 'mahmoud_ali_al_banna_32kbps', ar: 'محمود علي البنا', en: 'Maḥmūd ʿAlī al-Bannā', late: true, meta: ['Egypt · 1926–1985', 'مصر — ١٩٢٦–١٩٨٥'], tags: ['tajwid', 'listen'],
    why: ['A calm, balanced murattal with excellent tajwīd, easy to follow in the mushaf.', 'ترتيل هادئ متزن بتجويد متقن، تسهل متابعته في المصحف.'] },
  { id: 'mustafa', ea: 'Mustafa_Ismail_48kbps', eaHas: (n) => n <= 2 || (n >= 46 && n !== 74), full: 'https://cdn.mp3quran.net/audio/mustafa-ismail/r1/',
    ar: 'مصطفى إسماعيل', en: 'Muṣṭafā Ismāʿīl', late: true, meta: ['Egypt · 1905–1978', 'مصر — ١٩٠٥–١٩٧٨'], tags: ['heart', 'listen'],
    why: ['A master of the maqāmāt and one of Egypt’s greatest reciters: unhurried, rich and deeply moving.', 'سيد المقامات ومن أعظم قرّاء مصر، بتلاوة متأنية غنية مؤثرة جدًا.'] },
  { id: 'ayyub', ea: 'Muhammad_Ayyoub_128kbps', ar: 'محمد أيوب', en: 'Muḥammad Ayyūb', late: true, meta: ['Madinah · 1952–2016', 'المدينة المنورة — ١٩٥٢–٢٠١٦'], tags: ['mem'],
    why: ['Former imam of the Prophet’s Mosque. A gentle, steady pace that many memorizers love.', 'إمام المسجد النبوي سابقًا، بإيقاع هادئ ثابت يحبه كثير من الحفّاظ.'] },
  { id: 'ghamdi', ea: 'Ghamadi_40kbps', ar: 'سعد الغامدي', en: 'Saʿd al-Ghāmidī', late: false, meta: ['Saudi Arabia', 'السعودية'], tags: ['mem', 'listen'],
    why: ['Smooth and clear; a favourite for memorizing on the go.', 'تلاوة سلسة واضحة، ومن المفضَّلين للحفظ أثناء التنقل.'] },
  { id: 'afasy', ea: 'Alafasy_128kbps', ar: 'مشاري راشد العفاسي', en: 'Mishārī Rāshid al-ʿAfāsī', late: false, meta: ['Kuwait', 'الكويت'], tags: ['listen'],
    why: ['Clear and melodic, and available on almost every Quran app.', 'تلاوة واضحة عذبة، ومتاحة في أغلب تطبيقات القرآن.'] },
];
const reciterName = () => { const s = SHEIKHS.find((x) => x.id === S.reciter); return s ? s[S.lang === 'ar' ? 'ar' : 'en'] : ''; };

const HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.9 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.7 0 5.7 4 4.2 7.3C19.5 16.4 12 21 12 21z"/></svg>';
const dayKey = (d) => isoDate(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + d));
const heartOf = (d) => (S.heart || {})[dayKey(d)] || 0;
function heartDot(d) {
  const v = heartOf(d);
  return v ? `<span class="hdot" style="--h:${v}" title="${esc(X().levels[v - 1])}">${HEART_SVG}</span>` : '';
}

function renderHeart(complete) {
  const x = X(), v = heartOf(sel);
  $('#heartBox').hidden = !complete;
  if (!complete) return;
  $('#heartQ').textContent = myName() ? KX().heartQN(myName()) : x.heartQ;
  $('#heartScale').innerHTML = x.levels.map((lbl, i) => `<button type="button" class="hbtn${i < v ? ' fill' : ''}${i + 1 === v ? ' on' : ''}" role="radio" aria-checked="${i + 1 === v}" data-v="${i + 1}" aria-label="${esc(lbl)}">${HEART_SVG}<span>${esc(lbl)}</span></button>`).join('');
  $('#heartSay').hidden = !v;
  if (v) $('#heartSay').textContent = x.say[v - 1];
  $('#heartDiary').hidden = v < 4;
  $('#heartDiary').textContent = x.toDiary;
}

function renderSheikhs() {
  const x = X(), ar = S.lang === 'ar';
  $('#shTitle').textContent = x.shTitle;
  $('#shLede').textContent = x.shLede;
  $('#shList').innerHTML = SHEIKHS.map((s) => {
    const on = S.reciter === s.id;
    return `<li class="sheikh${on ? ' on' : ''}">
      <div class="sh-top"><div><div class="sh-name" lang="ar" dir="rtl">${esc(s.ar)}${s.late ? ` <span class="sh-late">${ar ? esc(x.late) : ''}</span>` : ''}</div>
      ${ar ? '' : `<div class="sh-en">${esc(s.en)}${s.late ? ` <span class="sh-late">${esc(x.late)}</span>` : ''}</div>`}
      <div class="sh-meta">${esc(s.meta[ar ? 1 : 0])}</div></div>
      <button type="button" class="toggle sh-pick" data-id="${s.id}" aria-pressed="${on}">${esc(on ? x.picked : x.pick)}</button></div>
      <p class="sh-why">${esc(s.why[ar ? 1 : 0])}</p>
      <div class="sh-tags">${s.tags.map((t) => `<span class="sh-tag">${esc(x.tags[t])}</span>`).join('')}</div></li>`;
  }).join('');
  plRender();
  $('#teacherLbl').textContent = x.teacherLbl;
  const tin = $('#teacher');
  tin.placeholder = x.teacherPh;
  if (document.activeElement !== tin) tin.value = S.teacher || '';
  $('#teacherNote').textContent = x.teacherNote;
}

// ---- listening: the chosen ayat in the chosen sheikh's voice, ayah by ayah (everyayah.com);
// where a sheikh has no ayah-by-ayah recording of a sūrah, the whole sūrah plays from mp3quran.net
const EA = 'https://everyayah.com/data/';
const p3 = (n) => String(n).padStart(3, '0');
const sheikhNow = () => SHEIKHS.find((x) => x.id === S.reciter) || SHEIKHS[0];
const PL = { key: '', items: [], i: 0, playing: false, rep: 0, url: '' };
const AUDIO_CACHE = 'qbq-audio';
const plReps = () => Math.max(1, parseInt(S.plRep, 10) || 1);
function plChoices() {
  const x = X(), out = [], q = quarter(), rq = recentQ(), p = parts();
  if (q) out.push(['q', `${byAmount() ? x.plQa : x.plQ}${SEP()}${rng(q)}`, q]);
  if (p && SESSION_DAYS.includes(TODAY)) { const r = p[pickedPart(TODAY)]; out.push(['p', `${x.plP}${SEP()}${rng(r)}`, r]); }
  if (rq) out.push(['r', `${byAmount() ? x.plRa : x.plR}${SEP()}${rng(rq)}`, rq]);
  for (let i = 0; i < revN(); i++) if (revQ(i) >= 0) { const r = rubRange(revQ(i)); out.push(['v' + i, `${x.plRev(num(i + 1))}${SEP()}${rng(r)}`, r]); }
  return out;
}
function plQueue(r, sh) {
  const folder = sh.id === 'husary' && S.husaryTeach ? sh.eaTeach : sh.ea, items = [];
  let lastFull = 0;
  for (let g = r[0]; g <= r[1]; g++) {
    const [n, a] = sa(g);
    if (sh.eaHas && !sh.eaHas(n)) { if (n !== lastFull) { items.push({ n, a, full: true, url: `${sh.full}${p3(n)}.mp3` }); lastFull = n; } continue; }
    if (a === 1 && n !== 1 && n !== 9) items.push({ n, a: 0, url: `${EA}${folder}/001001.mp3` }); // basmala before a sūrah starts
    items.push({ n, a, url: `${EA}${folder}/${p3(n)}${p3(a)}.mp3` });
  }
  return items;
}
function plRender() {
  const x = X(), sh = sheikhNow(), ch = plChoices(), what = $('#plWhat');
  $('#plTitle').textContent = x.plTitle;
  $('#plVoice').textContent = S.reciter ? x.plVoice(sh[S.lang === 'ar' ? 'ar' : 'en']) : x.plPick;
  $('#plTeachBox').hidden = sh.id !== 'husary';
  $('#plTeach').checked = !!S.husaryTeach;
  $('#plTeachLbl').textContent = x.plTeach;
  $('#plRepLbl').textContent = FX().plRep;
  if (document.activeElement !== $('#plRep')) $('#plRep').innerHTML = [1, 2, 3, 5, 10].map((n) => `<option value="${n}"${n === plReps() ? ' selected' : ''}>×${num(n)}</option>`).join('');
  $('#plPrev').setAttribute('aria-label', x.plPrev);
  $('#plNext').setAttribute('aria-label', x.plNext);
  if (document.activeElement !== what) {
    const cur = what.value;
    what.innerHTML = ch.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
    if (ch.some((c) => c[0] === cur)) what.value = cur;
  }
  what.hidden = !ch.length;
  const c = ch.find((o) => o[0] === what.value);
  const key = c ? `${sh.id}|${S.husaryTeach ? 1 : 0}|${c[2]}` : '';
  if (key !== PL.key) { plStop(); PL.key = key; PL.items = c ? plQueue(c[2], sh) : []; PL.i = 0; }
  plShow();
  plDlState();
}
function plShow(msg) {
  const x = X(), it = PL.items[PL.i];
  $('#plNow').textContent = it ? `${sName(it.n)} ${it.full ? `(${x.plWhole})` : it.a ? num(it.a) : x.plBasmala}${SEP()}${num(PL.i + 1)}/${num(PL.items.length)}` : '';
  $('#plNote').textContent = msg || (it && it.full ? x.plFull(num(it.a)) : PL.items.length ? '' : x.plNone);
  $('#plPlay').innerHTML = PL.playing ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2v12l10-6z"/></svg>';
  $('#plPlay').setAttribute('aria-label', PL.playing ? x.plPause : x.plPlay);
  ['#plPlay', '#plPrev', '#plNext'].forEach((b) => { $(b).disabled = !PL.items.length; });
}
async function plSrc(url) {
  // a downloaded copy plays without the internet
  try { const c = await caches.open(AUDIO_CACHE); const r = await c.match(url); if (r) return URL.createObjectURL(await r.blob()); } catch (e) { /* no cache here */ }
  return url;
}
async function plPlayAt(i, keepRep) {
  PL.i = Math.max(0, Math.min(PL.items.length - 1, i));
  if (!keepRep) PL.rep = 0;
  const it = PL.items[PL.i], au = $('#plAudio');
  if (!it) return;
  PL.playing = true;
  plShow();
  const src = await plSrc(it.url);
  if (au.src.startsWith('blob:')) URL.revokeObjectURL(au.src);
  au.src = src; PL.url = it.url;
  au.play().catch(() => { PL.playing = false; plShow(); });
}
async function plDlState() {
  const x = FX(), items = PL.items.filter((it) => !it.full), btn = $('#plDl');
  btn.hidden = !items.length || !('caches' in window);
  if (btn.hidden || btn.dataset.busy) return;
  let have = 0;
  try { const c = await caches.open(AUDIO_CACHE); for (const it of items) if (await c.match(it.url)) have++; } catch (e) { btn.hidden = true; return; }
  btn.textContent = have === items.length ? `✓ ${x.plDlDone}` : x.plDl;
  btn.disabled = have === items.length;
}
async function plDownload() {
  const x = FX(), items = PL.items.filter((it) => !it.full), btn = $('#plDl');
  btn.dataset.busy = '1'; btn.disabled = true;
  try {
    const c = await caches.open(AUDIO_CACHE);
    let i = 0;
    for (const it of items) {
      btn.textContent = x.plDling(num(++i), num(items.length));
      if (await c.match(it.url)) continue;
      const r = await fetch(it.url, { mode: 'cors' });
      if (!r.ok) throw new Error(String(r.status));
      await c.put(it.url, r);
    }
    plShow(PL.items.some((it) => it.full) ? x.plDlFull : '');
  } catch (e) { plShow(x.plDlFail); }
  delete btn.dataset.busy; btn.disabled = false;
  plDlState();
}
function plStop() { const au = $('#plAudio'); if (!au.paused) au.pause(); PL.playing = false; }
function setupPlayer() {
  const au = $('#plAudio');
  $('#plPlay').addEventListener('click', () => {
    if (PL.playing) { au.pause(); PL.playing = false; plShow(); return; }
    const it = PL.items[PL.i];
    if (it && PL.url === it.url && au.currentTime > 0 && !au.ended) { PL.playing = true; au.play().catch(() => { PL.playing = false; plShow(); }); plShow(); }
    else plPlayAt(PL.i);
  });
  $('#plPrev').addEventListener('click', () => { if (PL.playing) plPlayAt(PL.i - 1); else { PL.i = Math.max(0, PL.i - 1); plShow(); } });
  $('#plNext').addEventListener('click', () => { if (PL.playing) plPlayAt(PL.i + 1); else { PL.i = Math.min(PL.items.length - 1, PL.i + 1); plShow(); } });
  au.addEventListener('ended', () => {
    const it = PL.items[PL.i];
    // repeat this ayah if asked (not the basmala, not a whole sūrah)
    if (it && it.a && !it.full && PL.rep < plReps() - 1) { PL.rep++; au.currentTime = 0; au.play().catch(() => { PL.playing = false; plShow(); }); return; }
    if (PL.i < PL.items.length - 1) plPlayAt(PL.i + 1); else { PL.playing = false; PL.i = 0; plShow(); }
  });
  $('#plRep').addEventListener('change', (e) => { S.plRep = +e.target.value; save(); });
  $('#plDl').addEventListener('click', plDownload);
  au.addEventListener('error', () => { if (!PL.playing) return; if (PL.i < PL.items.length - 1) { plShow(X().plErr); setTimeout(() => plPlayAt(PL.i + 1), 800); } else { PL.playing = false; plShow(X().plErr); } });
  $('#plWhat').addEventListener('change', () => plRender());
  $('#plTeach').addEventListener('change', (e) => { S.husaryTeach = e.target.checked; save(); plRender(); });
}

let diaryArmed = null;
function renderDiary() {
  const x = X(), list = S.diary || [];
  $('#diaryTitle').textContent = x.diaryTitle;
  $('#diaryLede').textContent = x.diaryLede;
  $('#diaryCount').textContent = list.length ? x.diaryCount(num(list.length)) : '';
  const sel = $('#dSurah'), q = quarter(), cur = +sel.value || (q ? sa(q[0])[0] : 1);
  sel.innerHTML = surahOptions(cur);
  $('#dOther').hidden = true;
  $('#dAyahLbl').textContent = x.ayahLbl;
  $('#dAyah').max = SURAH_AYAT[cur - 1];
  $('#dNote').placeholder = x.notePh;
  if (!$('#dSave').dataset.flash) $('#dSave').textContent = x.save;
  const fmtD = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(S.lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  $('#diaryList').innerHTML = list.length
    ? list.map((e) => {
      const sname = e.surah === '0' || !SURAH_AYAT[+e.surah - 1] ? e.other || '—' : sName(+e.surah);
      return `<li class="entry"><div class="entry-top"><strong>${esc(sname)}${SEP()}${num(e.ayah)}</strong><span>${esc(fmtD(e.date))}</span></div>
        ${e.note ? `<p class="entry-note">${esc(e.note)}</p>` : ''}
        <button type="button" class="entry-del" data-id="${e.id}">${esc(diaryArmed === e.id ? x.delSure : x.del)}</button></li>`;
    }).join('')
    : `<li class="entry empty">${esc(x.empty)}</li>`;
}

function renderExtras() { renderSheikhs(); renderDiary(); }

function setupExtras() {
  $('#heartScale').addEventListener('click', (e) => {
    const b = e.target.closest('.hbtn');
    if (!b) return;
    S.heart = { ...(S.heart || {}), [dayKey(sel)]: +b.dataset.v };
    save(); renderStrip(); renderDay();
  });
  $('#heartDiary').addEventListener('click', () => {
    $('#diary').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => $('#dAyah').focus({ preventScroll: true }), 400);
  });
  $('#shList').addEventListener('click', (e) => {
    const b = e.target.closest('.sh-pick');
    if (!b) return;
    S.reciter = S.reciter === b.dataset.id ? '' : b.dataset.id;
    save(); renderSheikhs(); renderDay();
  });
  $('#teacher').addEventListener('input', (e) => { S.teacher = e.target.value; save(); renderDay(); });
  $('#dSurah').addEventListener('change', () => renderDiary());
  $('#diaryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const surah = $('#dSurah').value, ayah = parseInt($('#dAyah').value, 10);
    const max = SURAH_AYAT[+surah - 1] || 286;
    if (!Number.isInteger(ayah) || ayah < 1 || ayah > max) { $('#dAyah').focus(); return; }
    const entry = { id: Date.now().toString(36), date: isoDate(new Date()), surah, other: $('#dOther').value.trim(), ayah, note: $('#dNote').value.trim() };
    S.diary = [entry, ...(S.diary || [])];
    save();
    $('#dAyah').value = ''; $('#dNote').value = ''; $('#dOther').value = '';
    const btn = $('#dSave');
    btn.textContent = X().saved; btn.dataset.flash = '1';
    setTimeout(() => { delete btn.dataset.flash; btn.textContent = X().save; }, 1600);
    renderDiary();
  });
  $('#diaryList').addEventListener('click', (e) => {
    const b = e.target.closest('.entry-del');
    if (!b) return;
    if (diaryArmed === b.dataset.id) { S.diary = (S.diary || []).filter((x) => x.id !== b.dataset.id); diaryArmed = null; save(); }
    else { diaryArmed = b.dataset.id; setTimeout(() => { if (diaryArmed === b.dataset.id) { diaryArmed = null; renderDiary(); } }, 4000); }
    renderDiary();
  });
}
