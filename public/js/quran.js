// Quarter by Quarter · the Qur'an data (sūrahs, quarters), positions, old-save migration and names
// The app's scripts are plain scripts loaded in order from index.html; they share one scope,
// so a later file can use what an earlier one defines.
'use strict';

// ---------------------------------------------------------------- the Qur'an
// Qur'an data (Ḥafṣ, Madinah muṣḥaf): ayah count per sūrah, sūrah names, and where each of the 240 quarters (rubʿ al-ḥizb) starts,
// as a running ayah number 1–6236 across the whole muṣḥaf. Source: quran-meta (MIT).
const SURAH_AYAT = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const SURAH_EN = ["Al-Fātiḥah","Al-Baqarah","Āl ʿImrān","An-Nisāʾ","Al-Māʾidah","Al-Anʿām","Al-Aʿrāf","Al-Anfāl","At-Tawbah","Yūnus","Hūd","Yūsuf","Ar-Raʿd","Ibrāhīm","Al-Ḥijr","An-Naḥl","Al-Isrāʾ","Al-Kahf","Maryam","Ṭā Hā","Al-Anbiyāʾ","Al-Ḥajj","Al-Muʾminūn","An-Nūr","Al-Furqān","Ash-Shuʿarāʾ","An-Naml","Al-Qaṣaṣ","Al-ʿAnkabūt","Ar-Rūm","Luqmān","As-Sajdah","Al-Aḥzāb","Sabaʾ","Fāṭir","Yā Sīn","Aṣ-Ṣāffāt","Ṣād","Az-Zumar","Ghāfir","Fuṣṣilat","Ash-Shūrā","Az-Zukhruf","Ad-Dukhān","Al-Jāthiyah","Al-Aḥqāf","Muḥammad","Al-Fatḥ","Al-Ḥujurāt","Qāf","Adh-Dhāriyāt","Aṭ-Ṭūr","An-Najm","Al-Qamar","Ar-Raḥmān","Al-Wāqiʿah","Al-Ḥadīd","Al-Mujādilah","Al-Ḥashr","Al-Mumtaḥanah","Aṣ-Ṣaff","Al-Jumuʿah","Al-Munāfiqūn","At-Taghābun","Aṭ-Ṭalāq","At-Taḥrīm","Al-Mulk","Al-Qalam","Al-Ḥāqqah","Al-Maʿārij","Nūḥ","Al-Jinn","Al-Muzzammil","Al-Muddaththir","Al-Qiyāmah","Al-Insān","Al-Mursalāt","An-Nabaʾ","An-Nāziʿāt","ʿAbasa","At-Takwīr","Al-Infiṭār","Al-Muṭaffifīn","Al-Inshiqāq","Al-Burūj","Aṭ-Ṭāriq","Al-Aʿlā","Al-Ghāshiyah","Al-Fajr","Al-Balad","Ash-Shams","Al-Layl","Aḍ-Ḍuḥā","Ash-Sharḥ","At-Tīn","Al-ʿAlaq","Al-Qadr","Al-Bayyinah","Az-Zalzalah","Al-ʿĀdiyāt","Al-Qāriʿah","At-Takāthur","Al-ʿAṣr","Al-Humazah","Al-Fīl","Quraysh","Al-Māʿūn","Al-Kawthar","Al-Kāfirūn","An-Naṣr","Al-Masad","Al-Ikhlāṣ","Al-Falaq","An-Nās"];
const SURAH_AR = ["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
const RUB_HEAD = ["بسم الله الرحمٰن الرحيم","إن الله لا يستحي","أتأمرون الناس بالبر وتنسون","وإذ استسقىٰ موسىٰ لقومه","أفتطمعون أن يؤمنوا لكم","ولقد جاءكم موسىٰ بالبينٰت","ما ننسخ من ءاية","وإذ ابتلىٰ إبرٰهم ربه","سيقول السفهاء من الناس","إن الصفا والمروة من","ليس البر أن تولوا","يسٔلونك عن الأهلة قل","واذكروا الله في أيام","يسٔلونك عن الخمر والميسر","والوٰلدٰت يرضعن أولٰدهن حولين","ألم تر إلى الذين","تلك الرسل فضلنا بعضهم","قول معروف ومغفرة خير","ليس عليك هدىٰهم ولٰكن","وإن كنتم علىٰ سفر","قل أؤنبئكم بخير من","إن الله اصطفىٰ ءادم","فلما أحس عيسىٰ منهم","ومن أهل الكتٰب من","كل الطعام كان حلا","ليسوا سواء من أهل","وسارعوا إلىٰ مغفرة من","إذ تصعدون ولا تلون","يستبشرون بنعمة من الله","لتبلون في أموٰلكم وأنفسكم","يٰأيها الناس اتقوا ربكم","ولكم نصف ما ترك","والمحصنٰت من النساء إلا","واعبدوا الله ولا تشركوا","إن الله يأمركم أن","فليقٰتل في سبيل الله","فما لكم في المنٰفقين","ومن يهاجر في سبيل","لا خير في كثير","يٰأيها الذين ءامنوا كونوا","لا يحب الله الجهر","إنا أوحينا إليك كما","يٰأيها الذين ءامنوا أوفوا","ولقد أخذ الله ميثٰق","واتل عليهم نبأ ابني","يٰأيها الرسول لا يحزنك","يٰأيها الذين ءامنوا لا","يٰأيها الرسول بلغ ما","لتجدن أشد الناس عدٰوة","جعل الله الكعبة البيت","يوم يجمع الله الرسل","وله ما سكن في","إنما يستجيب الذين يسمعون","وعنده مفاتح الغيب لا","وإذ قال إبرٰهيم لأبيه","إن الله فالق الحب","ولو أننا نزلنا إليهم","لهم دار السلٰم عند","وهو الذي أنشأ جنٰت","قل تعالوا أتل ما","المص كتٰب أنزل إليك","يٰبني ءادم خذوا زينتكم","وإذا صرفت أبصٰرهم تلقاء","وإلىٰ عاد أخاهم هودا","قال الملأ الذين استكبروا","وأوحينا إلىٰ موسىٰ أن","ووٰعدنا موسىٰ ثلٰثين ليلة","واكتب لنا في هٰذه","وإذ نتقنا الجبل فوقهم","هو الذي خلقكم من","يسٔلونك عن الأنفال قل","إن شر الدواب عند","واعلموا أنما غنمتم من","وإن جنحوا للسلم فاجنح","براءة من الله ورسوله","أجعلتم سقاية الحاج وعمارة","يٰأيها الذين ءامنوا إن","ولو أرادوا الخروج لأعدوا","إنما الصدقٰت للفقراء والمسٰكين","ومنهم من عٰهد الله","إنما السبيل على الذين","إن الله اشترىٰ من","وما كان المؤمنون لينفروا","ولو يعجل الله للناس","للذين أحسنوا الحسنىٰ وزيادة","ويستنبٔونك أحق هو قل","واتل عليهم نبأ نوح","وجٰوزنا ببني إسرٰءيل البحر","وما من دابة في","مثل الفريقين كالأعمىٰ والأصم","وقال اركبوا فيها بسم","وإلىٰ ثمود أخاهم صٰلحا","وإلىٰ مدين أخاهم شعيبا","وأما الذين سعدوا ففي","لقد كان في يوسف","وقال نسوة في المدينة","وما أبرئ نفسي إن","قالوا إن يسرق فقد","رب قد ءاتيتني من","وإن تعجب فعجب قولهم","أفمن يعلم أنما أنزل","مثل الجنة التي وعد","قالت رسلهم أفي الله","ألم تر إلى الذين","الر تلك ءايٰت الكتٰب","وأن عذابي هو العذاب","أتىٰ أمر الله فلا","وقيل للذين اتقوا ماذا","وقال الله لا تتخذوا","ضرب الله مثلا عبدا","إن الله يأمر بالعدل","يوم تأتي كل نفس","سبحٰن الذي أسرىٰ بعبده","وقضىٰ ربك ألا تعبدوا","قل كونوا حجارة أو","ولقد كرمنا بني ءادم","أولم يروا أن الله","وترى الشمس إذا طلعت","واضرب لهم مثلا رجلين","ما أشهدتهم خلق السمٰوٰت","قال ألم أقل لك","وتركنا بعضهم يومئذ يموج","فحملته فانتبذت به مكانا","فخلف من بعدهم خلف","طه ما أنزلنا عليك","منها خلقنٰكم وفيها نعيدكم","وما أعجلك عن قومك","وعنت الوجوه للحي القيوم","اقترب للناس حسابهم وهم","ومن يقل منهم إني","ولقد ءاتينا إبرٰهيم رشده","وأيوب إذ نادىٰ ربه","يٰأيها الناس اتقوا ربكم","هٰذان خصمان اختصموا في","إن الله يدٰفع عن","ذٰلك ومن عاقب بمثل","قد أفلح المؤمنون","هيهات هيهات لما توعدون","ولو رحمنٰهم وكشفنا ما","سورة أنزلنٰها وفرضنٰها وأنزلنا","يٰأيها الذين ءامنوا لا","الله نور السمٰوٰت والأرض","وأقسموا بالله جهد أيمٰنهم","تبارك الذي نزل الفرقان","وقال الذين لا يرجون","وهو الذي مرج البحرين","طسم تلك ءايٰت الكتٰب","وأوحينا إلىٰ موسىٰ أن","قالوا أنؤمن لك واتبعك","أوفوا الكيل ولا تكونوا","طس تلك ءايٰت القرءان","قال سننظر أصدقت أم","فما كان جواب قومه","وإذا وقع القول عليهم","وحرمنا عليه المراضع من","فلما قضىٰ موسى الأجل","ولقد وصلنا لهم القول","إن قٰرون كان من","الم أحسب الناس أن","فٔامن له لوط وقال","ولا تجٰدلوا أهل الكتٰب","الم غلبت الروم","منيبين إليه واتقوه وأقيموا","الله الذي خلقكم من","ومن يسلم وجهه إلى","قل يتوفىٰكم ملك الموت","يٰأيها النبي اتق الله","قد يعلم الله المعوقين","ومن يقنت منكن لله","ترجي من تشاء منهن","لئن لم ينته المنٰفقون","ولقد ءاتينا داود منا","قل من يرزقكم من","قل إنما أعظكم بوٰحدة","يٰأيها الناس أنتم الفقراء","إن الله يمسك السمٰوٰت","وما أنزلنا علىٰ قومه","ألم أعهد إليكم يٰبني","احشروا الذين ظلموا وأزوٰجهم","وإن من شيعته لإبرٰهيم","فنبذنٰه بالعراء وهو سقيم","وهل أتىٰك نبؤا الخصم","وعندهم قٰصرٰت الطرف أتراب","وإذا مس الإنسٰن ضر","فمن أظلم ممن كذب","قل يٰعبادي الذين أسرفوا","حم تنزيل الكتٰب من","أولم يسيروا في الأرض","ويٰقوم ما لي أدعوكم","قل إني نهيت أن","قل أئنكم لتكفرون بالذي","وقيضنا لهم قرناء فزينوا","إليه يرد علم الساعة","شرع لكم من الدين","ولو بسط الله الرزق","وما كان لبشر أن","قٰل أولو جئتكم بأهدىٰ","ولما ضرب ابن مريم","ولقد فتنا قبلهم قوم","الله الذي سخر لكم","حم تنزيل الكتٰب من","واذكر أخا عاد إذ","أفلم يسيروا في الأرض","يٰأيها الذين ءامنوا أطيعوا","لقد رضي الله عن","يٰأيها الذين ءامنوا لا","قالت الأعراب ءامنا قل","قال قرينه ربنا ما","قال فما خطبكم أيها","ويطوف عليهم غلمان لهم","وكم من ملك في","كذبت قبلهم قوم نوح","الرحمٰن علم القرءان","إذا وقعت الواقعة","فلا أقسم بموٰقع النجوم","ألم يأن للذين ءامنوا","قد سمع الله قول","ألم تر إلى الذين","ألم تر إلى الذين","عسى الله أن يجعل","يسبح لله ما في","وإذا رأيتهم تعجبك أجسامهم","يٰأيها النبي إذا طلقتم","يٰأيها النبي لم تحرم","تبٰرك الذي بيده الملك","ن والقلم وما يسطرون","الحاقة ما الحاقة","إن الإنسٰن خلق هلوعا","قل أوحي إلي أنه","إن ربك يعلم أنك","لا أقسم بيوم القيٰمة","ويطوف عليهم ولدٰن مخلدون","عم يتساءلون عن النبإ","عبس وتولىٰ أن جاءه","إذا السماء انفطرت","إذا السماء انشقت","سبح اسم ربك الأعلى","لا أقسم بهٰذا البلد","ألم نشرح لك صدرك","أفلا يعلم إذا بعثر"];
const RUB_START = [1,33,51,67,82,99,113,131,149,165,184,196,210,226,240,250,260,270,279,290,308,326,345,368,386,406,426,446,464,479,494,505,517,529,551,567,581,593,607,628,641,656,670,681,696,710,720,736,751,766,778,802,825,848,863,884,900,916,930,940,955,985,1001,1019,1042,1071,1096,1110,1125,1143,1161,1182,1201,1221,1236,1254,1269,1281,1295,1310,1328,1346,1357,1375,1390,1417,1435,1454,1479,1497,1514,1534,1557,1581,1603,1626,1649,1673,1697,1712,1726,1742,1760,1778,1803,1852,1902,1931,1952,1976,1991,2012,2030,2052,2079,2099,2128,2157,2172,2191,2215,2239,2272,2309,2349,2403,2431,2459,2484,2512,2534,2566,2596,2614,2633,2655,2674,2709,2748,2792,2812,2826,2844,2856,2876,2908,2933,2984,3043,3113,3160,3186,3215,3241,3264,3281,3303,3328,3341,3366,3386,3410,3440,3463,3491,3514,3534,3551,3564,3584,3593,3616,3630,3652,3675,3701,3733,3765,3810,3871,3933,3991,4022,4066,4090,4111,4134,4154,4174,4199,4227,4243,4265,4285,4299,4323,4349,4382,4431,4485,4511,4531,4555,4578,4601,4613,4626,4657,4706,4759,4810,4855,4902,4980,5054,5091,5105,5118,5137,5157,5178,5192,5218,5230,5242,5272,5324,5394,5448,5495,5552,5610,5673,5759,5830,5885,5949,6024,6091,6155,6237];
// Positions are running ayah numbers (1 = Al-Fātiḥah 1, 6236 = An-Nās 6), so a range can cross sūrahs.
const TOTAL = 6236;
const SURAH_START = [];
{ let g = 1; for (const c of SURAH_AYAT) { SURAH_START.push(g); g += c; } }
const gOf = (s, a) => SURAH_START[s - 1] + a - 1;
const lastLE = (arr, g, hi) => { let lo = 0; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (arr[m] <= g) lo = m; else hi = m - 1; } return lo; };
const sa = (g) => { const i = lastLE(SURAH_START, g, 113); return [i + 1, g - SURAH_START[i] + 1]; }; // → [sūrah, ayah]
const rubRange = (k) => [RUB_START[k], RUB_START[k + 1] - 1];                                     // k = 0…239
const rubOf = (g) => lastLE(RUB_START, g, 239);
const rubExact = (r) => { if (!r) return -1; const k = rubOf(r[0]), x = rubRange(k); return x[0] === r[0] && x[1] === r[1] ? k : -1; };
// k quarters in a row starting at quarter k (cut at the end of the muṣḥaf)
const rubSpan = (k, n) => [RUB_START[k], RUB_START[Math.min(240, k + n)] - 1];
const rubFirst = (r, n) => { if (!r) return -1; const k = rubOf(r[0]), x = rubSpan(k, n); return x[0] === r[0] && x[1] === r[1] ? k : -1; };

