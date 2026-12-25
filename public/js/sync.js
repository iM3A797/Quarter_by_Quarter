// Quarter by Quarter · Google sign-in, cloud sync, halaqa and Qur'an buddy (an ES module)
// ---- cloud sync: Google sign-in + Firestore (users/{uid}); works offline, local copy stays as before
const V = '11.0.2';
const box = document.getElementById('acct');
const TX = {
  en: { cta: 'Save my progress with Google', hint: 'so it stays safe and opens on any device', saved: 'Progress saved to', saving: 'Saving…', offline: 'Offline — will save when you’re back online', err: 'Couldn’t save — will retry', out: 'Sign out', fail: 'Sign-in didn’t finish. Try again.' },
  ar: { cta: 'احفظ تقدّمك بحساب Google', hint: 'عشان يفضل محفوظ ويفتح من أي جهاز', saved: 'تقدّمك محفوظ في', saving: 'جارٍ الحفظ…', offline: 'مفيش إنترنت — هيتحفظ أول ما يرجع', err: 'ماتحفظش — هنحاول تاني', out: 'تسجيل الخروج', fail: 'تسجيل الدخول ماكملش. جرّب تاني.' },
};
const tx = () => TX[document.documentElement.lang === 'ar' ? 'ar' : 'en'];
const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.8 6C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.8c-.5-1.5-.8-3.1-.8-4.8s.3-3.3.8-4.8l-7.8-6C1 16.5 0 20.1 0 24s1 7.5 2.7 10.8l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.2-13.5-10l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>';
const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let user = null, status = 'ok', failed = false, authKnown = false;
function draw() {
  const t = tx();
  // nothing to show until Firebase has loaded and reported who (if anyone) is signed in
  if (!fb || !authKnown) { box.hidden = true; return; }
  box.hidden = false;
  if (!user) {
    box.innerHTML = `<button type="button" class="gbtn" id="gIn">${G}${esc(t.cta)}</button><span>${esc(failed ? t.fail : t.hint)}</span>`;
    document.getElementById('gIn').onclick = signIn;
  } else {
    const label = status === 'busy' ? t.saving : status === 'off' ? t.offline : status === 'err' ? t.err : `${t.saved} <span class="who">${esc(user.email || user.displayName)}</span>`;
    box.innerHTML = `<span class="dot ${status === 'ok' ? '' : status}"></span><span>${label}</span><button type="button" class="linkbtn" id="gOut">${esc(t.out)}</button>`;
    document.getElementById('gOut').onclick = () => fb.signOut(fb.auth);
  }
}
new MutationObserver(() => { draw(); renderHalaqa(); renderBuddy(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

let fb = null;
async function boot() {
  let cfg;
  try { const r = await fetch('/__/firebase/init.json'); if (!r.ok) return; cfg = await r.json(); } catch (e) { return; } // not on Firebase Hosting: stay local-only
  if (/\.(web\.app|firebaseapp\.com)$/.test(location.hostname)) cfg.authDomain = location.hostname; // keeps redirect sign-in first-party
  const [appM, authM, fsM] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
  ]);
  const app = appM.initializeApp(cfg);
  const auth = authM.getAuth(app);
  await authM.setPersistence(auth, authM.browserLocalPersistence).catch(() => {});
  let db;
  try { db = fsM.initializeFirestore(app, { localCache: fsM.persistentLocalCache({ tabManager: fsM.persistentMultipleTabManager() }) }); }
  catch (e) { db = fsM.getFirestore(app); }
  fb = { auth, signOut: authM.signOut, authM, fsM, db };
  authM.getRedirectResult(auth).catch(() => { failed = true; draw(); });
  authM.onAuthStateChanged(auth, (u) => { user = u; failed = false; authKnown = true; attach(); draw(); hqWatch(); hqLoadPending(); renderHalaqa(); bdWatch(); bdLoadPending(); renderBuddy(); });
  draw();
}

async function signIn() {
  if (!fb) return;
  const { authM, auth } = fb; const p = new authM.GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  window.QBQ.signing = true;                   // no automatic reload while the Google window is open
  try {
    if (standalone) await authM.signInWithRedirect(auth, p);
    else await authM.signInWithPopup(auth, p);
  } catch (e) {
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) {
      try { await authM.signInWithRedirect(auth, p); return; } catch (e2) { /* fall through */ }
    }
    if (e.code !== 'auth/popup-closed-by-user') { failed = true; draw(); }
  } finally { window.QBQ.signing = false; }
}

