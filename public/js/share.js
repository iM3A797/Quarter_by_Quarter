// Quarter by Quarter · sharing the app, and how to put it on a phone's home screen (iPhone and Android)
'use strict';

const APP_URL = 'https://quarter-by-quarter.web.app';   // always the main site, also when shared from the test site
const SHARE_URL = `${APP_URL}/?app`;                     // opens the "put it on your phone" steps for whoever receives it
const SH_TXT = {
  en: {
    btn: 'Share', cardTitle: 'Share the app', cardLede: 'Send it to family and friends, with the steps to put it on their phone like any other app.',
    open: 'Share the app', openInstall: 'Put it on my phone',
    title: 'Share the app', lede: 'Whoever guides someone to good has a reward like theirs. The message carries the link and the steps to install it.',
    send: 'Share…', wa: 'WhatsApp', copy: 'Copy the message', copied: 'Copied', copyFail: 'Couldn’t copy. Press and hold the link to copy it:',
    inTitle: 'Put it on your phone', inLede: 'It opens from its own icon, full screen, and works without internet. Nothing to download from a store.',
    inFirst: 'Do this before setting up your plan: the app on the home screen keeps its own separate progress unless you sign in with Google.',
    ios: 'iPhone', android: 'Android', installNow: 'Install now', installed: 'It’s already installed on this phone.', close: 'Close', start: 'Continue in the browser',
    iosSteps: ['Open the link in <b>Safari</b>. If it opened inside WhatsApp or another app, choose “Open in Safari” first.', 'Tap the <b>Share</b> button {share}. On newer iPhones it may be inside the <b>•••</b> menu.', 'Scroll down and tap <b>Add to Home Screen</b> {add}.', 'Tap <b>Add</b>. The app’s icon appears with your other apps.'],
    androidSteps: ['Open the link in <b>Chrome</b>.', 'Tap the <b>⋮</b> menu at the top.', 'Tap <b>Install app</b> or <b>Add to Home screen</b> {add}.', 'Tap <b>Install</b>. The app’s icon appears with your other apps.'],
    msg: (u) => `Quarter by Quarter: a weekly plan for memorizing the Qur’an, at your own pace, with review and tasmeeʿ. Free.\n${u}\n\nTo put it on your phone as an app:\n• iPhone: open the link in Safari, tap Share, then “Add to Home Screen”.\n• Android: open the link in Chrome, tap the ⋮ menu, then “Install app”.`,
  },
  ar: {
    btn: 'مشاركة', cardTitle: 'شارك التطبيق', cardLede: 'أرسله لأهلك وأصحابك، ومعه خطوات وضعه على الهاتف مثل أي تطبيق.',
    open: 'شارك التطبيق', openInstall: 'ضعه على هاتفي',
    title: 'شارك التطبيق', lede: '«من دلّ على خيرٍ فله مثل أجر فاعله». الرسالة فيها الرابط وخطوات التثبيت.',
    send: 'مشاركة…', wa: 'واتساب', copy: 'نسخ الرسالة', copied: 'تم النسخ', copyFail: 'تعذّر النسخ. اضغط مطولًا على الرابط لنسخه:',
    inTitle: 'ضع التطبيق على هاتفك', inLede: 'يفتح من أيقونة خاصة به بملء الشاشة، ويعمل بدون إنترنت، ولا يحتاج تنزيلًا من متجر.',
    inFirst: 'الأفضل تثبيته قبل إعداد خطتك: التطبيق على الشاشة الرئيسية يحفظ تقدّمه منفصلًا عن المتصفح، إلا مع تسجيل الدخول بحساب Google.',
    ios: 'آيفون', android: 'أندرويد', installNow: 'تثبيت الآن', installed: 'التطبيق مثبَّت بالفعل على هذا الهاتف.', close: 'إغلاق', start: 'المتابعة في المتصفح',
    iosSteps: ['افتح الرابط في متصفح <b>Safari</b>. وإن فُتح داخل واتساب أو تطبيق آخر، فاختر «فتح في Safari» أولًا.', 'اضغط زر <b>المشاركة</b> {share}. وفي الأجهزة الأحدث قد تجده داخل قائمة <b>•••</b>.', 'انزل في القائمة واضغط <b>إضافة إلى الشاشة الرئيسية</b> {add}.', 'اضغط <b>إضافة</b>، فتظهر أيقونة التطبيق بين تطبيقاتك.'],
    androidSteps: ['افتح الرابط في متصفح <b>Chrome</b>.', 'اضغط قائمة <b>⋮</b> بالأعلى.', 'اضغط <b>تثبيت التطبيق</b> أو <b>إضافة إلى الشاشة الرئيسية</b> {add}.', 'اضغط <b>تثبيت</b>، فتظهر أيقونة التطبيق بين تطبيقاتك.'],
    msg: (u) => `«ربعًا ربعًا»: جدول أسبوعي لحفظ القرآن بالوتيرة التي تناسبك، مع المراجعة والتسميع. مجاني.\n${u}\n\nلوضعه على هاتفك كتطبيق:\n• آيفون: افتح الرابط في Safari، ثم زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».\n• أندرويد: افتح الرابط في Chrome، ثم قائمة ⋮، ثم «تثبيت التطبيق».`,
  },
};
const shT = () => SH_TXT[S.lang] || SH_TXT.en;
const SH_ICON = {
  share: '<svg class="sh-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M8 7l4-3.8L16 7M7 10.5H5.5v10h13v-10H17"/></svg>',
  add: '<svg class="sh-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>',
};
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const SHR = { open: false, install: false, os: isIOS() ? 'ios' : 'android', prompt: null, copied: false, copyFail: false, back: null };

