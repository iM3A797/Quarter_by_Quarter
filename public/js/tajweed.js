// Quarter by Quarter · the tajwīd rules by name (Ḥafṣ ʿan ʿĀṣim, by the way of ash-Shāṭibiyyah)
// The letters are the codes in /data/tajweed.json (tools/build_tajweed.py).
'use strict';

const TJ_TXT = {
  en: {
    a: ['Natural madd', 'Held for two counts.'],
    b: ['Separated madd (munfaṣil)', 'A madd letter at the end of a word and a hamzah at the start of the next: four or five counts.'],
    c: ['Connected madd (muttaṣil)', 'A madd letter and a hamzah in the same word: always four or five counts.'],
    d: ['Necessary madd (lāzim)', 'A madd letter before a permanent sukūn: six counts.'],
    e: ['Madd before a stop (ʿāriḍ)', 'When you stop on the word: two, four or six counts.'],
    f: ['Leen madd', 'A wāw or yāʾ with sukūn after a fatḥah, when you stop on the word: two, four or six counts.'],
    g: ['Ghunnah', 'A nūn or mīm with shaddah: a nasal sound for two counts.'],
    h: ['Idghām with ghunnah', 'A nūn sākinah or tanwīn before ي ن م و: merged, with a nasal sound for two counts.'],
    i: ['Idghām without ghunnah', 'A nūn sākinah or tanwīn before ل or ر: merged completely, with no nasal sound.'],
    j: ['Idghām of the lips (shafawī)', 'A mīm sākinah before a mīm: merged, with a nasal sound for two counts.'],
    k: ['Ikhfāʾ', 'A nūn sākinah or tanwīn before one of the fifteen ikhfāʾ letters: hidden, with a nasal sound for two counts.'],
    l: ['Ikhfāʾ of the lips (shafawī)', 'A mīm sākinah before ب: hidden, with a nasal sound for two counts.'],
    m: ['Iqlāb', 'A nūn sākinah or tanwīn before ب: turned into a hidden mīm, with a nasal sound for two counts.'],
    n: ['Iẓhār', 'A nūn sākinah or tanwīn before a throat letter (ء هـ ع ح غ خ): said clearly, with no lengthened nasal sound.'],
    q: ['Qalqalah', 'One of ق ط ب ج د with sukūn: said with a light echo.'],
    r: ['Strong qalqalah', 'Stopping on one of ق ط ب ج د: the echo is clearer.'],
    t: ['Heavy letter (tafkhīm)', 'One of خ ص ض غ ط ق ظ, or a heavy rāʾ or lām: said with a full, heavy sound.'],
  },
  ar: {
    a: ['مد طبيعي', 'يُمد بمقدار حركتين.'],
    b: ['مد منفصل', 'حرف مد في آخر الكلمة وبعده همزة في أول الكلمة التالية: يُمد أربع حركات أو خمسًا.'],
    c: ['مد متصل', 'حرف مد وبعده همزة في الكلمة نفسها: يُمد وجوبًا أربع حركات أو خمسًا.'],
    d: ['مد لازم', 'حرف مد وبعده سكون أصلي: يُمد ست حركات.'],
    e: ['مد عارض للسكون', 'عند الوقف على الكلمة: يُمد حركتين أو أربعًا أو ستًا.'],
    f: ['مد لين', 'واو أو ياء ساكنة قبلها فتحة، عند الوقف على الكلمة: تُمد حركتين أو أربعًا أو ستًا.'],
    g: ['غنة', 'نون أو ميم مشددة: تُغن بمقدار حركتين.'],
    h: ['إدغام بغنة', 'نون ساكنة أو تنوين وبعدها حرف من (ينمو): تُدغم مع غنة بمقدار حركتين.'],
    i: ['إدغام بغير غنة', 'نون ساكنة أو تنوين وبعدها لام أو راء: تُدغم إدغامًا كاملًا بلا غنة.'],
    j: ['إدغام شفوي', 'ميم ساكنة وبعدها ميم: تُدغمان مع غنة بمقدار حركتين.'],
    k: ['إخفاء حقيقي', 'نون ساكنة أو تنوين وبعدها حرف من حروف الإخفاء الخمسة عشر: تُخفى مع غنة بمقدار حركتين.'],
    l: ['إخفاء شفوي', 'ميم ساكنة وبعدها باء: تُخفى مع غنة بمقدار حركتين.'],
    m: ['إقلاب', 'نون ساكنة أو تنوين وبعدها باء: تُقلب ميمًا مخفاة مع غنة بمقدار حركتين.'],
    n: ['إظهار حلقي', 'نون ساكنة أو تنوين وبعدها حرف حلقي (ء هـ ع ح غ خ): تُنطق واضحة بلا إطالة للغنة.'],
    q: ['قلقلة صغرى', 'حرف من (قطب جد) ساكن في وسط الكلام: يُنطق بنبرة خفيفة.'],
    r: ['قلقلة كبرى', 'الوقف على حرف من (قطب جد): تكون النبرة أوضح.'],
    t: ['تفخيم', 'حرف من (خص ضغط قظ)، أو راء أو لام مفخمة: يُنطق غليظًا.'],
  },
};
// colours: madd, nasal sounds, merging, qalqalah. The natural madd, iẓhār and tafkhīm are everywhere, so they are not coloured.
const TJ_GROUP = { b: 'madd', c: 'madd', d: 'madd', e: 'madd', f: 'madd', g: 'nasal', h: 'nasal', j: 'nasal', k: 'nasal', l: 'nasal', m: 'nasal', i: 'merge', q: 'qalq', r: 'qalq' };
const tjShown = (codes) => [...(codes || '')].filter((c) => TJ_GROUP[c]).join('');
