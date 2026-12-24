#!/usr/bin/env python3
"""Build public/data/tajweed.json: the tajweed rules of every word of the Qur'an (Ḥafṣ).

Input: the phonetic reference ref-v6-45.json of Tilawa (github.com/yazinsai/tilawa, MIT), which marks every sound of
the Tanzil text with its madd type, held nasal, qalqalah and tafkhīm (made with quran-transcript, MIT). This script only
names the rules from those marks and the letters around them, and packs them by word.

    python3 -I tools/build_tajweed.py path/to/ref-v6-45.json public/data/tajweed.json

Output: { "codes": {code: rule}, "ayat": [ "word word …" for each of the 6236 ayat ] }, where each word is a string of
one-letter codes, or "-" for a word with no rule. Words are counted as in the app's own text.
"""
import json
import re
import sys
import unicodedata

CODES = {
    'a': 'madd_tabii', 'b': 'madd_munfasil', 'c': 'madd_muttasil', 'd': 'madd_lazim', 'e': 'madd_aarid', 'f': 'madd_leen',
    'g': 'ghunnah', 'h': 'idgham_ghunnah', 'i': 'idgham_no_ghunnah', 'j': 'idgham_shafawi',
    'k': 'ikhfa', 'l': 'ikhfa_shafawi', 'm': 'iqlab', 'n': 'izhar',
    'q': 'qalqalah', 'r': 'qalqalah_kubra', 't': 'tafkhim',
}
C = {v: k for k, v in CODES.items()}
MADD = {'1': 'madd_tabii', '2': 'madd_munfasil', '3': 'madd_muttasil', '4': 'madd_lazim', '5': 'madd_aarid', '6': 'madd_leen', '7': 'madd_muttasil'}
TANWEEN = '\u064b\u064c\u064d'
HEAVY = set('خصضغطقظ')
THROAT = set('ءهعحغخ')


def letters(w):
    """The base letters of a word with their marks: [(letter, marks), …]"""
    out = []
    for c in w:
        if unicodedata.category(c) == 'Lo' and c != '\u0640':
            out.append([c, ''])
        elif out:
            out[-1][1] += c
    return out


def noon_end(w):
    """How a word ends: 'n' = bare noon, 't' = tanween, 'm' = bare meem, '' = anything else."""
    ls = letters(w)
    if not ls:
        return ''
    if any(c in TANWEEN for c in ls[-1][1]) or (len(ls) > 1 and ls[-1][0] in 'اى' and any(c in TANWEEN for c in ls[-2][1])):
        return 't'
    last, marks = ls[-1]
    vowel = any(c in '\u064e\u064f\u0650\u0651' for c in marks)
    return '' if vowel else 'n' if last == 'ن' else 'm' if last == 'م' else ''


HAUM = 6            # هَآؤُمُ in 69:19, counting words from 0


def rules(a):
    words, p, o, h = a['w'], a['p'], a['o'] + [len(a['p'])], a['holds']
    out = [[] for _ in words]

    def add(i, rule):
        if 0 <= i < len(out) and C[rule] not in out[i]:
            out[i].append(C[rule])

    word_of = []
    for i in range(len(words)):
        word_of += [i] * (o[i + 1] - o[i])
    for k, ph in enumerate(p):
        i = word_of[k]
        first = k == o[i]
        # before a hamzat waṣl the noon or tanween gets a vowel, so nothing merges
        end = noon_end(words[i - 1]) if first and i and not words[i].startswith('ٱ') else ''
        if h['madd'][k] != '0':
            # هَآؤُمُ (69:19) is one word, unlike هَـٰٓؤُلَآءِ, so its madd is muttaṣil
            add(i, 'madd_muttasil' if (a['s'], a['a']) == (69, 19) and h['madd'][k] == '2' and i == HAUM else MADD[h['madd'][k]])
        # ط merging into ت (بَسَطتَ، أَحَطتُ، فَرَّطتُ) keeps its heaviness but has no qalqalah
        if h['qalqalah_ctx'][k] != '0' and not (ph in 'طT' and k + 1 < len(p) and p[k + 1] == 'ت'):
            add(i, 'qalqalah_kubra' if h['qalqalah_ctx'][k] == '2' else 'qalqalah')
        if ph in HEAVY or ph in 'ɫʀ':
            add(i, 'tafkhim')
        if ph == 'ŋ':
            add(i, 'ikhfa')
            if k == o[i + 1] - 1:
                add(i + 1, 'ikhfa')
        elif ph == 'ɱ':
            last = k == o[i + 1] - 1
            src = noon_end(words[i]) if last else ('m' if re.search('م[^\u064e\u064f\u0650\u0651]*ب', words[i]) and not re.search('ن[^\u064e\u064f\u0650\u0651]*ب', words[i]) else 'n')
            add(i, 'ikhfa_shafawi' if src == 'm' else 'iqlab')
            if last:
                add(i + 1, 'ikhfa_shafawi' if src == 'm' else 'iqlab')
        elif h['gem'][k] == '1':
            if first and end in ('n', 't') and ph in 'نميو':
                add(i, 'idgham_ghunnah'); add(i - 1, 'idgham_ghunnah')
            elif first and end in ('n', 't') and ph in 'لɫرʀ':
                add(i, 'idgham_no_ghunnah'); add(i - 1, 'idgham_no_ghunnah')
            elif first and end == 'm' and ph == 'م':
                add(i, 'idgham_shafawi'); add(i - 1, 'idgham_shafawi')
            elif ph in 'نم':
                add(i, 'ghunnah')
        elif ph == 'ن' and k + 1 < len(p) and p[k + 1] in THROAT and h['gem'][k] == '0':
            add(i, 'izhar')
            if word_of[k + 1] != i:
                add(word_of[k + 1], 'izhar')
    return out


def main(src, dst, ours_path='public/data/quran.json'):
    ref = json.load(open(src, encoding='utf-8'))
    ours = json.load(open(ours_path, encoding='utf-8'))
    sk = lambda w: ''.join(c for c in unicodedata.normalize('NFD', w) if unicodedata.category(c) == 'Lo' and c != '\u0640')
    fold = str.maketrans({'ٱ': 'ا', 'ى': 'ي', 'ٰ': '', 'ئ': 'ي', 'ؤ': 'و', 'ة': 'ه', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ء': ''})
    ayat = []
    for a, t in zip(ref['ayahs'], ours):
        r, w = rules(a), t.split()
        if len(w) != len(a['w']):      # line the words up by their letters
            A, B = [sk(x).translate(fold) for x in a['w']], [sk(x).translate(fold) for x in w]
            i = j = 0
            new = []
            while j < len(B):
                if i + 1 < len(A) and A[i] + A[i + 1] == B[j]:
                    new.append(list(dict.fromkeys(r[i] + r[i + 1]))); i += 2; j += 1
                elif j + 1 < len(B) and B[j] + B[j + 1] == A[i]:
                    new += [r[i], []]; i += 1; j += 2
                else:
                    new.append(r[i]); i += 1; j += 1
            assert i == len(A) and len(new) == len(w), (a['s'], a['a'], A, B)
            r = new
        ayat.append(' '.join(''.join(sorted(x)) or '-' for x in r))
    json.dump({'source': 'Tilawa ref-v6-45 (MIT) from the Tanzil text, tanzil.net (CC BY 3.0)', 'codes': CODES, 'ayat': ayat}, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main(*sys.argv[1:])
