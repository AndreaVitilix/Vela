import { QUESTIONS, ORALE } from '../data/questions.js';
import { CHAPTERS } from '../data/theory.js';
import { SOUNDS, VESSELS, FLAGS } from '../data/signals.js';
import { PARTS } from '../data/parts.js';
import { MANOVRE } from '../data/manovre.js';
import { store } from '../store.js';
import { genRule12, drawRule12, lightsSeen, seenStack } from '../widgets/colreg.js';
import { lightStack, dayShapes, flagSvg } from '../widgets/draw.js';
import { playPattern, stopAll, patternHtml } from '../widgets/audio.js';
import { $, $$, esc, shuffle, sample } from '../util.js';
import { renderNomenclatura } from './nomenclatura.js';

const LETTERS = ['A', 'B', 'C', 'D'];

// ——— generatori di domande ———
function fromMC(q) {
  return { id: q.id, ch: q.ch, q: esc(q.q), opts: shuffle([{ t: q.a, ok: true }, ...q.wrong.map((t) => ({ t, ok: false }))]), ex: q.ex };
}

function genSound() {
  const s = sample(SOUNDS, 1)[0];
  const others = shuffle(SOUNDS.filter((x) => x.p !== s.p)).slice(0, 3);
  return {
    id: 'suono:' + s.id,
    q: 'Ascolta il segnale. Che cosa significa?',
    visual: `<div style="display:grid;gap:10px;justify-items:center"><button type="button" class="btn primary" data-play="${s.p}">▶ Ascolta il segnale</button><label class="check"><input type="checkbox" data-fast> Durate accorciate</label><span class="pattern-reveal" hidden style="display:flex;gap:4px">${patternHtml(s.p)}</span></div>`,
    opts: shuffle([{ t: s.name, ok: true }, ...others.map((o) => ({ t: o.name, ok: false }))]),
    ex: `Il segnale era: ${[...s.p].map((c) => (c === '-' ? 'lungo' : 'breve')).join(', ')}.`,
    audio: s.p,
  };
}

function genVessel() {
  const v = sample(VESSELS, 1)[0];
  const day = v.shapes.length && Math.random() < 0.45;
  const key = (x) => (day ? x.shapes.join() : x.lights.join());
  const others = shuffle(VESSELS.filter((x) => x !== v && key(x) !== key(v) && (!day || x.shapes.length))).slice(0, 3);
  return {
    id: 'unita:' + v.id + (day ? ':g' : ':n'),
    q: day ? 'Di giorno vedi questo segnale su una nave. Che unità è?' : 'Di notte vedi queste luci in verticale. Che unità è?',
    visual: `<div style="width:110px">${day ? dayShapes(v.shapes) : lightStack(v.lights)}</div>`,
    opts: shuffle([{ t: v.name, ok: true }, ...others.map((o) => ({ t: o.name, ok: false }))]),
    ex: v.desc,
  };
}

function genSector() {
  let b;
  do { b = Math.round(Math.random() * 340 - 170); } while (Math.abs(b) < 8 || Math.abs(Math.abs(b) - 112.5) < 8);
  const motor = Math.random() < 0.4;
  const on = lightsSeen(b, motor ? 'motore' : 'vela');
  const right = on.red && on.green ? 0 : on.green ? 1 : on.red ? 2 : 3;
  const txt = ['Ti viene incontro di prua', 'Ti mostra il fianco di dritta', 'Ti mostra il fianco di sinistra', 'Ti mostra la poppa: si allontana'];
  return {
    id: 'settore',
    q: `Di notte vedi queste luci di una barca${motor ? ' (in alto una bianca)' : ''}. Cosa ti sta mostrando?`,
    visual: `<div style="width:180px">${seenStack(on)}</div>`,
    opts: shuffle(txt.map((t, k) => ({ t, ok: k === right }))),
    ex: `Verde = dritta (112,5°), rosso = sinistra (112,5°), bianco di poppa = 135°.${motor ? ' La bianca alta di testa d\'albero (225°) indica una barca a motore.' : ''}`,
  };
}

