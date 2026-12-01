// Smoke test: opens the app in a headless browser at phone size, in English and Arabic,
// walks through the first-run setup, a quiz and the main controls, and fails on any page error.
// Run: node tests/smoke.mjs   (needs the `playwright` package and its Chromium)
import { chromium } from 'playwright';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const type = (p) => (p.endsWith('.html') ? 'text/html' : p.endsWith('.json') ? 'application/json' : p.endsWith('.woff2') ? 'font/woff2' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'application/octet-stream');
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };

const browser = await chromium.launch();
async function open(lang, state) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: lang === 'ar' ? 'ar-EG' : 'en-US' });
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'app.test') return route.abort(); // nothing leaves the test
    const p = join(root, u.pathname === '/' ? 'index.html' : u.pathname);
    return existsSync(p) ? route.fulfill({ status: 200, body: readFileSync(p), contentType: type(p) }) : route.fulfill({ status: 404, body: '' });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  if (state) await page.addInitScript((st) => { if (!sessionStorage.seeded) { localStorage.setItem('rub-by-rub.v1', JSON.stringify(st)); sessionStorage.seeded = 1; } }, state);
  await page.goto('http://app.test/');
  await page.waitForTimeout(300);
  return { page, errors, ctx };
}
const state = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('rub-by-rub.v1') || '{}'));

for (const lang of ['en', 'ar']) {
  // a brand-new user gets the setup, in the phone's language
  const { page, errors, ctx } = await open(lang);
  check(await page.isVisible('#onboard'), `${lang}: setup opens for a new user`);
  check((await page.getAttribute('html', 'lang')) === lang, `${lang}: language follows the phone`);
  await page.fill('#obName', lang === 'ar' ? 'محمد' : 'Sarah');
  await page.click('#obNext');
  await page.selectOption('#obK', '232');
  await page.click('[data-dir="back"]');
  await page.click('#obNext');
  await page.click('#obNext');
  await page.click('#obNext');
  check(await page.isHidden('#onboard'), `${lang}: setup finishes`);
  const s = await state(page);
  check(s.range && s.range.from === '5673' && s.revQ && s.revQ[0] === 233, `${lang}: plan starts at the chosen quarter with reviews after it`);
  check(s.names && s.names.en && s.names.ar, `${lang}: name saved in both languages`);
  // pages: each tab shows its own sections only
  const pages = { today: ['#dayCard', '#strip', '#reward'], plan: ['#quartersCard', '#mapCard', '#glanceCard'], listen: ['#sheikhs'], quiz: ['#quizCard'], more: ['#keep', '#methodCard'] };
  for (const [p, shown] of Object.entries(pages)) {
    await page.click(`#tabs [data-p="${p}"]`);
    await page.waitForFunction((p) => document.body.dataset.tab === p, p, { timeout: 3000 }).catch(() => {});
    const ok = await page.evaluate(([p, shown]) => location.hash === '#' + p && shown.every((sel) => document.querySelector(sel).offsetParent !== null)
      && [...document.querySelectorAll('[data-page]')].filter((e) => e.dataset.page !== p).every((e) => e.offsetParent === null), [p, shown]);
    check(ok, `${lang}: page “${p}” shows its parts only`);
  }
  await page.goBack();
  check((await page.evaluate(() => location.hash)) === '#quiz', `${lang}: back button returns to the previous page`);
  // quiz on this week's quarter
  await page.click('#tabs [data-p="quiz"]');
  await page.click('#qzStart');
  await page.waitForSelector('#qzRun:not([hidden])');
  for (let i = 0; i < 5; i++) { await page.click('.qz-opt >> nth=0'); await page.click('#qzNext'); }
  check(await page.isVisible('#qzEnd'), `${lang}: a 5-question quiz runs to the end`);
  // map, timers, review count, pace, tasmeeʿ day controls
  await page.click('#tabs [data-p="plan"]');
  await page.click('#mapDet summary');
  await page.waitForSelector('.qc[data-k]', { timeout: 3000 }).catch(() => {});
  check((await page.$$('.qc[data-k]')).length === 240, `${lang}: map shows 240 quarters`);
  await page.click('#revPlus');
  await page.selectOption('#pace', 'q2');
  await page.click('#tabs [data-p="today"]');
  await page.click('#lenPlus');
  await page.click('#strip [data-d="6"]');
  check(await page.isVisible('#sunControls'), `${lang}: tasmeeʿ settings on tasmeeʿ day`);
  check((await page.evaluate(() => document.documentElement.scrollWidth)) <= 390, `${lang}: no sideways scrolling`);
  check(!errors.length, `${lang}: no page errors ${errors.join(' | ')}`);
  await ctx.close();
}

// someone who already has a plan is not asked again, and old saves still load
{
  const { page, errors, ctx } = await open('en', { lang: 'en', name: 'Mo', size: 'heavy', hw: 2, range: { from: '93', to: '112', s1: '', s2: '', h1: '' }, recent: { from: '72', to: '92' }, reviews: ['', '', '', ''] });
  check(await page.isHidden('#onboard'), 'returning user: no setup');
  const s = await state(page);
  check(s.qv === 2 && s.range.from === '386' && s.weeks === 2 && s.wk === 2, 'returning user: old save converted');
  check(Array.isArray(s.mem), 'returning user: map seeded');
  check(!errors.length, `returning user: no page errors ${errors.join(' | ')}`);
  await ctx.close();
}

await browser.close();
if (failed) { console.log(`${failed} check(s) failed`); process.exit(1); }
console.log('all checks passed');
