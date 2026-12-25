// Qur'an buddies and halaqa end to end: several people, each in their own browser, against the Firestore emulator with the
// real security rules. Google sign-in is replaced by a fixed test user; everything else is the app and the Firebase SDK.
//   npx firebase emulators:exec --project demo-qbq --only firestore "node tests/buddies.e2e.mjs"
// (needs playwright with its Chromium, firebase-tools, Java, and firebase@11.0.2 installed as firebase11)
import { chromium } from 'playwright';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const sdkDir = dirname(createRequire(pathToFileURL(join(process.cwd(), 'x.js'))).resolve('firebase11/package.json'));
const type = (p) => (p.endsWith('.html') ? 'text/html' : p.endsWith('.json') ? 'application/json' : p.endsWith('.woff2') ? 'font/woff2' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'application/octet-stream');
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };

const authStub = (uid, name) => `
  export const browserLocalPersistence = {};
  export const getAuth = () => ({}); export const setPersistence = async () => {}; export const getRedirectResult = async () => null;
  export const signOut = async () => {}; export class GoogleAuthProvider { setCustomParameters() {} }
  export const onAuthStateChanged = (a, cb) => setTimeout(() => cb({ uid: '${uid}', email: '${uid}@example.com', displayName: '${name}' }), 0);`;
// the real Firestore SDK, pointed at the emulator and signed in as the test user
const storeWrap = (uid) => `
  export * from './firebase-firestore-real.js';
  import * as F from './firebase-firestore-real.js';
  const go = (db) => { F.connectFirestoreEmulator(db, '127.0.0.1', 8080, { mockUserToken: { sub: '${uid}', user_id: '${uid}' } }); return db; };
  export const initializeFirestore = (app, s) => go(F.initializeFirestore(app, {}));
  export const getFirestore = (app) => go(F.getFirestore(app));`;

const browser = await chromium.launch({ args: ['--disable-features=LocalNetworkAccessChecks'] }); // the emulator is on this machine
const RUN = Date.now().toString(36);                         // fresh accounts every run
async function person(who, name, url = 'http://localhost/', state = {}) {
  const uid = who + RUN;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-US' });
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url());
    const js = (body) => route.fulfill({ status: 200, body, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
    if (u.port === '8080') return route.continue();
    if (u.hostname === 'www.gstatic.com') {
      const f = u.pathname.split('/').pop();
      if (f === 'firebase-auth.js') return js(authStub(uid, name));
      if (f === 'firebase-firestore.js') return js(storeWrap(uid));
      return js(readFileSync(join(sdkDir, f.replace('-real', ''))));
    }
    if (u.hostname !== 'localhost') return route.abort();
    if (u.pathname === '/__/firebase/init.json') return route.fulfill({ status: 200, body: '{"projectId":"demo-qbq","apiKey":"x"}', contentType: 'application/json' });
    const p = join(root, u.pathname === '/' ? 'index.html' : u.pathname);
    return existsSync(p) ? route.fulfill({ status: 200, body: readFileSync(p), contentType: type(p) }) : route.fulfill({ status: 404, body: '' });
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e)));
  page.on('dialog', (d) => { page.errors.push('dialog: ' + d.message()); d.dismiss(); });
  const st = { lang: 'en', qv: 2, weeks: 1, onboarded: true, name, names: { en: name, ar: '' }, range: { from: '386', to: '405' }, ...state };
  await page.addInitScript((st) => { if (!localStorage.seeded) { localStorage.setItem('rub-by-rub.v1', JSON.stringify(st)); localStorage.seeded = 1; } }, st);
  await page.goto(url);
  await page.click('#tabs [data-p="more"]').catch(() => {});
  await page.waitForSelector('#bdBody button, #bdBody .hint');
  return page;
}
const sees = (page, sel, text) => page.waitForFunction(([sel, text]) => [...document.querySelectorAll(sel)].some((e) => e.textContent.includes(text)), [sel, text], { timeout: 8000 }).then(() => true, () => false);
const names = (page) => page.$$eval('#bdBody .hq-m strong', (e) => e.map((x) => x.textContent).sort().join(','));
const invite = async (page) => { const n = await page.locator('#bdBody .hq-link input').count(); await page.click('[data-bd="invite"]'); await page.waitForFunction((n) => document.querySelectorAll('#bdBody .hq-link input').length > n, n); return page.locator('#bdBody .hq-link input').last().inputValue(); };