const FLAG_Q = [
  { ids: ['A'], t: 'Sub in immersione: stare ad almeno 100 m e a bassa velocità' },
  { ids: ['B'], t: 'Carico o trasporto di merci pericolose o infiammabili' },
  { ids: ['O'], t: 'Uomo in mare' },
  { ids: ['H'], t: 'Pilota a bordo (pilotina in servizio)' },
  { ids: ['N', 'C'], t: 'Richiesta di soccorso (segnale di pericolo)' },
  { ids: ['IT'], t: 'Bandiera nazionale: Stato di iscrizione dell\'unità' },
];
function genFlag(f = sample(FLAG_Q, 1)[0]) {
  const others = shuffle(FLAG_Q.filter((x) => x !== f)).slice(0, 3);
  return {
    id: 'bandiera:' + f.ids.join(''),
    q: f.ids.length > 1 ? 'Che cosa significa questo segnale di due bandiere?' : 'Che cosa significa questa bandiera?',
    visual: `<div style="display:flex;flex-direction:column;gap:3px;width:140px">${f.ids.map(flagSvg).join('')}</div>`,
    opts: shuffle([{ t: f.t, ok: true }, ...others.map((o) => ({ t: o.t, ok: false }))]),
    ex: f.ids.map((id) => FLAGS.find((x) => x.id === id)?.desc).join(' '),
  };
}

function genRule() {
  const s = genRule12();
  return {
    id: 'regola12',
    q: 'Due barche a vela in rotta di collisione: chi deve dare la precedenza?',
    visual: `<div style="width:min(100%,420px)">${drawRule12(s)}</div>`,
    revealVisual: `<div style="width:min(100%,420px)">${drawRule12(s, true)}</div>`,
    opts: [{ t: 'La barca A (magenta)', ok: s.giveWay === 'A' }, { t: 'La barca B (blu)', ok: s.giveWay === 'B' }],
    ex: s.reason,
  };
}

const KINDS = {
  misto: { title: 'Quiz misto', n: 20, make: () => shuffle([...sample(QUESTIONS, 14).map(fromMC), genVessel(), genVessel(), genSector(), genFlag(), genRule(), genRule()]) },
  errori: { title: 'Ripassa gli errori', n: 0, make: () => shuffle(QUESTIONS.filter((q) => store.q(q.id)?.last === 0)).slice(0, 20).map(fromMC) },
  suoni: { title: 'Segnali sonori', n: 10, make: () => Array.from({ length: 10 }, genSound) },
  luci: { title: 'Fanali e segnalamenti', n: 12, make: () => shuffle([...Array.from({ length: 7 }, genVessel), ...Array.from({ length: 5 }, genSector)]) },
  bandiere: { title: 'Bandiere', n: 6, make: () => shuffle(FLAG_Q).map((f) => genFlag(f)) },
  precedenze: { title: 'Precedenze a vela', n: 10, make: () => Array.from({ length: 10 }, genRule) },
};
for (const ch of CHAPTERS) {
  const qs = QUESTIONS.filter((q) => q.ch === ch.id);
  if (qs.length) KINDS[ch.id] = { title: `${ch.num}. ${ch.title}`, n: Math.min(15, qs.length), chapter: true, make: () => sample(qs, Math.min(15, qs.length)).map(fromMC) };
}

