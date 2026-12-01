// Quarter by Quarter · pages: Today, My plan, Listen, Quiz, More, chosen from the tab bar.
// The page is in the address (#today, #plan, …) so the phone's back button returns to the previous one.
'use strict';

const PAGES = ['today', 'plan', 'listen', 'quiz', 'more'];
const PAGE_TXT = {
  en: { lbl: 'Pages', today: 'Today', plan: 'My plan', listen: 'Listen', quiz: 'Quiz', more: 'More' },
  ar: { lbl: 'الصفحات', today: 'اليوم', plan: 'خطتي', listen: 'استمع', quiz: 'اختبر', more: 'المزيد' },
};
const PAGE_ICON = {
  today: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M9 14.5l2 2 4-4"/></svg>',
  plan: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></svg>',
  listen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="6" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="6" rx="1.5"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4"/><path d="M12 16.8v.2"/></svg>',
  more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/></svg>',
};
let page = 'today';
function renderTabs() {
  const t = PAGE_TXT[S.lang] || PAGE_TXT.en;
  $('#tabs').setAttribute('aria-label', t.lbl);
  $('#tabs').innerHTML = PAGES.map((p) => `<button type="button" class="tab" data-p="${p}"${p === page ? ' aria-current="page"' : ''}>${PAGE_ICON[p]}<span>${esc(t[p])}</span></button>`).join('');
}
function goPage(p, keepScroll) {
  page = PAGES.includes(p) ? p : 'today';
  document.body.dataset.tab = page;
  renderTabs();
  if (location.hash.slice(1) !== page) history.replaceState(null, '', `${location.pathname}${location.search}#${page}`);
  if (!keepScroll) window.scrollTo(0, 0);
}
function setupPages() {
  $('#tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.tab');
    if (!b || b.dataset.p === page) return;
    location.hash = b.dataset.p;               // a history entry, so "back" returns here
  });
  addEventListener('hashchange', () => goPage(location.hash.slice(1)));
  window.QBQ.goPage = goPage;
  goPage(location.hash.slice(1), true);
}
