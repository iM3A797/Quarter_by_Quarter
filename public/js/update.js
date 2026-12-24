// Quarter by Quarter · keeping an open app up to date. A phone can keep the app in memory for days, so coming back to it
// looks for a new version. The page then reloads by itself, but not over a recording, playing audio, a quiz, a dialog, typing or a sign-in.
'use strict';

(() => {
  const sw = navigator.serviceWorker;
  if (!sw) return;
  let had = !!sw.controller;                   // on a first visit there is no older version to replace
  let reg = null, fresh = false, going = false;
  const shown = (id) => { const e = document.getElementById(id); return !!e && !e.hidden; };
  const busy = () => {
    const a = document.getElementById('plAudio'), e = document.activeElement;
    return (a && !a.paused) || shown('qzRun') || shown('onboard') || shown('shareDlg')
      || (e && (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && !/^(checkbox|radio)$/.test(e.type))))
      || !!(window.QBQ && (window.QBQ.signing || window.QBQ.recording));
  };
  const swap = () => { if (fresh && !going && !busy()) { going = true; location.reload(); } };
  const look = () => { if (reg) reg.update().catch(() => { /* offline: next time */ }); };
  sw.addEventListener('controllerchange', () => { if (had) { fresh = true; swap(); } had = true; });
  document.addEventListener('visibilitychange', () => { swap(); if (document.visibilityState === 'visible') look(); });
  addEventListener('pageshow', (e) => { if (e.persisted) look(); });
  addEventListener('load', () => { sw.register('/sw.js', { updateViaCache: 'none' }).then((r) => { reg = r; look(); }).catch(() => { /* no offline copy */ }); });
})();
