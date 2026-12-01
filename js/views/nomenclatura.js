// Nomenclatura a tavole: scegli un nome e tocca il punto giusto sul disegno della barca.
import { TAVOLE } from '../data/tavole.js';
import { PARTS } from '../data/parts.js';
import { store } from '../store.js';
import { $, $$, esc, shuffle } from '../util.js';

function bestOf(id) {
  return store.quizzes().filter((q) => q.kind === 'tavola-' + id).reduce((m, q) => Math.max(m, q.score / q.total), -1);
}

export function renderNomenclatura(root, plateId) {
  const cleanups = [];
  if (!plateId) {
    const total = TAVOLE.reduce((n, t) => n + t.build().items.length, 0);
    root.innerHTML = `<div class="page">
      <p style="margin-bottom:12px"><a href="#allenati">← Allenati</a></p>
      <header class="page-head"><span class="eyebrow">Nomenclatura</span><h1>Etichetta la barca</h1>
      <p>Il disegno della barca è accanto all'elenco dei nomi: scegli un nome e tocca il punto giusto, finché li hai messi tutti. ${TAVOLE.length} tavole, ${total} voci, dagli angoli delle vele ai fanali. In modalità studio vedi tutti i nomi con la spiegazione.</p></header>
      <div class="train-grid">${TAVOLE.map((t, i) => {
        const n = t.build().items.length;
        const b = bestOf(t.id);
        return `<a class="train-card" href="#quiz-tavola-${t.id}"><span class="eyebrow">Tavola ${i + 1}</span><h3>${esc(t.title)}</h3><p>${esc(t.intro)}</p>
          <div style="display:grid;gap:6px">${b >= 0 ? `<div class="bar"><i style="width:${Math.round(b * 100)}%"></i></div>` : ''}<span class="meta">${n} voci${b >= 0 ? ` · migliore: ${Math.round(b * 100)}% al primo colpo` : ''}</span></div></a>`;
      }).join('')}
      <a class="train-card" href="#barca" id="toList3d"><span class="eyebrow">Barca 3D</span><h3>Etichetta la barca 3D</h3><p>Lo stesso esercizio sulla barca 3D: scegli il nome dall'elenco e clicca la parte. Le etichette restano sulla barca man mano che le trovi.</p><span class="meta">48 parti</span></a>
      </div></div>`;
    $('#toList3d', root).addEventListener('click', () => { try { sessionStorage.setItem('vela-open-quiz', 'list'); } catch { /* ignora */ } });
    return { destroy() {} };
  }

  const idx = TAVOLE.findIndex((t) => t.id === plateId);
  const T = TAVOLE[idx];
  if (!T) { root.innerHTML = '<div class="page"><p>Tavola non trovata. <a href="#quiz-nomenclatura">Torna alle tavole</a></p></div>'; return { destroy() {} }; }
  const next = TAVOLE[idx + 1];

  let mode = 'ex';
  let order = [];
  let placed = new Map(); // id → al primo colpo?
  let wrong = {};
  let errors = 0;
  let selName = null, selDot = null;
  let finished = false;

  const itemsOf = () => T.build(mode === 'study').items;
  const byId = (id) => itemsOf().find((x) => x.id === id);
  const descOf = (it) => it.desc ?? PARTS[it.part]?.desc ?? '';

  root.innerHTML = `<div class="page tav">
    <p style="margin-bottom:12px"><a href="#quiz-nomenclatura">← Tutte le tavole</a></p>
    <header class="page-head"><span class="eyebrow">Nomenclatura · tavola ${idx + 1} di ${TAVOLE.length}</span><h1>${esc(T.title)}</h1>
      <p>Scegli un nome dall'elenco e tocca il punto giusto sul disegno, oppure il contrario: prima il punto, poi il nome.</p></header>
    <div class="tav-grid">
      <div class="tav-board-wrap">
        <div class="tav-board" id="tBoard"></div>
        <div class="tav-feedback" id="tFb" aria-live="polite"></div>
      </div>
      <div class="tav-side">
        <div class="seg" role="group" aria-label="Modalità"><button type="button" data-mode="ex" aria-pressed="true">Esercizio</button><button type="button" data-mode="study" aria-pressed="false">Studio</button></div>
        <div class="tav-progress" id="tProg"></div>
        <ul class="tav-names" id="tNames"></ul>
        <div class="chips">
          <button type="button" class="btn small" id="tRestart">Ricomincia</button>
          ${next ? `<a class="btn small ghost" href="#quiz-tavola-${next.id}">Tavola successiva: ${esc(next.title)} →</a>` : '<a class="btn small ghost" href="#quiz-nomenclatura">Tutte le tavole</a>'}
        </div>
      </div>
    </div>
  </div>`;

  function start() {
    order = shuffle(itemsOf().map((x) => x.id));
    placed = new Map();
    wrong = {};
    errors = 0;
    selName = null; selDot = null;
    finished = false;
    feedback(mode === 'ex' ? 'Scegli un nome a destra, poi tocca il suo punto sul disegno.' : 'Tocca un punto o un nome per leggere la spiegazione.');
    draw();
  }

  function labelSvg(it, cls = '') {
    if (it.lx != null) {
      // etichetta in posizione dedicata, con linea guida verso il punto
      const tx = it.lx, ty = it.ly;
      const ax = it.a === 'end' ? tx + 4 : it.a === 'start' ? tx - 4 : tx;
      const ay = ty - 5;
      const d = Math.hypot(ax - it.x, ay - it.y);
      const k = d > 1 ? Math.max(0, (d - 11) / d) : 0;
      const lead = d > 24 ? `<line class="hs-lead" x1="${(it.x + (ax - it.x) * (10 / d)).toFixed(1)}" y1="${(it.y + (ay - it.y) * (10 / d)).toFixed(1)}" x2="${(it.x + (ax - it.x) * k).toFixed(1)}" y2="${(it.y + (ay - it.y) * k).toFixed(1)}"/>` : '';
      return `${lead}<text class="hs-lbl ${cls}" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${it.a ?? 'start'}">${esc(it.name)}</text>`;
    }
    const off = { r: [15, 5, 'start'], l: [-15, 5, 'end'], t: [0, -16, 'middle'], b: [0, 26, 'middle'] }[it.side ?? 'r'];
    return `<text class="hs-lbl ${cls}" x="${(it.x + off[0]).toFixed(1)}" y="${(it.y + off[1]).toFixed(1)}" text-anchor="${off[2]}">${esc(it.name)}</text>`;
  }

  function draw() {
    const P = T.build(mode === 'study');
    const items = P.items;
    const dots = items.map((it, i) => {
      const cls = ['hs'];
      if (mode === 'ex' && placed.has(it.id)) cls.push('done', placed.get(it.id) ? 'first' : 'retry');
      if (selDot === it.id || (mode === 'study' && selName === it.id)) cls.push('sel');
      return `<g class="${cls.join(' ')}" data-id="${it.id}" transform="translate(${it.x.toFixed(1)},${it.y.toFixed(1)})" tabindex="0" role="button" aria-label="${mode === 'study' || placed.has(it.id) ? esc(it.name) : `Punto ${i + 1}`}"><circle class="hs-hit" r="17"/><circle class="hs-dot" r="9"/><circle class="hs-core" r="2.6"/></g>`;
    }).join('');
    const labels = items.filter((it) => mode === 'study' || placed.has(it.id)).map((it) => labelSvg(it, mode === 'study' && selName === it.id ? 'sel' : '')).join('');
    $('#tBoard', root).innerHTML = `<svg class="tav-svg" viewBox="${P.viewBox}" role="group" aria-label="Disegno: ${esc(T.title)}">${P.svg}<g>${labels}</g><g>${dots}</g></svg>`;
    for (const g of $$('.hs', root)) {
      const act = () => clickDot(g.dataset.id);
      g.addEventListener('click', act);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    }
    const list = mode === 'study' ? items.map((x) => x.id) : order;
    $('#tNames', root).innerHTML = list.map((id) => {
      const it = byId(id);
      const done = mode === 'ex' && placed.has(id);
      return `<li><button type="button" class="tav-name ${done ? (placed.get(id) ? 'done' : 'done retry') : ''}" data-name="${id}" aria-pressed="${selName === id}" ${done ? 'disabled' : ''}>${done ? '✓ ' : ''}${esc(it.name)}${wrong[id] && !done ? ` <span class="mono ko">×${wrong[id]}</span>` : ''}</button></li>`;
    }).join('');
    for (const b of $$('[data-name]', root)) b.addEventListener('click', () => clickName(b.dataset.name));
    const n = items.length;
    const first = [...placed.values()].filter(Boolean).length;
    $('#tProg', root).innerHTML = mode === 'ex'
      ? `<div class="bar"><i style="width:${Math.round((placed.size / n) * 100)}%"></i></div><span class="mono">${placed.size}/${n} piazzati · ${first} al primo colpo · ${errors} errori</span>`
      : `<span class="mono muted">${n} voci · modalità studio</span>`;
  }

  function feedback(html, cls = '') {
    const fb = $('#tFb', root);
    fb.className = 'tav-feedback ' + cls;
    fb.innerHTML = html;
  }

  function explain(it, prefix = '') {
    const d = descOf(it);
    return `${prefix}<b>${esc(it.name)}</b>${d ? ` — ${d}` : ''}${it.part && PARTS[it.part] ? ` <a href="#parte-${it.part}">Vedi in 3D →</a>` : ''}`;
  }

  function clickName(id) {
    if (mode === 'study') { selName = id; feedback(explain(byId(id))); draw(); return; }
    if (finished || placed.has(id)) return;
    if (selDot) { check(id, selDot); return; }
    selName = selName === id ? null : id;
    if (selName) feedback(`Dov'è <b>${esc(byId(id).name)}</b>? Tocca il punto sul disegno.${wrong[id] >= 2 ? ' <button type="button" class="btn small" id="tHint">Mostrami dov\'è</button>' : ''}`);
    draw();
    bindHint();
  }

  function clickDot(id) {
    if (mode === 'study') { selName = id; feedback(explain(byId(id))); draw(); return; }
    if (finished) return;
    if (placed.has(id)) { feedback(explain(byId(id))); return; }
    if (selName) { check(selName, id); return; }
    selDot = selDot === id ? null : id;
    if (selDot) feedback('Hai scelto un punto: ora scegli il suo nome nell\'elenco.');
    draw();
  }

  function check(nameId, dotId) {
    const it = byId(nameId);
    if (nameId === dotId) {
      const firstTry = !wrong[nameId];
      placed.set(nameId, firstTry);
      store.answer(`tavola:${T.id}:${nameId}`, firstTry);
      selName = null; selDot = null;
      feedback(explain(it, '✓ '), 'ok');
      draw();
      if (placed.size === itemsOf().length) finish();
      return;
    }
    wrong[nameId] = (wrong[nameId] ?? 0) + 1;
    errors++;
    const badDot = dotId;
    selDot = null;
    selName = nameId;
    draw();
    const el = $(`.hs[data-id="${badDot}"]`, root);
    el?.classList.add('bad');
    setTimeout(() => el?.classList.remove('bad'), 700);
    feedback(`No, quel punto non è <b>${esc(it.name)}</b>. Riprova.${wrong[nameId] >= 2 ? ' <button type="button" class="btn small" id="tHint">Mostrami dov\'è</button>' : ''}`, 'ko');
    bindHint();
  }

  function bindHint() {
    const h = $('#tHint', root);
    if (!h) return;
    h.addEventListener('click', () => {
      const id = selName;
      if (!id) return;
      wrong[id] = Math.max(wrong[id] ?? 0, 2);
      const el = $(`.hs[data-id="${id}"]`, root);
      el?.classList.add('hint');
      setTimeout(() => el?.classList.remove('hint'), 2600);
      feedback(`Ecco dov'è <b>${esc(byId(id).name)}</b>: toccalo per piazzarlo.`);
    });
  }

  function finish() {
    finished = true;
    const n = itemsOf().length;
    const first = [...placed.values()].filter(Boolean).length;
    store.logQuiz('tavola-' + T.id, first, n);
    const missed = [...placed.entries()].filter(([, ok]) => !ok).map(([id]) => byId(id).name);
    feedback(`<b>Tavola completata: ${first} su ${n} al primo colpo.</b> ${missed.length ? `Da ripassare: ${missed.map(esc).join(', ')}.` : 'Perfetta.'} <button type="button" class="btn small" id="tAgain">Rifalla</button>${next ? ` <a class="btn small primary" href="#quiz-tavola-${next.id}">Tavola successiva →</a>` : ''}`, first === n ? 'ok' : '');
    $('#tAgain', root)?.addEventListener('click', start);
  }

  for (const b of $$('[data-mode]', root)) b.addEventListener('click', () => {
    mode = b.dataset.mode;
    for (const x of $$('[data-mode]', root)) x.setAttribute('aria-pressed', String(x === b));
    start();
  });
  $('#tRestart', root).addEventListener('click', start);

  start();
  return { destroy() { cleanups.forEach((f) => f()); } };
}
