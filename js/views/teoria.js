import { CHAPTERS, findSection } from '../data/theory.js';
import { WIDGETS } from '../widgets/index.js';
import { PARTS } from '../data/parts.js';
import { QUESTIONS } from '../data/questions.js';
import { store } from '../store.js';
import { $, $$, esc, norm, stripTags } from '../util.js';

export function renderTeoria(root, arg) {
  let cleanups = [];
  let currentChapter = null;
  let query = '';

  const clean = () => { cleanups.forEach((f) => { try { f?.(); } catch { /* ignora */ } }); cleanups = []; };

  function progressOf(ch) {
    const read = ch.sections.filter((s) => store.sectionRead(s.id)).length;
    const qs = QUESTIONS.filter((q) => q.ch === ch.id);
    const ok = qs.filter((q) => store.q(q.id)?.last === 1).length;
    return { read, total: ch.sections.length, ok, qtotal: qs.length };
  }

  function index() {
    currentChapter = null;
    root.innerHTML = `<div class="page">
      <header class="page-head"><span class="eyebrow">Teoria</span><h1>Gli appunti, capitolo per capitolo</h1>
      <p>Tutto il programma dell'esame pratico, con schemi da toccare, suoni da ascoltare e collegamenti diretti alle parti della barca 3D.</p></header>
      <div class="field" style="max-width:480px;margin-bottom:20px"><label class="sr-only" for="thSearch">Cerca nella teoria</label><input type="search" id="thSearch" placeholder="Cerca: Buys Ballot, cappa, bandiera Alfa…" autocomplete="off"></div>
      <div id="thBody"><div class="chapters">${CHAPTERS.map((ch) => {
        const p = progressOf(ch);
        return `<a class="chapter-card" href="#teoria-${ch.id}"><span class="num">${ch.num}</span><h2>${esc(ch.title)}</h2><p>${esc(ch.intro)}</p>
          <div style="display:grid;gap:6px"><div class="bar" title="Sezioni lette"><i style="width:${Math.round((p.read / p.total) * 100)}%"></i></div>
          <span class="meta"><span>${p.read}/${p.total} sezioni lette</span>${p.qtotal ? `<span>${p.ok}/${p.qtotal} quiz</span>` : ''}</span></div></a>`;
      }).join('')}</div></div></div>`;
    bindSearch($('#thSearch', root), $('#thBody', root));
  }

  function bindSearch(input, target) {
    const original = target.innerHTML;
    input.value = query;
    const run = () => {
      query = input.value;
      const q = norm(query.trim());
      if (q.length < 2) {
        if (currentChapter) chapterBody(); else target.innerHTML = original;
        return;
      }
      const hits = [];
      for (const ch of CHAPTERS) for (const s of ch.sections) {
        const text = stripTags(s.html + ' ' + (s.note ?? ''));
        const hay = norm(s.title + ' ' + text);
        if (hay.includes(q)) {
          const i = norm(text).indexOf(q);
          const snip = i >= 0 ? text.slice(Math.max(0, i - 70), i + 110) : text.slice(0, 160);
          hits.push({ href: `#teoria-${s.id}`, title: s.title, where: ch.title, snip });
        }
      }
      for (const [id, p] of Object.entries(PARTS)) {
        if (norm(p.name + ' ' + (p.alias ?? '') + ' ' + stripTags(p.desc)).includes(q)) hits.push({ href: `#parte-${id}`, title: p.name, where: 'Barca 3D', snip: stripTags(p.desc).slice(0, 150) });
      }
      const mark = (t) => esc(t).replace(new RegExp(`(${query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>');
      target.innerHTML = hits.length
        ? `<p class="muted">${hits.length} risultati per "${esc(query.trim())}"</p><div style="display:grid;gap:8px;margin-top:10px">${hits.slice(0, 40).map((h) => `<a class="man-card" href="${h.href}"><span class="eyebrow">${esc(h.where)}</span><h3>${esc(h.title)}</h3><p>…${mark(h.snip)}…</p></a>`).join('')}</div>`
        : `<p class="no-results">Nessun risultato per "${esc(query.trim())}".</p>`;
    };
    input.addEventListener('input', run);
    if (query) run();
  }

  function sectionHtml(s) {
    const parts = (s.parts ?? []).filter((id) => PARTS[id]);
    return `<section class="sec" id="${s.id}" data-sec="${s.id}">
      <h2>${esc(s.title)}</h2>
      <div class="prose">${s.html}</div>
      ${s.note ? `<div class="note"><b>Nota sugli appunti.</b> ${s.note}</div>` : ''}
      ${s.widget ? `<div class="widget" data-widget="${s.widget}"></div>` : ''}
      ${parts.length ? `<div class="field"><span class="lab">Vedi sulla barca 3D</span><div class="chips">${parts.map((id) => `<a class="chip" href="#parte-${id}">${esc(PARTS[id].name)}</a>`).join('')}</div></div>` : ''}
    </section>`;
  }

  function chapterBody() {
    const ch = currentChapter;
    const body = $('#thArticle', root);
    const i = CHAPTERS.indexOf(ch);
    const prev = CHAPTERS[i - 1], next = CHAPTERS[i + 1];
    clean();
    const isKnots = ch.id === 'nodi';
    body.innerHTML = `<header class="chapter-title"><span class="num">${ch.num}</span><h1>${esc(ch.title)}</h1></header>
      ${isKnots
        ? `<p class="muted" style="max-width:700px">${esc(ch.intro)}</p><div class="knots">${ch.sections.map((s) => `<div class="knot sec" id="${s.id}" data-sec="${s.id}"><span class="kind">${esc(s.kind)}</span><h3>${esc(s.title)}</h3><div class="use prose">${s.html}</div>${(s.parts ?? []).length ? `<div class="chips">${s.parts.map((id) => `<a class="chip" href="#parte-${id}">${esc(PARTS[id].name)}</a>`).join('')}</div>` : ''}</div>`).join('')}</div>`
        : ch.sections.map(sectionHtml).join('')}
      <nav class="chips" style="justify-content:space-between;border-top:1px solid var(--rule);padding-top:16px" aria-label="Capitoli">
        ${prev ? `<a class="btn" href="#teoria-${prev.id}">← ${prev.num}. ${esc(prev.title)}</a>` : '<span></span>'}
        ${next ? `<a class="btn primary" href="#teoria-${next.id}">${next.num}. ${esc(next.title)} →</a>` : `<a class="btn primary" href="#allenati">Mettiti alla prova →</a>`}
      </nav>`;
    for (const w of $$('[data-widget]', body)) {
      const fn = WIDGETS[w.dataset.widget];
      if (fn) {
        try { const c = fn(w); if (typeof c === 'function') cleanups.push(c); } catch (e) { w.innerHTML = '<p class="muted">Questo schema non è disponibile.</p>'; console.error(e); }
      } else w.remove();
    }
    // segna come lette le sezioni viste e aggiorna l'indice
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          const id = e.target.dataset.sec;
          store.readSection(id);
          for (const a of $$('.toc a[data-sec]', root)) a.classList.toggle('is-on', a.dataset.sec === id);
        }
      }
    }, { rootMargin: '-20% 0px -60% 0px' });
    for (const s of $$('[data-sec]', body)) io.observe(s);
    cleanups.push(() => io.disconnect());
  }

  function chapter(chId, secId) {
    const ch = CHAPTERS.find((c) => c.id === chId);
    if (!ch) return index();
    const same = currentChapter === ch && $('#thArticle', root);
    currentChapter = ch;
    if (same && query) {
      query = '';
      const inp = $('#thSearch', root);
      if (inp) inp.value = '';
      chapterBody();
    }
    if (!same) {
      root.innerHTML = `<div class="page"><div class="study">
        <nav class="toc" aria-label="Indice della teoria">
          <label class="sr-only" for="thSearch">Cerca nella teoria</label><input type="search" id="thSearch" class="toc-search" placeholder="Cerca nella teoria" autocomplete="off">
          <a href="#teoria" style="font-weight:600">← Tutti i capitoli</a>
          ${CHAPTERS.map((c) => `<div class="toc-ch">${c.num} · ${esc(c.title)}</div>${c === ch ? c.sections.map((s) => `<a href="#teoria-${s.id}" data-sec="${s.id}">${esc(s.title)}</a>`).join('') : `<a href="#teoria-${c.id}">Apri il capitolo</a>`}`).join('')}
        </nav>
        <article class="article" id="thArticle"></article>
      </div></div>`;
      chapterBody();
      bindSearch($('#thSearch', root), $('#thArticle', root));
    }
    if (secId) {
      const el = document.getElementById(secId);
      if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: same ? 'smooth' : 'auto', block: 'start' }));
    } else if (!same) window.scrollTo(0, 0);
  }

  function render(a) {
    if (!a) { clean(); index(); return; }
    const f = findSection(a);
    if (!f) { clean(); index(); return; }
    chapter(f.chapter.id, f.section?.id);
  }

  render(arg);
  return { update: render, destroy: clean };
}
