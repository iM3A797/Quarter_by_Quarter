# Checking a recitation: how it works and how good it is

The user records a passage from memory; the app says which words were left out or changed, which ayat were skipped, and
where some tajwīd rules were missed. Everything happens on the user's device.

## The parts

| Part | File |
|---|---|
| Microphone → 16 kHz sound, written to the device every five seconds | `rec-core.js`, `rec-worklet.js`, `recite.js` |
| Sound → what was heard, letter by letter with its length (the Quran Muaalem model, in a background worker) | `hear.js`, `hear-worker.js` |
| How every word of the Qur'an should sound, and its rules | `data/sounds.json`, `data/tajweed.json` (built by `tools/`) |
| Comparing the two | `judge.js` |
| Marks on the ayat, the reader's voice at a word, the sheikh, removing a mark | `recite.js` |

## What it says, and what it leaves unsaid

A wrong "you made a mistake" about the Qur'an is worse than a missed one, so a kind of note is shown only where it was
measured to be right almost every time.

- **Shown:** words left out or changed, also for a word that only sounds alike (تَنۡهَرۡ for تَقۡهَرۡ); skipped ayat; a short vowel that clearly became another; madd before a hamzah read too short, ghunnah cut short, ikhfāʾ, iqlāb and
  qalqalah left out.
- **Not shown:** natural madd (right only 22% of the time on learners), how a letter is articulated (ص for س, a lisp), shaddah and sukūn,
  and vowels after a throat letter (ع غ ح خ pull the vowel after them, and the model hears it as another).
  The app says so and sends the reader to a teacher.
- A reader who shortens the separated madd in every place reads by a known way of Ḥafṣ, so nothing is marked.
- The first and last word of a recording are often cut, so they are never called wrong.
- Who records only a part leaves half a word at the edge, and it may match a word far away. One or two words alone, far from the
  rest, are ignored, so unread ayat are not called skipped.
- Words that sound alike differ by one letter, and in correct recitation the model hears another letter in 1.4% of the words. So
  the listener also reports how sure it was of each letter and how likely it found the others. A word is called changed when
  it was sure of another letter and sure that the right one wasn't there; in correct recitation that never happened. In a
  recording with many unsure letters (noise, echo) two such letters are needed.

## Measurements (December 2026)

Real sound: 18 reciters from everyayah.com, the passages and mistakes put together from word timings of Quran.com. "Left out" and
"changed" words were cut out of, or replaced in, the sound itself.

| | Quran Muaalem + `judge.js` | Tilawa 3.0 | Tilawa 2.5 |
|---|---|---|---|
| Correct recitation, 61 minutes, 2631 words: words wrongly marked | **0** | 1 | 1 |
| Same: notes on rules and vowels | **9** | 64 | 99 |
| Words left out, found | **38 of 40** | 32 | 33 |
| Words changed, found | **41 of 43** | 26 | 32 |
| Words changed for one that sounds alike, found | **252 of 320** (before version 2.3.4: 27) | | |
| Ayat skipped, found | **28 of 28** | 28 | 28 |
| A vowel changed, found | **15 of 20** | 16 | 13 |

Words that sound alike were swapped within one sūrah and one reciter's own recordings (8 reciters, 82 minutes). In the 47 clear
recordings 214 of 235 were found; in the 17 unclear ones 38 of 85. What was said instead is named exactly 9 times in 10. What
still passes: a dropped hamzah or hāʾ (إِنَّا for إِنَّهَا), because the model drops those in correct recitation too, and most of the
small words joined to a word (وَنَحۡنُ for نَحۡنُ) when they are not heard clearly. None of the 4048 other words was marked.

Pieces of correct recitation that begin and end anywhere, as when the button is pressed late (84 pieces, 1330 words): 1 word
wrongly marked. Held against another passage of the Qur'an, none of 270 recordings was accepted as that passage, and none was
refused against its own.

Through a simulated poor phone (narrow band, echo, noise, heavy compression) it is 0 wrongly marked words, 37 of 40, 40 of 43
and 28 of 28.

Real learners: 159 people from 5 to 68 years old reciting part of 5:109, against what experts wrote down
([qdat_bench](https://huggingface.co/datasets/obadx/qdat_bench)). `tests/judge.test.mjs` repeats this on every change.

| | Right when it is said | Found |
|---|---|---|
| Words wrongly marked | 0 of 1272 | |
| Separated madd too short | 34 of 35 | 87% |
| Ghunnah cut short | 22 of 22 | 79% |
| Ikhfāʾ left out | 44 of 44 | 92% |
| Qalqalah left out | 24 of 25 | 47% |

Those are the model's published results. The app's own listener on the same 159 recordings: no word wrongly marked, 117 of 118
rule notes right, and one vowel wrongly questioned.

## Limits

- Only Ḥafṣ ʿan ʿĀṣim. Fast recitation (ḥadr) was not measured.
- The rules were measured on learners in one ayah only. Iqlāb, connected and necessary madd were not measured on learners at all.
- Speed on real phones is not measured yet (opinions sent from the app include it). On a desktop processor with one thread it
  takes a sixth to a quarter of the recording's length: a whole quarter of 8.8 minutes (335 words, all heard right) took about
  two minutes.
- The browser page needs up to about 630 MB of memory while checking. A phone that can't give that may close the app; the
  recording is kept, and the next opening explains what happened.

## Opinions from users

The feature is marked "experimental". Under a result, a signed-in user can say whether it was right and add a few words. That
is stored in the Firestore collection `feedback` (`staging_feedback` for the test site) with their account's id, the app's
version and language, the device (kind, system, memory), how long the recording, the download and the check took, how many
places were marked, and the kinds of those that were removed ("this was right"): never the recording or the ayat. The removed
kinds are what to look at first: they say which judgments users find wrong. An iPhone does not tell its model, only its iOS
version; most Android phones tell both. Nobody can read it from the app; the owner reads it in the
[Firebase console](https://console.firebase.google.com/project/quarter-by-quarter/firestore/data/~2Ffeedback).

They can also be read from a terminal, by someone who can write to this repository: `node tools/read-feedback.mjs [days]`. It starts
the "Read feedback" workflow, which uses the Firebase key that GitHub already holds. The repository and its logs are public, so the
workflow prints the opinions encrypted for a key made for that one reading, and replaces accounts by a short code.