// Old saves stored ayah numbers of Āl ʿImrān only; turn them into running positions once.
function migrate(st) {
  if (st.name && !st.names) st.names = namesFrom(st.name);
  if (st.qv !== 2) {
  const g3 = (v) => { const n = parseInt(v, 10); return Number.isInteger(n) && n >= 1 && n <= 200 ? String(gOf(3, n)) : ''; };
  if (st.range) for (const k of ['from', 'to', 's1', 's2', 'h1']) if (st.range[k]) st.range[k] = g3(st.range[k]);
  if (st.recent) for (const k of ['from', 'to']) if (st.recent[k]) st.recent[k] = g3(st.recent[k]);
  if (Array.isArray(st.history)) for (const h of st.history) if (Array.isArray(h.range)) h.range = h.range.map((n) => gOf(3, n));
  st.qv = 2;
  }
  // "Normal / Long (2 weeks)" became a pace: weeks per quarter, or quarters per week
  if (st.weeks === undefined) {
    st.weeks = st.size === 'heavy' ? 2 : 1;
    st.wk = st.hw === 2 ? 2 : 1;
    if (st.range && st.range.h1) st.range.wb = [st.range.h1];
  }
}

// ---- the name, in English and in Arabic. Typing it in one language fills in the other:
// common names come from a list, anything else is spelled letter by letter, and both can be corrected.
const NAME_LIST = [
  ['Mohamed', 'محمد', 'muhammad mohammed mohammad muhammed mohamad'], ['Ahmed', 'أحمد', 'ahmad'], ['Mahmoud', 'محمود', 'mahmud'], ['Mostafa', 'مصطفى', 'mustafa moustafa'],
  ['Ali', 'علي'], ['Omar', 'عمر', 'umar'], ['Amr', 'عمرو'], ['Hassan', 'حسن', 'hasan'], ['Hussein', 'حسين', 'hussain husein'], ['Ibrahim', 'إبراهيم', 'ebrahim'],
  ['Youssef', 'يوسف', 'yousef yusuf yousif joseph'], ['Khaled', 'خالد', 'khalid'], ['Karim', 'كريم', 'kareem'], ['Tarek', 'طارق', 'tariq tarik'], ['Hamza', 'حمزة', 'hamzah'],
  ['Bilal', 'بلال'], ['Adam', 'آدم'], ['Ziad', 'زياد', 'ziyad'], ['Seif', 'سيف', 'saif sayf'], ['Yassin', 'ياسين', 'yasin yaseen'], ['Anas', 'أنس'], ['Osama', 'أسامة', 'usama'],
  ['Hesham', 'هشام', 'hisham'], ['Walid', 'وليد', 'waleed'], ['Sherif', 'شريف', 'sharif'], ['Ayman', 'أيمن'], ['Ashraf', 'أشرف'], ['Tamer', 'تامر'], ['Hany', 'هاني', 'hani'],
  ['Sameh', 'سامح'], ['Saeed', 'سعيد', 'said saied'], ['Samir', 'سمير', 'sameer'], ['Emad', 'عماد', 'imad'], ['Ehab', 'إيهاب', 'ihab'], ['Ismail', 'إسماعيل', 'ismael esmail'],
  ['Moaz', 'معاذ', 'muadh muaz'], ['Zakaria', 'زكريا', 'zakariya zakariyya'], ['Yahya', 'يحيى'], ['Eissa', 'عيسى', 'isa issa'], ['Moussa', 'موسى', 'musa mousa'],
  ['Haroun', 'هارون', 'harun'], ['Suleiman', 'سليمان', 'sulaiman soliman'], ['Dawoud', 'داود', 'dawood dawud'], ['Nouh', 'نوح', 'nuh'], ['Saleh', 'صالح', 'salih'],
  ['Salah', 'صلاح'], ['Gamal', 'جمال', 'jamal'], ['Kamal', 'كمال'], ['Adel', 'عادل', 'adil'], ['Amir', 'أمير', 'ameer'], ['Fady', 'فادي', 'fadi'], ['Ramy', 'رامي', 'rami'],
  ['Mazen', 'مازن', 'mazin'], ['Nader', 'نادر', 'nadir'], ['Hazem', 'حازم', 'hazim'], ['Hatem', 'حاتم', 'hatim'], ['Magdy', 'مجدي', 'majdi magdi'], ['Ramadan', 'رمضان'],
  ['Taha', 'طه'], ['Islam', 'إسلام', 'eslam'], ['Mohanad', 'مهند', 'muhannad mohannad'], ['Badr', 'بدر'], ['Fares', 'فارس', 'faris'], ['Rayan', 'ريان', 'rayyan'],
  ['Hamdy', 'حمدي', 'hamdi'], ['Fathy', 'فتحي', 'fathi'], ['Sayed', 'سيد', 'sayyid'], ['Nasser', 'ناصر', 'nasir naser'], ['Mansour', 'منصور', 'mansur'],
  ['Othman', 'عثمان', 'uthman osman'], ['Hamed', 'حامد', 'hamid'], ['Hamid', 'حميد'], ['Abdo', 'عبده'], ['Abu Bakr', 'أبو بكر', 'abubakr abubakar'], ['Yazan', 'يزن'],
  ['Mariam', 'مريم', 'maryam miriam mary'], ['Fatma', 'فاطمة', 'fatima fatimah'], ['Aisha', 'عائشة', 'aysha aishah'], ['Khadija', 'خديجة', 'khadijah'], ['Zainab', 'زينب', 'zeinab zaynab'],
  ['Sara', 'سارة', 'sarah'], ['Nour', 'نور', 'noor nur'], ['Salma', 'سلمى'], ['Mona', 'منى', 'muna'], ['Huda', 'هدى', 'hoda'], ['Heba', 'هبة', 'hiba'], ['Aya', 'آية', 'ayah'],
  ['Esraa', 'إسراء', 'israa isra'], ['Asmaa', 'أسماء', 'asma'], ['Amina', 'أمينة', 'aminah'], ['Yasmin', 'ياسمين', 'yasmine yasmeen jasmine'], ['Rana', 'رنا'], ['Reem', 'ريم', 'rim'],
  ['Laila', 'ليلى', 'layla leila'], ['Habiba', 'حبيبة'], ['Rahma', 'رحمة'], ['Malak', 'ملك'], ['Jana', 'جنى'], ['Mai', 'مي', 'may'], ['Dina', 'دينا'], ['Eman', 'إيمان', 'iman'],
  ['Nada', 'ندى'], ['Doaa', 'دعاء', 'duaa doa'], ['Shaimaa', 'شيماء', 'shaima'], ['Rania', 'رانيا'], ['Samar', 'سمر'], ['Amal', 'أمل'], ['Hagar', 'هاجر', 'hajar hager'],
  ['Ola', 'علا', 'ula'], ['Walaa', 'ولاء'], ['Sohaila', 'سهيلة', 'suhaila'], ['Menna', 'منة'], ['Basma', 'بسمة'], ['Shahd', 'شهد'], ['Rawan', 'روان'], ['Lina', 'لينا'],
  ['Farida', 'فريدة'], ['Marwa', 'مروة'], ['Hana', 'هناء'], ['Nesma', 'نسمة'], ['Rokaya', 'رقية', 'ruqayya ruqaya'], ['Safiya', 'صفية', 'safia'], ['Hafsa', 'حفصة'],
  ['Sumaya', 'سمية', 'somaya sumayya'], ['Lamia', 'لمياء'], ['Ghada', 'غادة'], ['Nermeen', 'نرمين', 'nermin'], ['Alaa', 'علاء'], ['Diaa', 'ضياء', 'diya'],
  ['Hind', 'هند'], ['Noha', 'نهى', 'nuha'], ['Salwa', 'سلوى'], ['Anwar', 'أنور'], ['Gamila', 'جميلة', 'jamila jamilah'], ['Manar', 'منار'], ['Nahla', 'نهلة'],
  ['Wafaa', 'وفاء'], ['Abeer', 'عبير', 'abir'], ['Soha', 'سها'], ['Sahar', 'سحر'], ['Nabil', 'نبيل', 'nabeel'], ['Wael', 'وائل'], ['Raafat', 'رأفت'], ['Medhat', 'مدحت'],
  ['John', 'جون'], ['Michael', 'مايكل'], ['Peter', 'بيتر'], ['Mark', 'مارك'], ['George', 'جورج'], ['Mina', 'مينا'], ['Maria', 'ماريا'], ['Sophia', 'صوفيا', 'sofia'],
];
// the second half of عبد… names (عبد الرحمن → Abdulrahman)
const ABD = [['الله', 'llah'], ['الرحمن', 'rahman'], ['الرحيم', 'rahim'], ['الحميد', 'hamid'], ['العزيز', 'aziz'], ['الكريم', 'karim'], ['الملك', 'malik'],
  ['القادر', 'qader'], ['الفتاح', 'fattah'], ['الغفار', 'ghaffar'], ['الحليم', 'halim'], ['الباسط', 'basit'], ['الصمد', 'samad'], ['الوهاب', 'wahab'], ['الرزاق', 'razzaq'],
  ['اللطيف', 'latif'], ['المنعم', 'moneim'], ['المجيد', 'majid'], ['الحكيم', 'hakim'], ['السلام', 'salam'], ['العظيم', 'azim'], ['الجبار', 'gabbar'], ['الهادي', 'hadi'],
  ['الناصر', 'naser'], ['الستار', 'sattar'], ['الخالق', 'khaliq'], ['الحي', 'hay'], ['التواب', 'tawab'], ['الشافي', 'shafi'], ['الواحد', 'wahid'], ['الرؤوف', 'raouf'],
  ['الودود', 'wadoud'], ['العليم', 'alim'], ['الرشيد', 'rashid'], ['الجليل', 'galil'], ['العال', 'aal'], ['المطلب', 'muttalib'], ['الغني', 'ghani'], ['المحسن', 'mohsen']];