const mo = await person('mo', 'Mo');
const l1 = await invite(mo), l2 = await invite(mo);
check(l1 !== l2, 'two open invitations, each with its own link');
const [ali, sara] = await Promise.all([person('ali', 'Ali', l1), person('sara', 'Sara', l2)]);
check(await sees(ali, '#bdBody', 'Mo invited you') && await sees(sara, '#bdBody', 'Mo invited you'), 'each friend sees who invited them');
await Promise.all([ali.click('[data-bd="accept"]'), sara.click('[data-bd="accept"]')]);
await sees(mo, '#bdBody strong', 'Ali'); await sees(mo, '#bdBody strong', 'Sara');
check(await names(mo) === 'Ali,Sara', 'Mo has two buddies at once');
await sees(ali, '#bdBody strong', 'Mo'); await sees(sara, '#bdBody strong', 'Mo');
check(await names(ali) === 'Mo' && await names(sara) === 'Mo', 'the two buddies see Mo, not each other');

// progress reaches both
await mo.click('#tabs [data-p="today"]'); await mo.click('#strip [data-d="0"]'); await mo.click('#agenda .check >> nth=0');
check(await sees(ali, '#bdBody .hq-m span', '1/') && await sees(sara, '#bdBody .hq-m span', '1/'), 'a tick reaches both buddies');
// encouragement reaches only the one it was sent to
await mo.click('#tabs [data-p="more"]');
await mo.locator('.bd-one', { hasText: 'Ali' }).locator('[data-bd="cheer"]').click();
check(await sees(ali, '.bd-cheer', 'Mo'), 'encouragement reaches Ali');
await sara.waitForTimeout(600);
check(await sara.locator('.bd-cheer').count() === 0, 'and not Sara');
// a used link cannot be used again
const eve = await person('eve', 'Eve', l1);
check(await sees(eve, '#bdBody', 'isn’t valid any more'), 'a used link is refused');
// the same account on another phone gets both buddies from the cloud
const mo2 = await person('mo', 'Mo', 'http://localhost/', { _t: 1 });
await sees(mo2, '#bdBody strong', 'Ali'); await sees(mo2, '#bdBody strong', 'Sara');
check(await names(mo2) === 'Ali,Sara', 'the same account on a second phone shows both buddies');
// ending one leaves the other
const row = mo.locator('.bd-one', { hasText: 'Ali' });
await row.locator('[data-bd="end"]').click(); await row.locator('[data-bd="end"]').click();
await ali.waitForFunction(() => !document.querySelector('#bdBody .hq-m')).catch(() => {});
check(await names(ali) === '' && await names(mo) === 'Sara' && await names(sara) === 'Mo', 'ending one pairing leaves the other');
// halaqa: teacher and student
await mo.click('.hq-create summary'); await mo.fill('#hqName', 'Fajr'); await mo.click('[data-hq="create"]');
const hq = await mo.locator('#hqBody .hq-link input').inputValue();
const omar = await person('omar', 'Omar', hq);
await omar.click('[data-hq="join"]');
check(await sees(mo, '#hqBody .hq-m strong', 'Omar'), 'the teacher sees a student who joined');
// an account from before several buddies keeps its buddy
const pair = await sara.evaluate(() => window.QBQ.get().buddies[0].id);
const old = await person('sara', 'Sara', 'http://localhost/', { buddy: { id: pair }, _t: Date.now() + 60000 });
await sees(old, '#bdBody strong', 'Mo');
check(await names(old) === 'Mo' && await old.evaluate(() => window.QBQ.get().buddy === undefined), 'a buddy saved by an older version is still there');
// an opinion about the recitation check goes through the real rules
const opinion = (p, o) => p.evaluate((o) => window.QBQ.sendOpinion(o).then(() => 'sent', (e) => e.message), o);
check(await omar.evaluate(() => window.QBQ.signedIn()) && await opinion(omar, { about: 'recite', good: false, text: 'x'.repeat(900), info: 'y'.repeat(900) }) === 'sent', 'an opinion is sent (and a very long one is shortened)');
const errs = [mo, ali, sara, eve, mo2, omar, old].flatMap((p) => p.errors);
check(!errs.length, `no page errors ${errs.join(' | ')}`);
await browser.close();
if (failed) { console.log(`${failed} check(s) failed`); process.exit(1); }
console.log('all buddy checks passed');
