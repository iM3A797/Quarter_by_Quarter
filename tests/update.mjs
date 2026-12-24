// An app left open must pick up a new version when the user comes back to it, without interrupting a quiz, audio or typing.
// Run: node tests/update.mjs   (needs the `playwright` package and its Chromium)
import { chromium } from 'playwright';
import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const type = (p) => ({ html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', woff2: 'font/woff2' }[p.split('.').pop()] || 'application/octet-stream');
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };

// a site whose next version can be published while the page is open
async function site() {
  let next = false;
  const srv = http.createServer((q, r) => {
    const path = new URL(q.url, 'http://x').pathname, p = join(root, path === '/' ? 'index.html' : path);
    if (!existsSync(p) || statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; }
    let body = readFileSync(p);
    if (next && path === '/sw.js') body = String(body).replace(/qbq-v\d+/, 'qbq-vnext');
    if (next && path === '/') body = String(body).replace('<html', '<html data-next="1"');
    r.writeHead(200, { 'content-type': type(p), 'cache-control': 'no-cache' }); r.end(body);
  }).listen(0);
  await new Promise((r) => srv.on('listening', r));
  return { url: `http://localhost:${srv.address().port}/`, publish: () => { next = true; }, close: () => { srv.closeAllConnections(); srv.close(); } };
}
const browser = await chromium.launch();
const see = (page, state) => page.evaluate((state) => { Object.defineProperty(document, 'visibilityState', { value: state, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, state);
const updated = (page, ms) => page.waitForSelector('html[data-next]', { state: 'attached', timeout: ms }).then(() => true, () => false);
async function visit(s) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-US' }), page = await ctx.newPage();
  await ctx.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  await page.addInitScript(() => { if (!localStorage.seeded) { localStorage.setItem('rub-by-rub.v1', JSON.stringify({ lang: 'en', qv: 2, weeks: 1, onboarded: true, name: 'Test', range: { from: '386', to: '405' } })); localStorage.seeded = 1; } });
  await page.goto(s.url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(5000);             // let the browser's own check after opening pass
  return page;
}
await Promise.all([
  (async () => {
    const s = await site(), page = await visit(s);
    await page.evaluate(async () => { const c = await caches.open('qbq-audio'); await c.put('/saved.mp3', new Response('x')); });
    s.publish();
    check(!(await updated(page, 1500)), 'idle: nothing happens until the user comes back');
    await see(page, 'hidden'); await see(page, 'visible');
    check(await updated(page, 10000), 'idle: coming back to the open app brings the new version');
    await page.waitForTimeout(500);
    check(await page.evaluate(async () => { const k = await caches.keys(); return !!(await caches.match('/saved.mp3')) && !k.some((x) => /^qbq-v\d/.test(x)); }), 'an update clears the old version but keeps downloaded recitations');
    s.close();
  })(),
  ...[
    ['a quiz', () => { document.getElementById('qzRun').hidden = false; }, () => { document.getElementById('qzRun').hidden = true; }],
    ['playing audio', () => { Object.defineProperty(document.getElementById('plAudio'), 'paused', { value: false, configurable: true }); }, () => { delete document.getElementById('plAudio').paused; }],
    ['typing', () => { const t = document.createElement('textarea'); t.id = 'typing'; document.body.append(t); t.focus(); }, () => document.getElementById('typing').blur()],
  ].map(async ([what, start, stop]) => {
    const s = await site(), page = await visit(s);
    await page.evaluate(start); s.publish();
    await see(page, 'hidden'); await see(page, 'visible');
    await page.waitForFunction(async () => (await caches.keys()).includes('qbq-vnext'), null, { timeout: 10000 }).catch(() => {});
    check(!(await updated(page, 1500)), `${what} is not interrupted`);
    await page.evaluate(stop); await see(page, 'hidden');
    check(await updated(page, 10000), `${what}: the new version comes afterwards`);
    s.close();
  }),
]);
await browser.close();
if (failed) { console.log(`${failed} check(s) failed`); process.exit(1); }
console.log('all update checks passed');
