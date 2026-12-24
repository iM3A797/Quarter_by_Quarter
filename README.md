# Quarter by Quarter

A weekly plan for memorizing one quarter (rubʿ) of the Qur'an at a time, with daily review. English / Arabic, installable as a PWA, works offline.

## How it works

- **`public/index.html`** — the page's structure. Progress is kept in `localStorage`.
- **`public/css/app.css`** — all the styling (light and dark).
- **`public/js/`** — the app, as plain scripts loaded in this order (they share one scope, so a later file can use what an earlier one defines):
  `strings.js` (interface text, English and Arabic) → `quran.js` (sūrahs, quarters, positions, old-save migration, names) →
  `plan.js` (state, dates, pace, the weekly plan) → `extras.js` (quotes, reward, sheikhs and player, diary) →
  `keep.js` (name, week card, backup, history) → `render.js` (drawing the page) → `events.js` (buttons and fields) →
  `v2.js` (setup, map, streak, calendar, quizzes) → `share.js` (sharing, install steps) →
  `tajweed.js` (rule names) → `judge.js` (comparing what was heard with the ayat) →
  `hear.js` and `hear-worker.js` (the listening model, on the user's device) → `recite.js` (recording a recitation and showing the result; `rec-core.js` and `rec-worklet.js` turn the microphone into 16 kHz sound) → `pages.js` (the five pages) → `main.js` (start-up) → `update.js` (new versions). `sync.js` is an ES module: Google sign-in,
  cloud sync, halaqa and Qur'an buddy.
- **`public/data/quran.json`** — the Qur'an text for the quizzes (see `public/data/README.md`).
- **Cloud sync (optional)** — "Save my progress with Google" signs in with Firebase Auth and mirrors progress to Firestore at `users/{uid}`. Config is read from `/__/firebase/init.json`, which only Firebase Hosting serves, so on any other host the app silently stays local-only.
- **Whole Qur'an** — positions are stored as running ayah numbers (1–6236), so a quarter can be any of the 240 standard quarters (rubʿ al-ḥizb) or any custom range, even across sūrahs. Old saves (Āl ʿImrān ayah numbers) are converted automatically on load.
- **`public/fonts/`** — a copy of Amiri (Arabic letters only) with the tanween marks drawn slightly lower; licence in `OFL.txt`.
- **`public/sw.js`** — network-first service worker with a cache fallback for offline use. Bump `C='qbq-vN'` when you want to force old caches out.
- **`firestore.rules`** — each user can only read/write their own document.
- **`firebase.json` / `.firebaserc`** — Hosting config for the `quarter-by-quarter` Firebase project.

## Test site (staging)

New versions go to the `staging` branch first. Every push there deploys to a Firebase preview channel named
`staging` (its address, `quarter-by-quarter--staging-….web.app`, is printed in the GitHub Actions run). The test
site keeps its cloud data in `staging_users`, apart from the real users. When a version is good, merge `staging`
into `main` to publish it. For Google sign-in on the test site, add its address under Firebase console →
Authentication → Settings → Authorized domains.

Before any deploy, `tests/smoke.mjs` opens the app in a headless browser (English and Arabic, phone size) and stops
the deploy on any failure. `tests/update.mjs` checks that an app left open picks up a new version; `tests/recite.mjs` and
`tests/resampler.test.mjs` record through a simulated microphone; `tests/judge.test.mjs` measures the judging of a recitation on 159 real learners
and on planted mistakes. `tests/rules.test.mjs` and `tests/buddies.e2e.mjs` run in the Firestore emulator: the security
rules, and several people using buddies and a halaqa together in real browsers. Run it locally with `node tests/smoke.mjs` (needs `playwright`).

## Deploying

Pushing to `main` deploys automatically via GitHub Actions (`.github/workflows/deploy.yml`):

| Event | What happens |
|---|---|
| Push to `main` | Smoke test, then the live site + Firestore rules |
| Push to `staging` | Smoke test, then the test site (preview channel `staging`) + Firestore rules |
| Manual (Actions tab → Run workflow) | Same as push to `main` |

### One-time setup

GitHub needs a key to deploy to Firebase:

1. Google Cloud Console → IAM & Admin → Service accounts (project `quarter-by-quarter`) → **Create service account** named `github-deploy`, with roles **Firebase Admin**, **API Keys Viewer**, **Service Usage Consumer**.
2. Open it → **Keys** → **Add key** → **JSON** → a file downloads.
3. GitHub repo → Settings → Secrets and variables → Actions → **New repository secret** named `FIREBASE_SERVICE_ACCOUNT_QUARTER_BY_QUARTER`, value = the whole JSON file. Then delete the downloaded file.

### Manual deploy

```bash
npx firebase-tools deploy --project quarter-by-quarter
```

### Local preview

```bash
npx firebase-tools emulators:start --only hosting
```

## Checking a recitation

A recording is checked on the user's own device; it is never uploaded. The first check downloads, once, about 133 MB: the
[Quran Muaalem](https://github.com/obadx/quran-muaalem) listening model from Hugging Face and Google's LiteRT.js runtime from
jsDelivr. Both are pinned to exact files whose SHA-256 is checked before use (`public/js/hear-worker.js`).

The model is under the Quran Muaalem License 1.0 (`public/licenses/quran-muaalem.txt`). It allows this use as long as the app
always shows the AI notice (in every language of the app, and in Arabic), carries no advertisements, and gives people who
can't pay a free way to use the feature. Keep those three if you change this feature.
