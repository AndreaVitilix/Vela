import { renderBarca } from './views/barca.js';
import { renderTeoria } from './views/teoria.js';
import { renderManovre } from './views/manovre.js';
import { renderAllenati } from './views/allenati.js';
import { renderOrmeggi } from './views/ormeggi.js';
import { $$ } from './util.js';

const view = document.getElementById('view');
let current = null; // { name, api }

const ROUTES = [
  { name: 'barca', match: (h) => (h === '' || h === 'barca' ? '' : h.startsWith('parte-') ? h.slice(6) : null), render: renderBarca },
  { name: 'teoria', match: (h) => (h === 'teoria' ? '' : h.startsWith('teoria-') ? h.slice(7) : null), render: renderTeoria },
  { name: 'manovre', match: (h) => (h === 'manovre' ? '' : h.startsWith('manovra-') ? h.slice(8) : null), render: renderManovre },
  { name: 'ormeggi', match: (h) => (h === 'ormeggi' ? '' : h.startsWith('ormeggio-') ? h.slice(9) : null), render: renderOrmeggi },
  { name: 'allenati', match: (h) => (h === 'allenati' ? '' : h.startsWith('quiz-') ? h.slice(5) : null), render: renderAllenati },
];

function route() {
  const h = decodeURIComponent(location.hash.replace(/^#/, ''));
  let r = null, arg = null;
  for (const x of ROUTES) {
    const m = x.match(h);
    if (m !== null) { r = x; arg = m || null; break; }
  }
  if (!r) { r = ROUTES[0]; arg = null; }
  for (const a of $$('.mainnav a')) a.classList.toggle('is-on', a.dataset.nav === r.name);
  if (current && current.name === r.name && current.api?.update) {
    current.api.update(arg);
    return;
  }
  current?.api?.destroy?.();
  view.innerHTML = '';
  window.scrollTo(0, 0);
  const api = r.render(view, arg);
  current = { name: r.name, api };
}

window.addEventListener('hashchange', route);
route();

// tema chiaro / scuro (preferenza solo locale)
const themeBtn = document.getElementById('themeBtn');
try {
  const saved = localStorage.getItem('vela-theme');
  if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
} catch { /* nessuna preferenza salvata */ }
themeBtn?.addEventListener('click', () => {
  const root = document.documentElement;
  const isDark = root.dataset.theme ? root.dataset.theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  const next = isDark ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('vela-theme', next); } catch { /* ignora */ }
});
