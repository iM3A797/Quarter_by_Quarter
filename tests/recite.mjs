// Recording a recitation, end to end, through Chromium's simulated microphone, in English and Arabic at phone size.
// Run: node tests/recite.mjs   (needs the `playwright` package and its Chromium)
import { chromium } from 'playwright';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const type = (p) => (p.endsWith('.html') ? 'text/html' : p.endsWith('.json') ? 'application/json' : p.endsWith('.woff2') ? 'font/woff2' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'application/octet-stream');
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };
const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
async function open(lang, mic = true, before) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: lang === 'ar' ? 'ar-EG' : 'en-US', permissions: mic ? ['microphone'] : [] });
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'localhost') return route.abort();
    const p = join(root, u.pathname === '/' ? 'index.html' : u.pathname);
    return existsSync(p) ? route.fulfill({ status: 200, body: readFileSync(p), contentType: type(p) }) : route.fulfill({ status: 404, body: '' });
  });
  const page = await ctx.newPage(); page.setDefaultTimeout(8000); page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e)));
  if (before) await page.addInitScript(before);
  await page.addInitScript((lang) => { if (!localStorage.seeded) { localStorage.setItem('rub-by-rub.v1', JSON.stringify({ lang, qv: 2, weeks: 1, onboarded: true, name: 'Test', range: { from: '386', to: '405' } })); localStorage.seeded = 1; } }, lang);
  await page.goto('http://localhost/');
  await page.click('#tabs [data-p="quiz"]');
  await page.waitForSelector('[data-rc="start"]');
  return page;
}
const record = async (page) => {
  await page.click('[data-rc="start"]');
  await page.waitForSelector('#rcClock', { timeout: 15000 }).catch(async (e) => { console.log('the microphone did not start:', await page.innerText('#rcBody'), await page.evaluate(() => RC.rec && `${RC.rec.state} ${RC.rec.ctx && RC.rec.ctx.state} stream ${!!RC.rec.stream}`)); throw e; });
};
const secs = (page) => page.$eval('#rcPlay', (a) => new Promise((ok) => { if (a.duration) ok(a.duration); else a.onloadedmetadata = () => ok(a.duration); }));
await Promise.all([...['en', 'ar'].map(async (lang) => {
  const page = await open(lang);
  await page.waitForSelector('.rc-opens');
  const letters = (await page.innerText('.rc-opens')).replace(/[\u064b-\u0670\u06d6-\u06ed]/g, '');
  check(letters.startsWith('كل ٱلطعام'), `${lang}: shows how the passage opens (${letters})`);
  await record(page);
  await page.waitForFunction(() => /[2٢]$/.test(document.querySelector('#rcClock').textContent));
  check(await page.locator('.rc-ayat').count() === 0, `${lang}: the ayat are hidden while reciting from memory`);
  check(await page.evaluate(() => window.QBQ.recording === true), `${lang}: an update can’t interrupt a recording`);
  await page.click('[data-rc="pause"]'); const at = await page.innerText('#rcClock'); await page.waitForTimeout(1300);
  check(await page.innerText('#rcClock') === at, `${lang}: pause stops the clock`);
  await page.click('[data-rc="pause"]'); await page.waitForTimeout(1200); await page.click('[data-rc="finish"]');
  await page.waitForSelector('#rcPlay');
  const d = await secs(page);
  check(d > 2.8 && d < 6, `${lang}: the recording plays back (${d.toFixed(1)} s)`);
  await page.check('#rcRules'); await page.click('button.rc-w >> nth=0');
  check((await page.innerText('.rc-info')).length > 30, `${lang}: a coloured word names its rule`);
  await page.reload(); await page.click('#tabs [data-p="quiz"]'); await page.waitForSelector('.rc-take');
  await page.click('.rc-take'); await page.waitForSelector('#rcPlay');
  check(Math.abs(await secs(page) - d) < 0.01, `${lang}: it is still there after closing the app`);
  await page.click('[data-rc="del"]'); check(await page.locator('#rcPlay').count() === 1, `${lang}: deleting asks first`);
  await page.click('[data-rc="del"]'); await page.waitForSelector('[data-rc="start"]');
  check(await page.locator('.rc-take').count() === 0, `${lang}: deleted`);
  check(!page.errors.length, `${lang}: no page errors ${page.errors.join(' | ')}`);
}),
(async () => {                                  // the app is closed in the middle of a recording
  const page = await open('en');
  await record(page);
  await page.waitForFunction(() => /[6-9]$/.test(document.querySelector('#rcClock').textContent), null, { timeout: 15000 });
  await page.reload(); await page.click('#tabs [data-p="quiz"]'); await page.waitForSelector('.rc-take');
  await page.click('.rc-take'); await page.waitForSelector('#rcPlay');
  check(await secs(page) >= 5, 'a recording cut short is kept');
})(),
(async () => {                                  // a browser whose audio thread never starts
  const page = await open('en', true, () => { AudioWorklet.prototype.addModule = () => new Promise(() => {}); });
  await page.click('[data-rc="start"]'); await page.waitForSelector('.rc-now');
  check(/Starting the microphone/.test(await page.innerText('.rc-now')), 'it says that the microphone is starting');
  await page.waitForSelector('#rcClock', { timeout: 15000 });
  await page.waitForFunction(() => /[2-9]$/.test(document.querySelector('#rcClock').textContent)); await page.click('[data-rc="finish"]');
  await page.waitForSelector('#rcPlay');
  check(await secs(page) >= 2, 'recording works without the audio thread');
})(),
(async () => {                                  // changing one's mind while the browser asks
  const page = await open('en', true, () => { navigator.mediaDevices.getUserMedia = () => new Promise(() => {}); });
  await page.click('[data-rc="start"]'); await page.click('[data-rc="finish"]'); await page.waitForSelector('[data-rc="start"]');
  check(await page.evaluate(() => window.QBQ.recording === false), 'starting can be cancelled');
})(),
(async () => {                                  // the microphone is refused
  const page = await open('en', false, () => { navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('no', 'NotAllowedError'); }; });
  await page.click('[data-rc="start"]');
  await page.waitForFunction(() => /microphone is blocked/.test(document.querySelector('#rcMsg').textContent)).then(() => check(true, 'a refused microphone is explained'), () => check(false, 'a refused microphone is explained'));
  check(await page.locator('.rc-take').count() === 0, 'and leaves no empty recording');
})()]);
await browser.close();
if (failed) { console.log(`${failed} check(s) failed`); process.exit(1); }
console.log('all recording checks passed');
