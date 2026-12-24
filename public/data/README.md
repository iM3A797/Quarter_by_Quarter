# quran.json

The Qur'an text (Ḥafṣ, Uthmani script) as 6236 strings, one per ayah in muṣḥaf order, used by the quizzes.

Source: [risan/quran-json](https://github.com/risan/quran-json) v3.1.2 (text from [The Noble Qur'an Encyclopedia](https://quranenc.com)),
licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Changes: the ۞ quarter sign and stand-alone
symbols without letters were removed; the text is otherwise unchanged.

- `tajweed.json` (the tajwid rules of every word) and `sounds.json` (how every word sounds) are built by
  `tools/build_tajweed.py` and `tools/build_sounds.py` from the phonetic reference `ref-v6-45` of
  [Tilawa](https://github.com/yazinsai/tilawa) (MIT License, Copyright (c) 2026 yazinsai), which is made from the
  Uthmani text of the [Tanzil Project](https://tanzil.net) (CC BY 3.0) with
  [quran-transcript](https://github.com/obadx/quran-transcript) (MIT License).