// ---- sync
const DEV = (() => { try { let d = localStorage.getItem('qbq.dev'); if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem('qbq.dev', d); } return d; } catch (e) { return 'x'; } })();
let unsub = null, ref = null, timer = 0, pendingRemote = null;
const localT = () => (window.QBQ.get()._t || 0);
const setStatus = (s) => { if (status !== s) { status = s; draw(); } };
function push() {
  if (!ref) return;
  clearTimeout(timer);
  setStatus(navigator.onLine ? 'busy' : 'off');
  timer = setTimeout(async () => {
    const S = window.QBQ.get();
    try {
      await fb.fsM.setDoc(ref, { state: JSON.stringify(S), t: S._t || Date.now(), dev: DEV });
      setStatus(navigator.onLine ? 'ok' : 'off');
      hqPushSummary();
      bdPushSummary();
    } catch (e) { setStatus('err'); setTimeout(push, 8000); }
  }, 700);
}
const typing = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox' && a.type !== 'radio'; };
function applyRemote(d) {
  if (typing()) { pendingRemote = d; return; }
  pendingRemote = null;
  try { window.QBQ.apply(JSON.parse(d.state)); } catch (e) { /* bad payload: ignore */ }
}
document.addEventListener('focusout', () => setTimeout(() => { if (pendingRemote && !typing() && pendingRemote.t > localT()) applyRemote(pendingRemote); }, 50));
function attach() {
  if (unsub) { unsub(); unsub = null; }
  ref = null; window.QBQ.onSave = null;
  if (!user) return;
  const { fsM, db } = fb;
  ref = fsM.doc(db, window.QBQ.staging ? 'staging_users' : 'users', user.uid); // the test site keeps its own data
  window.QBQ.onSave = () => push();
  unsub = fsM.onSnapshot(ref, { includeMetadataChanges: false }, (snap) => {
    if (snap.metadata.hasPendingWrites) return;
    const d = snap.data();
    if (!d) { push(); return; }                 // first time on this account: upload this device's progress
    if (d.t > localT()) applyRemote(d);         // newer elsewhere: take it
    else if (d.t < localT()) push();            // this device is ahead: upload
    else setStatus(navigator.onLine ? 'ok' : 'off');
  }, () => setStatus('err'));
}
// ---- halaqa: a teacher creates one and shares an invite link; each student's weekly summary is visible to the teacher only
// groups/{id} = { owner, name, t }; groups/{id}/members/{uid} = the student's summary (written by the student)
const GC = () => (window.QBQ.staging ? 'staging_groups' : 'groups');
const HQ = { pending: null, pendingName: '', pendingErr: false, members: {}, subs: {}, armed: '', copied: '' };
{
  // the invite code survives a sign-in that reloads the page (installed app)
  const p = new URLSearchParams(location.search), j = p.get('join');
  if (j && /^[a-z0-9]{6,24}$/.test(j)) {
    try { sessionStorage.setItem('qbq.join', j); } catch (e) { /* private mode */ }
    p.delete('join');
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
  }
  try { HQ.pending = sessionStorage.getItem('qbq.join') || null; } catch (e) { HQ.pending = j || null; }
}
const hqDonePending = () => { HQ.pending = null; try { sessionStorage.removeItem('qbq.join'); } catch (e) { /* private mode */ } };
const hqId = () => { const a = new Uint8Array(10); crypto.getRandomValues(a); return [...a].map((x) => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''); };
const memberRef = (gid, uid) => fb.fsM.doc(fb.db, GC(), gid, 'members', uid);
async function hqPushSummary() {
  const S = window.QBQ.get();
  if (!fb || !user || !S.halaqa) return;
  try { await fb.fsM.setDoc(memberRef(S.halaqa.id, user.uid), window.QBQ.summary()); } catch (e) { /* retried on the next save */ }
}
function hqWatch() {
  const S = window.QBQ.get(), want = new Set(user ? (S.myGroups || []).map((g) => g.id) : []);
  for (const id of Object.keys(HQ.subs)) if (!want.has(id)) { HQ.subs[id](); delete HQ.subs[id]; delete HQ.members[id]; }
  for (const id of want) if (!HQ.subs[id]) {
    HQ.subs[id] = fb.fsM.onSnapshot(fb.fsM.collection(fb.db, GC(), id, 'members'), (snap) => {
      HQ.members[id] = snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
      renderHalaqa();
    }, () => { HQ.members[id] = null; renderHalaqa(); });
  }
}
async function hqLoadPending() {
  if (!HQ.pending || !user || HQ.pendingName || HQ.pendingErr) return;
  try {
    const d = await fb.fsM.getDoc(fb.fsM.doc(fb.db, GC(), HQ.pending));
    if (d.exists()) HQ.pendingName = d.data().name; else HQ.pendingErr = true;
  } catch (e) { HQ.pendingErr = true; }
  renderHalaqa();
}
function renderHalaqa() {
  const card = document.getElementById('hqCard');
  if (!card) return;
  card.hidden = !fb || !authKnown;
  if (card.hidden) return;
  hqWatch();                                     // the list may just have arrived from the cloud
  const f = window.QBQ.FX(), S = window.QBQ.get(), ar = document.documentElement.lang === 'ar';
  const num = window.QBQ.num;
  document.getElementById('hqTitle').textContent = f.hqTitle;
  document.getElementById('hqLede').textContent = f.hqLede;
  let h = '';
  if (!user) {
    h = `<p class="hint">${esc(HQ.pending ? f.hqSignInJoin : f.hqSignIn)}</p>`;
  } else {
    if (HQ.pending && !(S.halaqa && S.halaqa.id === HQ.pending)) {
      if (HQ.pendingErr) h += `<p class="hq-note">${esc(f.hqNotFound)}</p>`;
      else if (HQ.pendingName) h += `<div class="hq-join"><p>${esc(f.hqJoinQ(HQ.pendingName))}</p><div class="keep-actions"><button type="button" class="toggle save" data-hq="join">${esc(f.hqJoin)}</button><button type="button" class="toggle" data-hq="nojoin">${esc(f.hqNotNow)}</button></div></div>`;
    }
    if (S.halaqa) h += `<div class="hq-in"><p>${esc(f.hqIn(S.halaqa.name))}</p><button type="button" class="linkbtn" data-hq="leave">${esc(HQ.armed === 'leave' ? f.hqSure : f.hqLeave)}</button></div>`;
    for (const g of S.myGroups || []) {
      const link = `${location.origin}/?join=${g.id}`, ms = HQ.members[g.id];
      h += `<div class="hq-group"><div class="qh"><strong>${esc(g.name)}</strong><span>${ms ? esc(f.hqMembers(num(ms.length))) : ''}</span></div>
        <div class="hq-link"><input type="text" readonly value="${esc(link)}" aria-label="${esc(f.hqInvite)}">
        <button type="button" class="toggle" data-hq="copy" data-id="${g.id}">${esc(HQ.copied === g.id ? f.hqCopied : f.hqCopy)}</button>
        ${navigator.share ? `<button type="button" class="toggle" data-hq="share" data-id="${g.id}">${esc(f.hqShare)}</button>` : ''}</div>`;
      if (ms === null) h += `<p class="hint">${esc(f.hqErr)}</p>`;
      else if (ms && !ms.length) h += `<p class="hint">${esc(f.hqNone)}</p>`;
      else if (ms) h += `<ul class="hq-list">${ms.sort((a, b) => (b.t || 0) - (a.t || 0)).map((m) => {
        const nm = (ar ? m.nameAr || m.name : m.name || m.nameAr) || f.hqStudent;
        const cur = m.week === window.QBQ.week;
        const range = m.from && m.to ? window.QBQ.fmt(m.from, m.to) : '—';
        const stats = cur ? `${f.hqTicked(num(m.done || 0), num(m.total || 0))}${m.tasmee ? ` · ${f.hqTasmee}` : ''}` : f.hqSeen(new Date(m.t || 0).toLocaleDateString(ar ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short' }));
        return `<li class="hq-m${cur && m.total && m.done / m.total >= 0.8 ? ' good' : ''}"><div class="qh"><strong>${esc(nm)}</strong><span>${esc(stats)}</span></div>
          <div class="hq-sub">${esc(range)}${m.weeks > 1 ? ` · ${esc(f.hqWeek(num(m.wk), num(m.weeks)))}` : ''} · ${esc(f.hqMem(num(m.mem || 0)))}${m.streak > 1 ? ` · ${esc(f.hqStreak(num(m.streak)))}` : ''}</div></li>`;
      }).join('')}</ul>`;
      h += `<button type="button" class="linkbtn hq-del" data-hq="del" data-id="${g.id}">${esc(HQ.armed === 'del' + g.id ? f.hqSure : f.hqDelete)}</button></div>`;
    }
    h += `<details class="hq-create"${(S.myGroups || []).length ? '' : ''}><summary>${esc(f.hqCreate)}</summary>
      <div class="name-row"><input type="text" id="hqName" maxlength="60" placeholder="${esc(f.hqNamePh)}"><button type="button" class="toggle save" data-hq="create">${esc(f.hqCreateBtn)}</button></div>
      <p class="hint">${esc(f.hqCreateNote)}</p></details>`;
  }
  const body = document.getElementById('hqBody');
  if (body.contains(document.activeElement) && document.activeElement.id === 'hqName') return;
  const open = body.querySelector('.hq-create') && body.querySelector('.hq-create').open;
  body.innerHTML = h;
  if (open && body.querySelector('.hq-create')) body.querySelector('.hq-create').open = true;
}
async function hqAction(b) {
  const act = b.dataset.hq, id = b.dataset.id, S = window.QBQ.get(), f = window.QBQ.FX();
  if (!fb || !user) return;
  const { fsM, db } = fb;
  try {
    if (act === 'create') {
      const name = (document.getElementById('hqName').value || '').trim().slice(0, 60);
      if (!name) { document.getElementById('hqName').focus(); return; }
      const gid = hqId();
      await fsM.setDoc(fsM.doc(db, GC(), gid), { owner: user.uid, name, t: Date.now() });
      window.QBQ.set({ myGroups: [...(S.myGroups || []), { id: gid, name }] });
    } else if (act === 'join') {
      window.QBQ.set({ halaqa: { id: HQ.pending, name: HQ.pendingName } });
      await fsM.setDoc(memberRef(HQ.pending, user.uid), window.QBQ.summary());
      hqDonePending();
    } else if (act === 'nojoin') {
      hqDonePending();
    } else if (act === 'leave') {
      if (HQ.armed !== 'leave') { HQ.armed = 'leave'; setTimeout(() => { HQ.armed = ''; renderHalaqa(); }, 4000); renderHalaqa(); return; }
      HQ.armed = '';
      const g = S.halaqa;
      window.QBQ.set({ halaqa: null });
      await fsM.deleteDoc(memberRef(g.id, user.uid)).catch(() => {});
    } else if (act === 'del') {
      if (HQ.armed !== 'del' + id) { HQ.armed = 'del' + id; setTimeout(() => { HQ.armed = ''; renderHalaqa(); }, 4000); renderHalaqa(); return; }
      HQ.armed = '';
      for (const m of HQ.members[id] || []) await fsM.deleteDoc(memberRef(id, m.uid)).catch(() => {});
      await fsM.deleteDoc(fsM.doc(db, GC(), id)).catch(() => {});
      window.QBQ.set({ myGroups: (S.myGroups || []).filter((g) => g.id !== id) });
    } else if (act === 'copy') {
      await navigator.clipboard.writeText(`${location.origin}/?join=${id}`);
      HQ.copied = id; setTimeout(() => { HQ.copied = ''; renderHalaqa(); }, 2000);
    } else if (act === 'share') {
      const g = (S.myGroups || []).find((x) => x.id === id);
      await navigator.share({ title: g ? g.name : '', text: f.hqShareText(g ? g.name : ''), url: `${location.origin}/?join=${id}` }).catch(() => {});
    }
  } catch (e) { alert(f.hqErr); }
  hqWatch(); renderHalaqa();
}
document.getElementById('hqBody').addEventListener('click', (e) => { const b = e.target.closest('[data-hq]'); if (b) hqAction(b); });
window.QBQ.renderHalaqa = renderHalaqa;
// ---- Qur'an buddies: pairs of friends who see each other's week. You can have several; each is its own pair, so buddies
// don't see one another. pairs/{id} = { a, b, aName, t } (b is empty until the friend accepts);
// pairs/{id}/members/{uid} = each one's summary, readable by the two of them only
const PC = () => (window.QBQ.staging ? 'staging_pairs' : 'pairs');
const BD_MAX = 10;
const BD = { pending: null, inviter: '', pendingErr: false, w: {}, cheered: new Set(), armed: '', copied: '' }; // w: id → { pair, other, otherUid, unsubs }
{
  const p = new URLSearchParams(location.search), j = p.get('buddy');
  if (j && /^[a-z0-9]{6,24}$/.test(j)) {
    try { sessionStorage.setItem('qbq.buddy', j); } catch (e) { /* private mode */ }
    p.delete('buddy');
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
  }
  try { BD.pending = sessionStorage.getItem('qbq.buddy') || null; } catch (e) { BD.pending = j || null; }
}
const bdList = () => window.QBQ.get().buddies || [];
const bdDrop = (id) => window.QBQ.set({ buddies: bdList().filter((b) => b.id !== id) });
const bdDonePending = () => { BD.pending = null; BD.inviter = ''; BD.pendingErr = false; try { sessionStorage.removeItem('qbq.buddy'); } catch (e) { /* private mode */ } };
const bdLink = (id) => `${location.origin}/?buddy=${id}`;
async function bdPushOne(id) {
  const w = BD.w[id];
  if (!fb || !user || !w || !w.pair) return;
  // encouragement goes only to the buddy it was meant for
  try { await fb.fsM.setDoc(fb.fsM.doc(fb.db, PC(), id, 'members', user.uid), window.QBQ.summary((window.QBQ.get().cheers || {})[id])); } catch (e) { /* retried on the next save */ }
}
const bdPushSummary = () => Promise.all(Object.keys(BD.w).map(bdPushOne));
function bdUnwatch(id) {
  const w = BD.w[id];
  if (!w) return;
  delete BD.w[id];
  if (w.unsubPair) w.unsubPair();
  if (w.unsubOther) w.unsubOther();
}
function bdWatch() {
  const want = user ? bdList().map((b) => b.id) : [];
  Object.keys(BD.w).filter((id) => !want.includes(id)).forEach(bdUnwatch);
  want.filter((id) => !BD.w[id]).forEach((id) => {
    const w = BD.w[id] = { pair: null, other: null, otherUid: '', unsubPair: null, unsubOther: null };
    w.unsubPair = fb.fsM.onSnapshot(fb.fsM.doc(fb.db, PC(), id), (snap) => {
      if (BD.w[id] !== w) return;
      if (!snap.exists()) {
        if (snap.metadata.fromCache) return;      // offline and not known yet: not the same as ended
        bdUnwatch(id); bdDrop(id);                // the other side ended it
        return;
      }
      const first = !w.pair;
      w.pair = snap.data();
      const other = w.pair.a === user.uid ? w.pair.b : w.pair.a;
      if (other && other !== w.otherUid) {
        if (w.unsubOther) w.unsubOther();
        w.otherUid = other;
        w.unsubOther = fb.fsM.onSnapshot(fb.fsM.doc(fb.db, PC(), id, 'members', other), (m) => { w.other = m.exists() ? m.data() : null; renderBuddy(); }, () => { w.other = null; renderBuddy(); });
        bdPushOne(id);
      } else if (first) bdPushOne(id);
      renderBuddy();
    }, () => renderBuddy());
  });
}
async function bdLoadPending() {
  if (!BD.pending || !user || BD.inviter || BD.pendingErr) return;
  if (bdList().some((b) => b.id === BD.pending)) { bdDonePending(); renderBuddy(); return; } // already your buddy, or your own link
  try {
    const d = await fb.fsM.getDoc(fb.fsM.doc(fb.db, PC(), BD.pending));
    if (d.exists() && d.data().a === user.uid) bdDonePending();
    else if (d.exists() && !d.data().b) BD.inviter = d.data().aName || '…';
    else BD.pendingErr = true;
  } catch (e) { BD.pendingErr = true; }
  renderBuddy();
}
function bdCardHtml(id, f, ar, num) {
  const w = BD.w[id] || {}, m = w.other;
  if (!w.pair) return `<div class="bd-one"><p class="hint">…</p></div>`; // still loading
  if (!w.pair.b) return `<div class="bd-one"><p>${esc(f.bdWaiting)}</p><div class="hq-link"><input type="text" readonly value="${esc(bdLink(id))}" aria-label="${esc(f.bdInviteLink)}">
    <button type="button" class="toggle" data-bd="copy" data-id="${id}">${esc(BD.copied === id ? f.hqCopied : f.hqCopy)}</button>
    ${navigator.share ? `<button type="button" class="toggle" data-bd="share" data-id="${id}">${esc(f.hqShare)}</button>` : ''}</div>
    <p class="hint">${esc(f.bdOne)}</p>
    <button type="button" class="linkbtn hq-del" data-bd="end" data-id="${id}">${esc(BD.armed === id ? f.hqSure : f.bdCancel)}</button></div>`;
  const end = `<button type="button" class="linkbtn hq-del" data-bd="end" data-id="${id}">${esc(BD.armed === id ? f.hqSure : f.bdEnd)}</button>`;
  if (!m) return `<div class="bd-one"><p class="hint">${esc(f.bdNoData)}</p>${end}</div>`;
  const nm = (ar ? m.nameAr || m.name : m.name || m.nameAr) || f.bdYou, cur = m.week === window.QBQ.week, sep = ar ? ' — ' : ' · ';
  const range = m.from && m.to ? window.QBQ.fmt(m.from, m.to) : '—';
  const stats = cur ? `${f.hqTicked(num(m.done || 0), num(m.total || 0))}${m.tasmee ? `${sep}${f.hqTasmee}` : ''}` : f.hqSeen(new Date(m.t || 0).toLocaleDateString(ar ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short' }));
  const sub = [range, m.weeks > 1 ? f.hqWeek(num(m.wk), num(m.weeks)) : '', f.hqMem(num(m.mem || 0)), m.streak > 1 ? f.hqStreak(num(m.streak)) : ''].filter(Boolean).join(sep);
  return `<div class="bd-one"><div class="hq-m${cur && m.total && m.done / m.total >= 0.8 ? ' good' : ''}"><div class="qh"><strong>${esc(nm)}</strong><span>${esc(stats)}</span></div>
      <div class="hq-sub">${esc(sub)}</div>
      <div class="hq-bar"><span style="--p:${cur && m.total ? Math.min(1, m.done / m.total) : 0}"></span></div></div>
    ${m.cheer && Date.now() - m.cheer < 2 * 864e5 ? `<p class="bd-cheer">${esc(f.bdGotCheer(nm))}</p>` : ''}
    <div class="keep-actions"><button type="button" class="toggle save" data-bd="cheer" data-id="${id}"${BD.cheered.has(id) ? ' disabled' : ''}>${esc(BD.cheered.has(id) ? f.bdCheered : f.bdCheer(nm))}</button></div>${end}</div>`;
}
function renderBuddy() {
  const card = document.getElementById('bdCard');
  if (!card) return;
  card.hidden = !fb || !authKnown;
  if (card.hidden) return;
  bdWatch();                                     // the list may just have arrived from the cloud
  const f = window.QBQ.FX(), ar = document.documentElement.lang === 'ar', num = window.QBQ.num, list = bdList();
  document.getElementById('bdTitle').textContent = f.bdTitle;
  document.getElementById('bdLede').textContent = f.bdLede;
  let h = '';
  if (!user) h = `<p class="hint">${esc(BD.pending ? f.bdSignInJoin : f.bdSignIn)}</p>`;
  else {
    const full = list.length >= BD_MAX;
    if (BD.pending && BD.pendingErr) h += `<p class="hq-note">${esc(f.bdNotFound)}</p>`;
    else if (BD.pending && BD.inviter) h += `<div class="hq-join"><p>${esc(f.bdInviteQ(BD.inviter))}</p><div class="keep-actions">${full ? '' : `<button type="button" class="toggle save" data-bd="accept">${esc(f.bdAccept)}</button>`}<button type="button" class="toggle" data-bd="nojoin">${esc(f.bdNotNow)}</button></div></div>`;
    // friends first, then the invitations still waiting
    const on = (id) => !!(BD.w[id] && BD.w[id].pair && BD.w[id].pair.b);
    h += [...list.filter((b) => on(b.id)), ...list.filter((b) => !on(b.id))].map((b) => bdCardHtml(b.id, f, ar, num)).join('');
    h += full ? `<p class="hint">${esc(f.bdFull(num(BD_MAX)))}</p>` : `<button type="button" class="toggle${list.length ? '' : ' save'}" data-bd="invite">${esc(list.length ? f.bdInviteMore : f.bdInvite)}</button>`;
  }
  document.getElementById('bdBody').innerHTML = h;
}
async function bdAction(b) {
  const act = b.dataset.bd, id = b.dataset.id, f = window.QBQ.FX();
  if (!fb || !user) return;
  if (!navigator.onLine && (act === 'invite' || act === 'accept')) { alert(f.hqErr); return; }
  const { fsM, db } = fb;
  try {
    if (act === 'invite') {
      if (bdList().length >= BD_MAX) return;
      b.disabled = true;
      const nid = hqId(), s = window.QBQ.summary();
      const aName = ((document.documentElement.lang === 'ar' && s.nameAr) || s.name || user.displayName || '').slice(0, 40);
      await fsM.setDoc(fsM.doc(db, PC(), nid), { a: user.uid, b: null, aName, t: Date.now() });
      window.QBQ.set({ buddies: [...bdList(), { id: nid }] });
    } else if (act === 'accept') {
      const pid = BD.pending;
      if (!pid || bdList().length >= BD_MAX) return;
      b.disabled = true;
      await fsM.updateDoc(fsM.doc(db, PC(), pid), { b: user.uid, t: Date.now() });
      bdDonePending();
      window.QBQ.set({ buddies: [...bdList(), { id: pid }] });
    } else if (act === 'nojoin') {
      bdDonePending();
    } else if (act === 'end') {
      if (BD.armed !== id) { BD.armed = id; setTimeout(() => { if (BD.armed === id) { BD.armed = ''; renderBuddy(); } }, 4000); renderBuddy(); return; }
      BD.armed = '';
      bdUnwatch(id);
      bdDrop(id);                                 // gone here at once; the friend's side follows
      fsM.deleteDoc(fsM.doc(db, PC(), id, 'members', user.uid)).catch(() => {});
      fsM.deleteDoc(fsM.doc(db, PC(), id)).catch(() => {});
    } else if (act === 'cheer') {
      BD.cheered.add(id);
      window.QBQ.set({ cheers: { ...(window.QBQ.get().cheers || {}), [id]: Date.now() } });
      await bdPushOne(id);
    } else if (act === 'copy') {
      await navigator.clipboard.writeText(bdLink(id));
      BD.copied = id; setTimeout(() => { BD.copied = ''; renderBuddy(); }, 2000);
    } else if (act === 'share') {
      await navigator.share({ text: f.bdShareText, url: bdLink(id) }).catch(() => {});
    }
  } catch (e) { alert(f.hqErr); }
  bdWatch(); renderBuddy();
}
document.getElementById('bdBody').addEventListener('click', (e) => { const b = e.target.closest('[data-bd]'); if (b) bdAction(b); });
window.QBQ.renderBuddy = renderBuddy;
// an invite link opens the page where it can be accepted
if ((HQ.pending || BD.pending) && window.QBQ.goPage) window.QBQ.goPage('more');
addEventListener('online', () => { if (ref) push(); });
addEventListener('offline', () => { if (ref) setStatus('off'); });
boot().catch(() => {});
// ---- a short opinion about a feature being tried out: sent only when the user presses send, and never read back here
window.QBQ.signedIn = () => !!user;
window.QBQ.sendOpinion = async ({ about, good, text, info }) => {
  if (!user || !fb) throw new Error('signed out');
  if (!navigator.onLine) throw new Error('offline');
  const t = Date.now(), minute = new Date(t).toISOString().slice(0, 16).replace(/\D/g, '');
  const sent = fb.fsM.setDoc(fb.fsM.doc(fb.db, window.QBQ.staging ? 'staging_feedback' : 'feedback', `${user.uid}_${minute}`), { uid: user.uid, about, good, text: text.slice(0, 600), info: info.slice(0, 400), t });
  await Promise.race([sent, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 12000))]);
};
