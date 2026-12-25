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
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  if (state) await page.addInitScript((st) => { if (!sessionStorage.seeded) { localStorage.setItem('rub-by-rub.v1', JSON.stringify(st)); sessionStorage.seeded = 1; } }, state);
  await page.goto('http://app.test/');
  await page.waitForTimeout(300);
  return { page, errors, ctx };
}
const state = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('rub-by-rub.v1') || '{}'));

await Promise.all(['en', 'ar'].map(async (lang) => {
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
  { const [miss, shown] = await page.evaluate(() => [QZ.qs.length - QZ.right, document.querySelectorAll('#qzWrong li').length]); check(miss === shown && (miss > 0) === await page.isVisible('#qzMissed'), `${lang}: the missed questions are listed with their answers (${shown})`); if (process.env.SHOT) await page.locator('#quizCard').screenshot({ path: `${process.env.SHOT}/quiz_${lang}.png` }); }
  // map, timers, review count, pace, tasmeeʿ day controls
  await page.click('#tabs [data-p="plan"]');
  await page.click('#mapDet summary');
  await page.waitForSelector('.qc[data-k]', { timeout: 3000 }).catch(() => {});
  check((await page.$$('.qc[data-k]')).length === 240, `${lang}: map shows 240 quarters`);
  await page.click('#revPlus');
  await page.selectOption('#pace', 'q2');
  await page.click('#tabs [data-p="today"]');
  await page.click('#strip [data-d="0"]');                // a memorizing day, whatever today is
  await page.click('#lenPlus');
  await page.click('#strip [data-d="6"]');
  check(await page.isVisible('#sunControls'), `${lang}: tasmeeʿ settings on tasmeeʿ day`);
  check((await page.evaluate(() => document.documentElement.scrollWidth)) <= 390, `${lang}: no sideways scrolling`);
  // share the app: the message carries the link, with steps for both phones
  await page.click('#shareBtn');
  const wa = decodeURIComponent(await page.getAttribute('#shareBox a', 'href'));
  check(wa.includes('https://quarter-by-quarter.web.app/?app') && /Safari/.test(wa) && /Chrome/.test(wa), `${lang}: shared message has the link and the install steps`);
  for (const [os, word] of [['ios', 'Safari'], ['android', 'Chrome']]) { await page.click(`[data-os="${os}"]`); check((await page.textContent('.sh-steps')).includes(word), `${lang}: install steps for ${os}`); }
  await page.keyboard.press('Escape');
  check(await page.isHidden('#shareDlg'), `${lang}: share window closes`);
  check(!errors.length, `${lang}: no page errors ${errors.join(' | ')}`);
  await ctx.close();
}));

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

// pace by verses and pages, down to one ayah
{
  const { page, errors, ctx } = await open('en', { lang: 'en', qv: 2, weeks: 1, onboarded: true, weekKey: 'x', range: { from: '294', to: '307' }, reviews: ['', '', '', ''] });
  const range = async () => { const r = (await state(page)).range; return `${r.from}-${r.to}`; };
  const chips = () => page.$$eval('#parts .part', (e) => e.map((x) => x.textContent.split('· ')[1]).join(' | '));
  await page.click('#tabs [data-p="plan"]');
  await page.selectOption('#pace', 'v');
  check(await range() === '294-296' && await chips() === '1 | 2 | 3', `one verse each memorizing day: ${await chips()}`);
  await page.click('#amtPer [data-per="w"]');
  check(await range() === '294-294' && await chips() === '1 | 1 | 1', `one verse a week, repeated each day: ${await chips()}`);
  await page.click('#amtPlus');
  check(await range() === '294-295' && await chips() === '1 | 2 | 1–2', `two verses a week: ${await chips()}`);
  await page.selectOption('#nSf', '18'); await page.fill('#nAf', '10');
  check(await range() === '2150-2151', 'choosing where to start sets the end by the amount');
  // page 50 opens Āl ʿImrān; three pages, one a day, end where the pages end (3:9, 3:15, 3:22)
  await page.selectOption('#pace', 'p'); await page.fill('#nPg', '50'); await page.press('#nPg', 'Enter');
  check(await range() === '294-315' && await chips() === '1–9 | 10–15 | 16–22', `one page each memorizing day: ${await chips()}`);
  await page.click('#tabs [data-p="today"]');
  check((await page.textContent('#dayMeta')).length > 0 && !(await page.textContent('#dayCard')).includes('third'), 'the day speaks of portions, not thirds of a quarter');
  await page.click('#tabs [data-p="plan"]'); await page.selectOption('#pace', 'q1');
  check(await range() === '290-307', 'back to quarters: the quarter that holds the ayah');
  check(!errors.length, `pace: no page errors ${errors.join(' | ')}`);
  await ctx.close();
}
// a new week continues after the last one, forward and from the end of the muṣḥaf; small weeks add up on the map
{
  const next = async (st) => {
    const { page, errors, ctx } = await open('en', { lang: 'en', qv: 2, weeks: 1, onboarded: true, weekKey: '2020-01-06', reviews: ['', '', '', ''], ...st });
    await page.click('#nbOk');
    const s = await state(page); await ctx.close();
    return { r: `${s.range.from}-${s.range.to}`, recent: `${s.recent.from}-${s.recent.to}`, mem: s.mem, errors };
  };
  const v = { unit: 'v', amt: { n: 1, per: 'd' } };
  const a = await next({ ...v, range: { from: '294', to: '296' } });
  check(a.r === '297-299' && a.recent === '294-296' && !a.errors.length, `verses, next week: ${a.r}`);
  const b = await next({ ...v, dir: 'back', range: { from: '6231', to: '6233' } });
  check(b.r === '6234-6236', `from the end, the rest of An-Nās: ${b.r}`);
  const c = await next({ ...v, dir: 'back', range: { from: '6234', to: '6236' } });
  check(c.r === '6226-6228', `then Al-Falaq: ${c.r}`);
  const d = await next({ unit: 'p', amt: { n: 2, per: 'w' }, dir: 'back', range: { from: '6222', to: '6236' } });
  check(d.r === '6194-6221', `pages from the end, 602–603: ${d.r}`);
  const e = await next({ ...v, amt: { n: 3, per: 'd' }, mem: [], memR: [[290, 298]], range: { from: '299', to: '307' } });
  check(e.mem.includes(19) || e.mem.length === 1, `small weeks complete a quarter on the map: ${e.mem}`);
}

await browser.close();
if (failed) { console.log(`${failed} check(s) failed`); process.exit(1); }
console.log('all checks passed');