const isArabic = (x) => /[؀-ۿ]/.test(x);
const normAr = (w) => w.replace(/[ً-ٰٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const NAME_AR = new Map(), NAME_EN = new Map();
for (const [en, ar, alt] of NAME_LIST) {
  if (!NAME_AR.has(normAr(ar))) NAME_AR.set(normAr(ar), en);
  for (const k of [en, ...(alt ? alt.split(' ') : [])]) { const kk = k.toLowerCase().replace(/\s+/g, ''); if (!NAME_EN.has(kk)) NAME_EN.set(kk, ar); }
}
function arWordToEn(w) {
  const known = NAME_AR.get(normAr(w));
  if (known) return known;
  const m = { 'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'a', 'ء': '', 'ئ': 'e', 'ؤ': 'o', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'g', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z',
    'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n',
    'ه': 'h', 'ة': 'a', 'و': 'o', 'ي': 'y', 'ى': 'a' };
  const ch = [...w.replace(/[ً-ٰٟـ]/g, '')];
  let out = '';
  ch.forEach((c, i) => {
    let v = m[c] ?? '';
    if (c === 'ي') v = i === 0 || 'اوي'.includes(ch[i + 1] || '') ? 'y' : 'i';
    if (c === 'و') v = i === 0 ? 'w' : 'ou';
    if (c === 'ع' && i > 0 && /[aeiou]$/.test(out)) v = '';
    const vowel = /^[aeiou]/.test(v), prevVowel = /[aeiou]$/.test(out);
    // a short vowel is not written in Arabic: put an "a" between two consonants inside the word
    if (out && !vowel && !prevVowel && v && i < ch.length - 1 && i > 0) out += 'a';
    out += v;
  });
  return cap(out.replace(/aa+/g, 'a').replace(/(.)\1\1+/g, '$1$1'));
}
function enWordToAr(w) {
  const lw = w.toLowerCase();
  const known = NAME_EN.get(lw);
  if (known) return known;
  let out = '', i = 0;
  const two = { sh: 'ش', kh: 'خ', th: 'ث', gh: 'غ', ch: 'تش', ph: 'ف', ou: 'و', oo: 'و', ee: 'ي', ei: 'ي', ai: 'اي', ay: 'اي', aa: 'ا', ck: 'ك' };
  const one = { b: 'ب', c: 'ك', d: 'د', f: 'ف', g: 'ج', h: 'ه', j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', p: 'ب', q: 'ق', r: 'ر', s: 'س', t: 'ت', v: 'ف', w: 'و',
    x: 'كس', y: 'ي', z: 'ز', a: 'ا', e: 'ي', i: 'ي', o: 'و', u: 'و' };
  while (i < lw.length) {
    const d = lw.slice(i, i + 2), c = lw[i];
    if (i === 0 && 'aeiou'.includes(c)) { out += c === 'a' ? 'أ' : c === 'o' || c === 'u' ? 'أو' : 'إ'; i += two[d] && 'aeiou'.includes(d[1]) ? 2 : 1; continue; }
    if (two[d]) { out += two[d]; i += 2; continue; }
    if (c === lw[i - 1] && !'aeiou'.includes(c)) { i += 1; continue; }          // double letters: once
    if (c === 'e' && i === lw.length - 1 && i > 1) { i += 1; continue; }         // silent final e
    if (c === 'h' && i === lw.length - 1 && lw[i - 1] === 'a') { out = out.replace(/ا$/, '') + 'ة'; i += 1; continue; }
    out += one[c] || ''; i += 1;
  }
  return out;
}
function translateName(name, to) {
  const n = name.trim();
  if (!n || isArabic(n) === (to === 'ar')) return n;
  if (to === 'en') {
    const words = n.replace(/عبد\s*ال/g, 'عبد ال').split(/\s+/), out = [];
    for (let i = 0; i < words.length; i++) {
      if (words[i] === 'عبد' && words[i + 1]) {
        const hit = ABD.find(([a]) => a === words[i + 1]);
        const tail = hit ? hit[1] : arWordToEn(words[i + 1].replace(/^ال/, '')).toLowerCase();
        out.push(tail === 'llah' ? 'Abdullah' : 'Abdul' + tail);
        i += 1;
      } else out.push(arWordToEn(words[i]));
    }
    return out.join(' ');
  }
  // "Abdul Hamid", "Abd El-Hamid", "Abdel Hamid" → one word
  return n.replace(/\babd\s*(?:u|e|a)?l?[\s-]+(?:el[\s-]+)?(?=[a-z])/gi, 'Abdul').split(/\s+/).map((w) => {
    const m = w.match(/^abd(?:u|e)?l?[- ]?(.+)$/i);
    if (m && !NAME_EN.has(w.toLowerCase())) {
      const rest = m[1].toLowerCase().replace(/^l+/, '');
      const hit = ABD.find(([, e]) => e.replace(/^l+/, '') === rest);
      return 'عبد ' + (hit ? hit[0] : 'ال' + enWordToAr(rest));
    }
    return enWordToAr(w);
  }).join(' ');
}
// the name as entered: S.names = { en, ar }; older saves only have S.name
function namesFrom(typed) {
  const n = (typed || '').trim().slice(0, 30);
  if (!n) return { en: '', ar: '' };
  return isArabic(n) ? { ar: n, en: translateName(n, 'en') } : { en: n, ar: translateName(n, 'ar') };
}
const myName = () => { const n = S.names || {}; return (n[S.lang] || n.en || n.ar || S.name || '').trim(); };