function renderShare() {
  const t = shT();
  $('#shareBtnTxt').textContent = t.btn;
  $('#shareBtn').setAttribute('aria-label', t.open);
  $('#shareTitle').textContent = t.cardTitle;
  $('#shareLede').textContent = t.cardLede;
  $('#shareOpen').textContent = t.open;
  $('#installOpen').textContent = t.openInstall;
  $('#installOpen').hidden = isStandalone();
  if (!SHR.open) return;
  const steps = t[SHR.os + 'Steps'].map((x) => `<li>${x.replace('{share}', SH_ICON.share).replace('{add}', SH_ICON.add)}</li>`).join('');
  $('#shareBox').innerHTML = `${SHR.install ? '' : `<h2 id="shareH">${esc(t.title)}</h2><p class="hint">${esc(t.lede)}</p>
    <div class="keep-actions">${navigator.share ? `<button type="button" class="toggle save" data-sh="send">${esc(t.send)}</button>` : ''}
      <a class="toggle" href="https://wa.me/?text=${encodeURIComponent(t.msg(SHARE_URL))}" target="_blank" rel="noopener">${esc(t.wa)}</a>
      <button type="button" class="toggle" data-sh="copy">${esc(SHR.copied ? t.copied : t.copy)}</button></div>
    ${SHR.copyFail ? `<p class="hint">${esc(t.copyFail)} <span class="sh-url" dir="ltr">${esc(SHARE_URL)}</span></p>` : ''}`}
    ${SHR.install ? `<h2 id="shareH">${esc(t.inTitle)}</h2>` : `<h3 class="sh-h3">${esc(t.inTitle)}</h3>`}
    <p class="hint">${esc(t.inLede)}</p>
    ${isStandalone() ? `<p class="hint">✓ ${esc(t.installed)}</p>` : ''}
    <div class="seg" role="group"><button type="button" class="segb" data-os="ios" aria-pressed="${SHR.os === 'ios'}">${esc(t.ios)}</button><button type="button" class="segb" data-os="android" aria-pressed="${SHR.os === 'android'}">${esc(t.android)}</button></div>
    ${SHR.prompt && SHR.os === 'android' ? `<button type="button" class="toggle save" data-sh="install">${esc(t.installNow)}</button>` : ''}
    <ol class="sh-steps">${steps}</ol>
    ${SHR.install && SHR.os === 'ios' ? `<p class="hint">${esc(t.inFirst)}</p>` : ''}
    <div class="ob-actions"><span></span><button type="button" class="toggle" data-sh="close">${esc(SHR.install && !S.onboarded ? t.start : t.close)}</button></div>`;
}
function openShare(install) {
  SHR.open = true; SHR.install = !!install; SHR.copied = false; SHR.copyFail = false; SHR.back = document.activeElement;
  $('#shareDlg').hidden = false;
  document.body.style.overflow = 'hidden';
  renderShare();
  $('#shareBox').focus();
}
function closeShare() {
  SHR.open = false;
  $('#shareDlg').hidden = true;
  if ($('#onboard').hidden) document.body.style.overflow = '';
  if (SHR.back && SHR.back.focus) SHR.back.focus();
}
function setupShare() {
  $('#shareBtn').addEventListener('click', () => openShare(false));
  $('#shareOpen').addEventListener('click', () => openShare(false));
  $('#installOpen').addEventListener('click', () => openShare(true));
  $('#shareDlg').addEventListener('click', async (e) => {
    if (e.target.id === 'shareDlg') { closeShare(); return; }
    const b = e.target.closest('button'), t = shT();
    if (!b) return;
    if (b.dataset.os) { SHR.os = b.dataset.os; renderShare(); return; }
    if (b.dataset.sh === 'close') closeShare();
    if (b.dataset.sh === 'send') navigator.share({ title: L().title, text: t.msg(SHARE_URL) }).catch(() => {});
    if (b.dataset.sh === 'copy') {
      try { await navigator.clipboard.writeText(t.msg(SHARE_URL)); SHR.copied = true; SHR.copyFail = false; setTimeout(() => { SHR.copied = false; if (SHR.open) renderShare(); }, 2000); }
      catch (err) { SHR.copyFail = true; }
      renderShare();
    }
    if (b.dataset.sh === 'install' && SHR.prompt) { const p = SHR.prompt; SHR.prompt = null; p.prompt(); renderShare(); }
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && SHR.open) closeShare(); });
  // Android: the browser offers its own install window; keep it for the "Install now" button
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); SHR.prompt = e; if (SHR.open) renderShare(); });
  addEventListener('appinstalled', () => { SHR.prompt = null; if (SHR.open) renderShare(); });
}
// a shared link (/?app) starts with the install steps, unless this already is the installed app
function openSharedLink() {
  const p = new URLSearchParams(location.search);
  if (!p.has('app')) return;
  p.delete('app');
  history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
  if (!isStandalone() && matchMedia('(pointer: coarse)').matches) openShare(true);
}
