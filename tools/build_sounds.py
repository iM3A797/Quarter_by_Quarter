#!/usr/bin/env python3
"""Build public/data/sounds.json: how every word of the Qur'an sounds (Ḥafṣ), for judging a recitation.

Input: the phonetic reference ref-v6-45.json of Tilawa (github.com/yazinsai/tilawa, MIT; from the Tanzil text, phonetized
with quran-transcript, MIT). Output: one string for each of the 6236 ayat, its words separated by spaces, written in the
letters that the Quran Muaalem model hears. A doubled letter is written twice. A letter that carries a tajwīd rule is
followed by the rule's code from tools/build_tajweed.py (اb = separated madd, نg = ghunnah, ںk = ikhfāʾ, بq = qalqalah …).

    python3 -I tools/build_sounds.py path/to/ref-v6-45.json public/data/sounds.json
"""
import importlib.util
import json
import os
import sys

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('build_tajweed', os.path.join(here, 'build_tajweed.py'))
tj = importlib.util.module_from_spec(spec); spec.loader.exec_module(tj)

SHORT = {'a': 'َ', 'i': 'ِ', 'u': 'ُ'}
LONG = {'ā': ('َ', 'ا'), 'ī': ('ِ', 'ۦ'), 'ū': ('ُ', 'ۥ')}
PLAIN = {'ɫ': 'ل', 'ʀ': 'ر', 'ŋ': 'ں', 'ɱ': '۾', 'Q': 'ق', 'T': 'ط', 'B': 'ب', 'J': 'ج', 'D': 'د'}
MADD = {'1': 'a', '2': 'b', '3': 'c', '4': 'd', '5': 'e', '6': 'f', '7': 'c'}


def sounds(a):
    words, p, h = a['w'], a['p'], a['holds']
    o = a['o'] + [len(p)]
    out = []
    for i in range(len(words)):
        s = ''
        for k in range(o[i], o[i + 1]):
            ph, gem, held, madd = p[k], h['gem'][k] == '1', h['nasal'][k] == '1', h['madd'][k]
            if ph in SHORT:
                s += SHORT[ph]; continue
            if ph in LONG:
                v, m = LONG[ph]
                code = MADD.get(madd, 'a')
                if (a['s'], a['a'], i) == (69, 19, tj.HAUM) and code == 'b':
                    code = 'c'
                s += v + m + code; continue
            c = PLAIN.get(ph, ph)
            # the first sound of a word, after a word that ends in noon, tanween or meem
            end = tj.noon_end(words[i - 1]) if k == o[i] and i and not words[i].startswith('ٱ') else ''
            code = ''
            if ph == 'ŋ':
                code = 'k'
            elif ph == 'ɱ':
                last = k == o[i + 1] - 1
                src = tj.noon_end(words[i]) if last else ('m' if tj.re.search('م[^\u064e\u064f\u0650\u0651]*ب', words[i]) and not tj.re.search('ن[^\u064e\u064f\u0650\u0651]*ب', words[i]) else 'n')
                code = 'l' if src == 'm' else 'm'
            elif held or (gem and c in 'نم'):
                code = 'h' if end in ('n', 't') and c in 'نميو' else 'j' if end == 'm' and c == 'م' else 'g'
            elif h['qalqalah_ctx'][k] != '0' and not (ph in 'طT' and k + 1 < len(p) and p[k + 1] == 'ت'):
                code = 'r' if h['qalqalah_ctx'][k] == '2' else 'q'
            elif madd == '6':
                code = 'f'
            s += c * (2 if gem else 1) + code
        out.append(s)
    return out


def main(src, dst, ours_path='public/data/quran.json'):
    ref = json.load(open(src, encoding='utf-8'))
    ours = json.load(open(ours_path, encoding='utf-8'))
    ayat = []
    for a, t in zip(ref['ayahs'], ours):
        s, n = sounds(a), len(t.split())
        # six ayat are divided into words differently in our text; "+" joins what is one word in ours
        if n != len(s):
            s = SPECIAL[(a['s'], a['a'])](s)
        assert len(s) == n and all(s), (a['s'], a['a'], n, s)
        ayat.append(' '.join(s))
    json.dump({'source': 'Tilawa ref-v6-45 (MIT) from the Tanzil text, tanzil.net (CC BY 3.0)', 'ayat': ayat}, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


join = lambda i: (lambda s: s[:i] + [s[i] + s[i + 1]] + s[i + 2:])
SPECIAL = {}
if __name__ == '__main__':
    # find the joined word by the letters of both texts; 2:72 is the one ayah where ours splits a word
    ref = json.load(open(sys.argv[1], encoding='utf-8'))['ayahs']
    ours = json.load(open('public/data/quran.json', encoding='utf-8'))
    for a, t in zip(ref, ours):
        w = t.split()
        if len(w) == len(a['w']) - 1:
            A, B = [len(tj.letters(x)) for x in a['w']], [len(tj.letters(x)) for x in w]
            i = next(k for k in range(len(B)) if k + 1 < len(A) and A[k] != B[k])
            SPECIAL[(a['s'], a['a'])] = join(i)
        elif len(w) == len(a['w']) + 1:
            SPECIAL[(a['s'], a['a'])] = lambda s: s[:3] + [s[3][:s[3].index('ءت')], s[3][s[3].index('ءت'):]] + s[4:]
    main(*sys.argv[1:])