export function renderAllenati(root, arg) {
  let destroyFn = null;

  function hub() {
    const all = store.allQ();
    const mcIds = new Set(QUESTIONS.map((q) => q.id));
    const answered = Object.keys(all).filter((k) => mcIds.has(k));
    const correct = answered.filter((k) => all[k].last === 1).length;
    const wrong = answered.length - correct;
    const manDone = MANOVRE.filter((m) => store.manovra(m.id)?.best).length;
    const qz = store.quizzes().slice(-1)[0];
    root.innerHTML = `<div class="page">
      <header class="page-head"><span class="eyebrow">Allenati</span><h1>Mettiti alla prova</h1>
      <p>Quiz a risposta multipla, segnali da riconoscere a vista e a orecchio, precedenze da decidere e le domande dell'orale. I progressi restano salvati in questo browser.</p></header>
      <div class="stats">
        <div class="stat"><span class="v">${correct}<span class="muted" style="font-size:22px">/${QUESTIONS.length}</span></span><span class="l">domande con l'ultima risposta giusta</span></div>
        <div class="stat"><span class="v">${store.partsSeen()}<span class="muted" style="font-size:22px">/${Object.keys(PARTS).length}</span></span><span class="l">parti della barca esplorate</span></div>
        <div class="stat"><span class="v">${manDone}<span class="muted" style="font-size:22px">/${MANOVRE.length}</span></span><span class="l">manovre rimesse in ordine</span></div>
        <div class="stat"><span class="v">${qz ? `${qz.score}/${qz.total}` : '—'}</span><span class="l">ultimo quiz${qz ? '' : ' (nessuno ancora)'}</span></div>
      </div>
      <section class="man-group"><h2>Per iniziare</h2><div class="train-grid">
        ${card('quiz-misto', 'Quiz misto', '20 domande da tutto il programma, con segnali, bandiere e precedenze.', '20 domande')}
        ${card('quiz-nomenclatura', 'Nomenclatura a tavole', 'Il disegno della barca accanto ai nomi: per ogni nome tocca il punto giusto. Scafo, armo, manovre, vele, coperta e fanali.', '5 tavole · 86 voci')}
        ${card('quiz-orale', 'Flashcard dell\'orale', 'Le domande tipiche degli appunti: rispondi ad alta voce, poi gira la carta.', `${ORALE.length} carte`)}
        <a class="train-card" href="#barca" id="toPartsQuiz"><span class="eyebrow">Barca 3D</span><h3>Trova la parte</h3><p>Ti diamo un nome, tu clicchi la parte giusta sulla barca 3D.</p><span class="meta">10 domande</span></a>
        ${wrong ? card('quiz-errori', 'Ripassa gli errori', 'Solo le domande in cui l\'ultima risposta era sbagliata.', `${wrong} da ripassare`) : ''}
      </div></section>
      <section class="man-group"><h2>Segnali e regole</h2><div class="train-grid">
        ${card('quiz-suoni', 'Segnali sonori', 'Ascolta brevi e lunghi e scegli il significato. Serve l\'audio attivo.', '10 domande')}
        ${card('quiz-luci', 'Fanali e segnalamenti', 'Luci in verticale, segnali diurni e settori dei fanali.', '12 domande')}
        ${card('quiz-bandiere', 'Bandiere', 'Alfa, Bravo, Oscar, Hotel, NC e bandiera nazionale.', '6 domande')}
        ${card('quiz-precedenze', 'Precedenze a vela', 'Mure diverse o uguali: chi dà la precedenza? Scenari sempre nuovi.', '10 scenari')}
      </div></section>
      <section class="man-group"><h2>Per capitolo</h2><div class="train-grid">
        ${CHAPTERS.filter((c) => KINDS[c.id]).map((c) => {
          const qs = QUESTIONS.filter((q) => q.ch === c.id);
          const ok = qs.filter((q) => store.q(q.id)?.last === 1).length;
          return `<a class="train-card" href="#quiz-${c.id}"><span class="eyebrow">Capitolo ${c.num}</span><h3>${esc(c.title)}</h3><div class="bar"><i style="width:${Math.round((ok / qs.length) * 100)}%"></i></div><span class="meta">${ok}/${qs.length} giuste · ${KINDS[c.id].n} per giro</span></a>`;
        }).join('')}
      </div></section>
      <p><button type="button" class="btn small ghost" id="resetAll">Azzera i progressi</button> <span id="resetMsg" class="muted"></span></p>
    </div>`;
    $('#toPartsQuiz', root).addEventListener('click', () => { try { sessionStorage.setItem('vela-open-quiz', '1'); } catch { /* ignora */ } });
    let armed = false;
    $('#resetAll', root).addEventListener('click', () => {
      if (!armed) { armed = true; $('#resetAll', root).textContent = 'Conferma: azzera tutto'; $('#resetMsg', root).textContent = 'Premi di nuovo per cancellare risposte, parti viste e risultati.'; return; }
      store.reset();
      hub();
    });
  }

  function card(href, title, text, meta) {
    return `<a class="train-card" href="#${href}"><span class="eyebrow">Quiz</span><h3>${esc(title)}</h3><p>${esc(text)}</p><span class="meta">${esc(meta)}</span></a>`;
  }

  function runQuiz(kind) {
    const K = KINDS[kind];
    const list = K.make();
    if (!list.length) {
      root.innerHTML = `<div class="page"><div class="quiz"><p><a href="#allenati">← Allenati</a></p><h1 style="font-size:40px">${esc(K.title)}</h1><p>Non ci sono domande da ripassare: ottimo lavoro.</p></div></div>`;
      return;
    }
    let i = 0, score = 0, answered = false;
    const wrongs = [];
    const onKey = (e) => {
      if (e.target.closest('input, select, textarea')) return;
      const n = parseInt(e.key, 10);
      if (!answered && n >= 1 && n <= list[i].opts.length) $$('.opt', root)[n - 1]?.click();
      else if (answered && (e.key === 'Enter' || e.key === 'ArrowRight')) $('#qNext', root)?.click();
    };
    document.addEventListener('keydown', onKey);
    destroyFn = () => { document.removeEventListener('keydown', onKey); stopAll(); };

    const draw = () => {
      const q = list[i];
      answered = false;
      root.innerHTML = `<div class="page"><div class="quiz">
        <div class="quiz-top"><a href="#allenati">← Allenati</a><span class="mono muted">${i + 1} / ${list.length} · ${score} giuste</span></div>
        <div class="quiz-progress bar"><i style="width:${Math.round((i / list.length) * 100)}%"></i></div>
        <h1 style="font-size:34px;text-transform:uppercase">${esc(K.title)}</h1>
        <div class="qcard">
          <p class="q">${q.q}</p>
          ${q.visual ? `<div class="qvisual" id="qVis">${q.visual}</div>` : ''}
          <div class="opts" role="group" aria-label="Risposte">${q.opts.map((o, k) => `<button type="button" class="opt" data-k="${k}"><span class="k">${LETTERS[k]}</span><span>${esc(o.t)}</span></button>`).join('')}</div>
          <div id="qEx" class="explain" aria-live="polite"></div>
        </div>
        <p class="muted" style="font-size:13px">Puoi rispondere con i tasti 1–${q.opts.length} e andare avanti con Invio.</p>
      </div></div>`;
      if (q.audio) {
        const btn = $('[data-play]', root);
        btn.addEventListener('click', () => playPattern(q.audio, { fast: $('[data-fast]', root).checked }));
      }
      for (const b of $$('.opt', root)) b.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const o = q.opts[+b.dataset.k];
        if (o.ok) score++; else wrongs.push(q);
        if (q.id) store.answer(q.id, o.ok);
        for (const x of $$('.opt', root)) {
          x.disabled = true;
          const oo = q.opts[+x.dataset.k];
          if (oo.ok) x.classList.add('right');
          else if (x === b) x.classList.add('wrong');
        }
        if (q.revealVisual) $('#qVis', root).innerHTML = q.revealVisual;
        const pr = $('.pattern-reveal', root);
        if (pr) pr.hidden = false;
        $('#qEx', root).innerHTML = `<p class="${o.ok ? 'ok' : 'ko'}"><b>${o.ok ? 'Giusto.' : 'Sbagliato.'}</b> ${q.ex ? esc(q.ex).replace(/&lt;(\/?b)&gt;/g, '<$1>') : ''}</p><div><button type="button" class="btn primary" id="qNext">${i === list.length - 1 ? 'Vedi il risultato' : 'Avanti →'}</button></div>`;
        $('#qNext', root).addEventListener('click', () => { stopAll(); i++; if (i < list.length) draw(); else result(); });
        $('#qNext', root).focus({ preventScroll: true });
      });
    };
    const result = () => {
      store.logQuiz(kind, score, list.length);
      const pct = score / list.length;
      root.innerHTML = `<div class="page"><div class="quiz result">
        <p><a href="#allenati">← Allenati</a></p>
        <span class="eyebrow">${esc(K.title)}</span>
        <div class="score">${score}<span class="muted" style="font-size:36px"> / ${list.length}</span></div>
        <p>${pct >= 0.85 ? 'Ottimo: sei pronto su questo argomento.' : pct >= 0.6 ? 'Buono. Ripassa le risposte sbagliate qui sotto.' : 'Da ripassare: rileggi la teoria e riprova.'}</p>
        ${wrongs.length ? `<div class="faq">${wrongs.map((q) => `<details><summary>${q.q}</summary><div><p><b>Risposta:</b> ${esc(q.opts.find((o) => o.ok).t)}</p>${q.ex ? `<p class="muted">${esc(q.ex)}</p>` : ''}${q.ch ? `<p><a href="#teoria-${q.ch}">Teoria del capitolo →</a></p>` : ''}</div></details>`).join('')}</div>` : ''}
        <div class="chips"><a class="btn primary" href="#quiz-${kind}" id="again">Rifai</a><a class="btn" href="#allenati">Altri quiz</a></div>
      </div></div>`;
      $('#again', root).addEventListener('click', (e) => { e.preventDefault(); destroyFn?.(); runQuiz(kind); });
    };
    draw();
  }

  function orale() {
    const deck = shuffle(ORALE.map((c, k) => ({ ...c, k })));
    let i = 0, know = 0;
    const draw = () => {
      if (i >= deck.length) {
        store.logQuiz('orale', know, deck.length);
        root.innerHTML = `<div class="page"><div class="quiz result"><p><a href="#allenati">← Allenati</a></p><span class="eyebrow">Flashcard dell'orale</span><div class="score">${know}<span class="muted" style="font-size:36px"> / ${deck.length}</span></div><p>Carte che sapevi. Ripeti finché le sai tutte.</p><div class="chips"><button type="button" class="btn primary" id="again">Ricomincia</button><a class="btn" href="#teoria-domande">Leggi le risposte</a></div></div></div>`;
        $('#again', root).addEventListener('click', orale);
        return;
      }
      const c = deck[i];
      root.innerHTML = `<div class="page"><div class="quiz">
        <div class="quiz-top"><a href="#allenati">← Allenati</a><span class="mono muted">${i + 1} / ${deck.length}</span></div>
        <div class="quiz-progress bar"><i style="width:${Math.round((i / deck.length) * 100)}%"></i></div>
        <h1 style="font-size:34px;text-transform:uppercase">Flashcard dell'orale</h1>
        <div class="qcard flash"><span class="eyebrow">${c.pdf ? 'Domanda tipica degli appunti' : 'Domanda d\'esame'}</span><p class="q">${esc(c.q)}</p>
          <div id="fA" class="a" hidden>${c.a}</div>
          <div class="chips" id="fBtns"><button type="button" class="btn primary" id="fShow">Mostra la risposta</button></div>
        </div>
        <p class="muted" style="font-size:13px">Rispondi ad alta voce prima di girare la carta.</p>
      </div></div>`;
      $('#fShow', root).addEventListener('click', () => {
        $('#fA', root).hidden = false;
        $('#fBtns', root).innerHTML = '<button type="button" class="btn" id="fNo">Da ripassare</button><button type="button" class="btn primary" id="fYes">La sapevo</button>';
        $('#fYes', root).addEventListener('click', () => { store.answer('orale:' + c.k, true); know++; i++; draw(); });
        $('#fNo', root).addEventListener('click', () => { store.answer('orale:' + c.k, false); i++; draw(); });
      });
    };
    draw();
  }

  function render(a) {
    destroyFn?.();
    destroyFn = null;
    window.scrollTo(0, 0);
    if (a === 'nomenclatura' || a?.startsWith('tavola-')) { const api = renderNomenclatura(root, a === 'nomenclatura' ? null : a.slice(7)); destroyFn = api.destroy; return; }
    if (a === 'orale') return orale();
    if (a && KINDS[a]) return runQuiz(a);
    hub();
  }

  render(arg);
  return { update: render, destroy: () => destroyFn?.() };
}
