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
// a stand-in for the listening model: the chosen ayat as they sound, with mistakes put in: 3:93 word 3 left out, word 9 (حَرَّمَ)
// said as another word, the kasrah of word 14 (قَبۡلِ) said as a fatḥah, 3:94 not read, حَنِيفٗا in 3:95 said as حَلِيمٗا, and the madd of بَنِيٓ إِسۡرَٰٓءِيلَ in 3:93 cut to two counts
const standIn = async () => {
  const snd = (await (await fetch('/data/sounds.json')).json()).ayat, LEN = { a: 2, b: 4, c: 4, d: 6, e: 4, g: 4, h: 4, j: 4, k: 3, l: 3, m: 3 };
  const say = (w, o = {}) => { let x = ''; for (const m of w.matchAll(/(([^a-z])\2?)([a-z]?)/g)) x += m[2].repeat(o[m[3]] || LEN[m[3]] || m[1].length) + ('qr'.includes(m[3] || '-') ? 'ڇ' : ''); return x; };
  window.QBQ.hearReady = async () => ({ ready: !!window.fetched, mb: 120 });
  window.QBQ.hear = async (pieces, on) => {
    window.fetched = true; window.gotSound = pieces.reduce((n, p) => n + p.length, 0); on('getting', 0.5); await new Promise((r) => setTimeout(r, 1100)); on('getting', 1); on('judging', 0.4);
    await new Promise((r) => setTimeout(r, 300));
    const out = []; let t = 0;
    for (const g of [386, 388, 389]) { snd[g - 1].split(' ').forEach((w, i) => { if (g === 386 && i === 2) return; for (const c0 of g === 386 && i === 8 ? 'كِتَاابِن' : say(g === 388 && i === 6 ? w.replace('ن', 'ل').replace('ف', 'م') : w, g === 386 && i === 4 ? { b: 2 } : {})) { const c = g === 386 && i === 13 && c0 === 'ِ' ? 'َ' : c0, v = ['َ', 'ُ', 'ِ'].map((z) => (z === c ? 0.999 : 0)); out.push('َُِ'.includes(c) ? { c, t, v, p: 1, o: {} } : { c, t, p: 1, o: {} }); t += 0.02; } }); t += 0.6; }
    return out;
  };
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
(async () => {                                    // what an opinion says about the device
  const page = await open('en'), ios = (os, rest) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${os} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${rest}`, droid = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
  for (const [nav, want] of [
    [{ userAgent: ios('18_7', 'Version/27.0 Mobile/15E148 Safari/604.1') }, 'iPhone, iOS 27, Safari 27'],
    [{ userAgent: ios('16_7', 'Version/16.6 Mobile/15E148 Safari/604.1') }, 'iPhone, iOS 16, Safari 16'],
    [{ userAgent: ios('18_7', 'CriOS/143.0.7499.108 Mobile/15E148 Safari/604.1') }, 'iPhone, iOS 18 or later, Chrome 143'],
    [{ userAgent: ios('18_7', 'Mobile/15E148'), standalone: true }, 'iPhone, iOS 18 or later, installed app'],
    [{ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15', maxTouchPoints: 5 }, 'iPad, iOS 27, Safari 27'],
    [{ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15', maxTouchPoints: 0 }, 'Mac, Safari 27'],
    [{ userAgent: droid, hints: { model: 'SM-A546E', platformVersion: '15.0.0' }, deviceMemory: 8 }, 'SM-A546E, Android 15, Chrome 143, 8 GB'],
    [{ userAgent: droid }, 'Android, Chrome 143'],
    [{ userAgent: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36', hints: { model: 'SM-S921B', platformVersion: '16.0.0' }, deviceMemory: 8 }, 'SM-S921B, Android 16, Samsung Internet 29, 8 GB'],
    [{ userAgent: 'Mozilla/5.0 (Android 14; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0' }, 'Android 14, Firefox 146'],
    [{ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0', hints: { model: '', platformVersion: '15.0.0' }, deviceMemory: 16 }, 'Windows, Edge 143, 16 GB'],
  ]) { const is = await page.evaluate((n) => rcDevice({ ...n, userAgentData: n.hints && { getHighEntropyValues: async () => n.hints } }), nav); check(is === want, `device: ${is}`); }
})(),
...['en', 'ar'].map(async (lang) => {              // checking a recording
  const page = await open(lang);
  await page.selectOption('#rcWhat', 'range'); await page.fill('[data-ra="1"]', '96'); await page.press('[data-ra="1"]', 'Tab');
  await record(page); await page.waitForTimeout(2600); await page.click('[data-rc="finish"]'); await page.waitForSelector('#rcPlay');
  check(await page.locator('[data-rc="judge"]').count() === 1, `${lang}: checking is offered`);
  await page.evaluate(standIn); await page.click('[data-rc="back"]'); await page.click('.rc-take'); await page.waitForSelector('[data-rc="judge"]');
  const ai = await page.innerText('.rc-ai');
  check(/ذكاء اصطناعي قد يخطئ/.test(ai) && /بالمشافهة/.test(ai) && (lang === 'ar' || /artificial intelligence, which can make mistakes/.test(ai)), `${lang}: says that it is a machine that can be wrong, always in Arabic too`);
  await page.click('[data-rc="judge"]'); await page.waitForSelector('[data-rc="fetch"]');
  check(/120|١٢٠/.test(await page.innerText('#rcBody')) && await page.locator('.rc-info .rc-ai').count() === 1, `${lang}: asks before a large download, with the notice`);
  await page.click('[data-rc="fetch"]'); await page.waitForSelector('#rcRes');
  const at = (c) => page.$$eval(c, (e) => e.map((x) => x.dataset.w).join());
  check(await at('.rm-missing') === '386:2', `${lang}: the word left out is marked (${await at('.rm-missing')})`);
  check(await at('.rm-wrong') === '386:8,388:6', `${lang}: the changed words are marked (${await at('.rm-wrong')})`);
  check((await at('.rm-skipped')).split(',').every((x) => x.startsWith('387:')) && await page.locator('.rm-skipped').count() > 5, `${lang}: the ayah that was not read is marked`);
  check(await at('.rm-rule') === '386:4,386:13', `${lang}: the changed vowel and the short madd are marked (${await at('.rm-rule')})`);
  await page.click('.rm-rule >> nth=1'); check(/heard a fatḥah here instead of the kasrah|سمعنا هنا فتحة بدل الكسرة/.test(await page.innerText('#rcWordInfo')), `${lang}: and says which vowel`);
  await page.click('.rm-rule >> nth=0'); check(/about 2 counts|نحو حركتين/.test(await page.innerText('#rcWordInfo')), `${lang}: and says how long it sounded`);
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/result_${lang}.png`, fullPage: true });
  const list = await page.$$eval('.rc-place', (e) => e.map((x) => `${x.className.split('k-')[1]} ${x.querySelector('.rc-say').textContent}`)), plain = (x) => x.normalize('NFD').replace(/[\u064b-\u065f\u0670\u06d6-\u06ed]/g, '');
  check(list.map((x) => x.split(' ')[0]).join() === 'missing,rule,wrong,vowel,skipped,wrong', `${lang}: every mistake is listed, in order (${list.length})`);
  check(/حليم/.test(plain(list[5])) && /حنيف/.test(plain(list[5])), `${lang}: also a word that only sounds alike (${plain(list[5])})`);
  check(/كان/.test(plain(list[0])) && /حرم/.test(plain(list[2])) && /كت/.test(plain(list[2])) && /قبل/.test(plain(list[3])), `${lang}: with the word, and what was said instead (${plain(list[2])})`);
  check(/[23٢٣]/.test(await page.innerText('.rc-place.k-rule .rc-say')) || /حركتين/.test(await page.innerText('.rc-place.k-rule .rc-say')), `${lang}: and what the rule asks for`);
  if (process.env.SHOT) await page.locator('#rcRes').screenshot({ path: `${process.env.SHOT}/places_${lang}.png` });
  await page.click('.rc-place.k-wrong .rc-say'); check(await page.locator('#rcAyat .rc-w.on').getAttribute('data-w') === '386:8', `${lang}: tapping one shows it in the ayah`);
  await page.click('.rc-place.k-missing [data-rc="mine"]'); check(await page.$eval('#rcPlay', (a) => !a.paused), `${lang}: plays my own voice at the word`);
  await page.click('.rc-place.k-missing [data-rc="right"]'); await page.waitForFunction(() => document.querySelectorAll('.rc-place').length === 5);
  check(await page.locator('.rm-missing').count() === 0, `${lang}: a mark I disagree with can be removed`);
  await page.click('[data-rc="op"][data-v="0"]');
  check(/Sign in with Google|سجّل الدخول/.test(await page.innerText('#rcOp')) && await page.locator('#rcOpText').count() === 0, `${lang}: an opinion needs an account`);
  await page.evaluate(() => { window.QBQ.signedIn = () => true; window.QBQ.sendOpinion = async (o) => { window.sent = o; }; });
  await page.click('[data-rc="op"][data-v="0"]'); check(/Not your recording|ولا يصلنا تسجيلك/.test(await page.innerText('#rcOp')), `${lang}: it says what is sent`);
  await page.fill('#rcOpText', 'test'); await page.click('[data-rc="opSend"]'); await page.waitForFunction(() => /Thank you|شكرًا/.test(document.querySelector('#rcOp').textContent));
  const sent = await page.evaluate(() => window.sent); check(sent.good === false && sent.text === 'test' && !/كان|386/.test(JSON.stringify(sent)) && sent.info.length < 400, `${lang}: and sends only that (${sent.info})`);
  check(/\| \d+s recording, checked in \d+s, downloaded in [1-9]\d*s \| 6 places, 1 removed: word left out$/.test(sent.info), `${lang}: with the download timed apart, and the kind of mark that was removed`);
  // two marks on one word (a vowel and the qalqalah of قَبۡلِ): "this was right" takes away only the one it stands under
  await page.evaluate(async () => { const t = RC.takes.find((x) => x.id === RC.open); t.result.off = []; t.result.notes.push({ g: 386, i: 13, code: 'q', held: 1, t: 1 }); await rcPut(t); rcRender(); });
  check(await page.locator('.rc-place').count() === 7, `${lang}: two marks on one word are two places`);
  await page.click('.rc-place.k-vowel [data-rc="right"]'); await page.waitForFunction(() => document.querySelectorAll('.rc-place').length === 6);
  check(await page.locator('.rc-place.k-vowel').count() === 0 && await page.locator('.rc-place.k-rule').count() === 2, `${lang}: removing one keeps the other`);
  const why = await page.evaluate(() => rcInfo(RC.takes.find((x) => x.id === RC.open))); check(why.endsWith('| 7 places, 1 removed: vowel (fathah heard for kasrah)'), `${lang}: and only that kind is named (${why.split(' | ').pop()})`);
  await page.evaluate(async () => { const t = RC.takes.find((x) => x.id === RC.open); t.result.notes.pop(); t.result.off = ['386:2']; await rcPut(t); rcRender(); });
  await page.reload(); await page.click('#tabs [data-p="quiz"]'); await page.waitForSelector('.rc-take');
  check(/to review|للمراجعة/.test(await page.innerText('.rc-take')), `${lang}: the result is kept with the recording`);
  check(!page.errors.length, `${lang}: checking: no page errors ${page.errors.join(' | ')}`);
}),
(async () => {                                  // the app is closed in the middle of a recording
  const page = await open('en');
  await record(page);
  await page.waitForFunction(() => /[6-9]$/.test(document.querySelector('#rcClock').textContent), null, { timeout: 15000 });
  await page.reload(); await page.click('#tabs [data-p="quiz"]'); await page.waitForSelector('.rc-take');
  await page.click('.rc-take'); await page.waitForSelector('#rcPlay');
  check(await secs(page) >= 5, 'a recording cut short is kept');
})(),
(async () => {                                  // the checker stops working (a phone with too little memory, no connection)
  const page = await open('en');
  await page.context().route('**/js/hear-worker.js', (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: 'onmessage = ({ data: q }) => { if (q.ask === "ready") postMessage({ id: q.id, done: { ready: true, mb: 133 } }); else throw new Error("out of memory"); };' }));
  await record(page); await page.waitForTimeout(2600); await page.click('[data-rc="finish"]'); await page.waitForSelector('[data-rc="judge"]');
  await page.click('[data-rc="judge"]');
  check(await page.waitForFunction(() => /didn’t finish/.test(document.querySelector('#rcMsg').textContent)).then(() => true, () => false), 'a check that fails says so');
  check(await page.locator('[data-rc="judge"]').count() === 1 && await secs(page) > 2, 'and the recording is safe, ready to try again');
  check(await page.evaluate(() => window.QBQ.recording === false), 'and the app can update again');
  // the phone closes the app in the middle of a check
  await page.context().unroute('**/js/hear-worker.js'); await page.context().route('**/js/hear-worker.js', (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: 'onmessage = ({ data: q }) => { if (q.ask === "ready") postMessage({ id: q.id, done: { ready: true, mb: 133 } }); };' }));
  await page.reload(); await page.click('#tabs [data-p="quiz"]'); await page.click('.rc-take'); await page.click('[data-rc="judge"]'); await page.waitForSelector('#rcBusy');
  await page.reload(); await page.click('#tabs [data-p="quiz"]'); await page.waitForSelector('.rc-take');
  check(/didn’t finish because the app was closed/.test(await page.innerText('#rcMsg')) && await page.locator('.rc-take').count() === 1, 'a check cut off by closing the app is explained, and the recording is there');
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
