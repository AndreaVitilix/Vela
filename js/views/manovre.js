import * as THREE from '../../vendor/three.module.js';
import { MANOVRE, GROUPS } from '../data/manovre.js';
import { getViewer } from '../three/viewer.js';
import { PARTS } from '../data/parts.js';
import { store } from '../store.js';
import { trim, norm180 } from '../sailing.js';
import { boatTop, windArrow, f1 } from '../widgets/draw.js';
import { $, $$, esc, shuffle, stripTags } from '../util.js';

const R = Math.PI / 180;
const S = 1.6; // scala della barca negli schemi
const DEF3D = { twa: 50, reef: 0, vang: 0.6, mainHoist: 1, jibHoist: 1, boom: null };
const ENG = { avanti: 'Motore: marcia avanti', indietro: 'Motore: retromarcia', folle: 'Motore in folle' };

function stateAt(m, i) {
  const s = { ...DEF3D };
  for (let k = 0; k <= i; k++) Object.assign(s, m.steps[k].st ?? {});
  return s;
}

function W(p, [lx, ly]) {
  const a = p.hdg * R;
  const x = lx * S, y = ly * S;
  return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)];
}
const LP = { bow: [0, -20], bowL: [-3, -17], bowR: [3, -17], sternL: [-5.5, 16], sternR: [5.5, 16], midR: [7.5, -2] };

function lineSvg(id, p) {
  const rope = (a, b) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#d08a1e" stroke-width="2.4" stroke-linecap="round"/>`;
  const trappa = (a, b) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#5b6670" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="3" fill="#5b6670"/>`;
  const bow = W(p, LP.bow), sL = W(p, LP.sternL), sR = W(p, LP.sternR);
  switch (id) {
    case 'pSop': return rope(sR, [sR[0] - 22, 68]);
    case 'pSot': return rope(sL, [sL[0] + 22, 68]);
    case 'tSop': return trappa(W(p, LP.bowR), [bow[0] - 18, 398]);
    case 'tSot': return trappa(W(p, LP.bowL), [bow[0] + 18, 398]);
    case 'iPrua': return rope(W(p, LP.bowR), [bow[0] - 40, 68]);
    case 'iPoppa': return rope(sR, [W(p, [0, 17])[0] + 40, 68]);
    case 'iSpring': return rope(W(p, LP.bowR), [p.x + 28, 68]);
    case 'iSpringP': return rope(sR, [W(p, [0, 17])[0] - 62, 68]);
    default: return '';
  }
}

function sceneBox(m) {
  if (m.scene.dock) return [0, 0, 600, 420];
  const xs = m.steps.map((x) => x.p.x), ys = m.steps.map((x) => x.p.y);
  if (m.scene.mob) { xs.push(m.scene.mob[0]); ys.push(m.scene.mob[1]); }
  let x0 = Math.min(...xs) - 75, x1 = Math.max(...xs) + 75, y0 = Math.min(...ys) - 70, y1 = Math.max(...ys) + 70;
  let w = x1 - x0, h = y1 - y0;
  if (w < 380) { x0 -= (380 - w) / 2; w = 380; }
  const ar = 600 / 420;
  if (w / h < ar) { const nw = h * ar; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / ar; y0 -= (nh - h) / 2; h = nh; }
  return [x0, y0, w, h];
}

// tratto di rotta tra due pose: curva di Bézier con tangenti date dalla prora (invertite in retromarcia)
function seg(a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const dir = (h) => [Math.sin(h * R), -Math.cos(h * R)];
  let ta = dir(a.hdg), tb = dir(b.hdg);
  const v = [b.x - a.x, b.y - a.y];
  if (ta[0] * v[0] + ta[1] * v[1] < 0) ta = [-ta[0], -ta[1]];
  if (tb[0] * v[0] + tb[1] * v[1] < 0) tb = [-tb[0], -tb[1]];
  const k = d / 3;
  return { p0: [a.x, a.y], c1: [a.x + ta[0] * k, a.y + ta[1] * k], c2: [b.x - tb[0] * k, b.y - tb[1] * k], p1: [b.x, b.y], d };
}
function bez(sg, t) {
  const u = 1 - t;
  const f = (i) => u * u * u * sg.p0[i] + 3 * u * u * t * sg.c1[i] + 3 * u * t * t * sg.c2[i] + t * t * t * sg.p1[i];
  return [f(0), f(1)];
}

function topSvg(m, i, p) {
  const sc = m.scene;
  const st = m.steps[i];
  const [bx, by, bw, bh] = sceneBox(m);
  const z = bw / 600; // fattore di zoom per testi e simboli
  let s = `<rect x="${f1(bx)}" y="${f1(by)}" width="${f1(bw)}" height="${f1(bh)}" fill="var(--chart-blue)"/>`;
  if (sc.dock) {
    s += `<rect width="600" height="66" fill="#b7aa8a"/><rect y="62" width="600" height="5" fill="#8f8468"/><text x="12" y="26" font-size="13" font-weight="600" fill="#3b3426" letter-spacing="1">BANCHINA</text>`;
    for (let x = 40; x < 600; x += 60) s += `<circle cx="${x}" cy="66" r="3" fill="#3b3426"/>`;
  }
  if (sc.dock === 'poppa') {
    s += `<line x1="20" y1="398" x2="580" y2="398" stroke="#5b6670" stroke-width="3" stroke-dasharray="2 6"/><text x="22" y="392" font-size="11" fill="var(--muted)">catenaria dei corpi morti</text>`;
    for (const x of [222, 378]) {
      const q = { x, y: 140, hdg: 180 };
      s += lineSvg('pSop', q) + lineSvg('pSot', q) + lineSvg('tSop', q) + lineSvg('tSot', q);
      s += boatTop({ x, y: 140, hdg: 180, sails: 'none', scale: S, color: 'color-mix(in srgb, var(--muted) 25%, var(--surface))', stroke: 'var(--muted)' });
    }
  }
  // rotta percorsa fino al passo corrente
  let d = '';
  for (let k = 0; k < i; k++) {
    const g = seg(m.steps[k].p, m.steps[k + 1].p);
    if (g.d < 1) continue;
    d += `M${f1(g.p0[0])},${f1(g.p0[1])} C${f1(g.c1[0])},${f1(g.c1[1])} ${f1(g.c2[0])},${f1(g.c2[1])} ${f1(g.p1[0])},${f1(g.p1[1])} `;
  }
  if (d) s += `<path d="${d}" fill="none" stroke="var(--accent)" stroke-width="${f1(2 * z)}" stroke-dasharray="${f1(4 * z)} ${f1(5 * z)}" opacity=".75"/>`;
  if (st.gora) s += `<ellipse cx="${f1(p.x - 18)}" cy="${f1(p.y - 52)}" rx="46" ry="20" fill="#fff" opacity=".45"/><text x="${f1(p.x - 18)}" y="${f1(p.y - 48)}" text-anchor="middle" font-size="${f1(12 * z)}" fill="var(--ink)">gora</text>`;
  if (sc.mob) s += `<g transform="translate(${sc.mob[0]},${sc.mob[1]}) scale(${f1(Math.max(0.7, z))})"><circle r="9" fill="none" stroke="#ff7a1a" stroke-width="4"/><circle r="3.5" fill="var(--ink)"/><text x="12" y="-8" font-size="11" font-weight="700" fill="#c2410c">MOB</text></g>`;
  const wx = bx + bw - 52 * z, wy = by + (sc.dock ? 112 : 70 * z);
  s += windArrow(wx, wy, sc.wind, 48 * z, '#2f6fb8', 'mw');
  s += `<text x="${f1(wx)}" y="${f1(wy + (sc.wind === 270 ? -20 : 40) * z)}" text-anchor="middle" font-size="${f1(11 * z)}" fill="#2f6fb8" font-weight="600">vento</text>`;
  for (const l of st.lines ?? []) s += lineSvg(l, p);
  let extra = '';
  if (st.fenders) for (const y of [-8, 0, 8]) extra += `<rect x="6.6" y="${y}" width="2.6" height="5.4" rx="1.3" fill="#2f6fb8"/>`;
  for (const c of st.crew ?? []) extra += `<circle cx="0" cy="${c === 'bow' ? -14 : 13}" r="2.6" fill="var(--accent)" stroke="#fff" stroke-width=".6"/>`;
  const sails = sc.dock || st.sails === 'none' ? 'none' : 'auto';
  s += boatTop({ x: p.x, y: p.y, hdg: p.hdg, windFrom: sc.wind, sails, scale: S, main: p.main ?? 'auto', jibSide: p.jibSide === 'back' ? 'back' : null, jib: p.jib !== false, extra });
  return `<svg class="topdown" viewBox="${f1(bx)} ${f1(by)} ${f1(bw)} ${f1(bh)}" role="img" aria-label="Schema della manovra: passo ${i + 1}">${s}</svg>`;
}

function lerpPose(a, b, t) {
  const dh = norm180(b.hdg - a.hdg);
  const g = seg(a, b);
  const [x, y] = g.d < 1 ? [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t] : bez(g, t);
  return { ...b, x, y, hdg: a.hdg + dh * t };
}

export function renderManovre(root, arg) {
  let destroyFn = null;

  function list() {
    root.innerHTML = `<div class="page">
      <header class="page-head"><span class="eyebrow">Manovre</span><h1>Passo dopo passo</h1>
      <p>Le sequenze d'esame con i comandi a voce. Le manovre a vela si vedono sulla barca 3D, quelle in porto e di emergenza su uno schema animato visto dall'alto. Alla fine prova a rimettere i passaggi in ordine.</p></header>
      <a class="man-card" href="#ormeggi" style="margin-bottom:28px;border-color:var(--accent)"><span class="eyebrow">Nuovo · simulatore</span><h3>Ormeggi con il vento che cambia</h3><p>All'inglese, di poppa e di prua: scegli da dove arriva il vento e guarda come mettere la barca, dall'attesa con la prua al vento all'ultima cima.</p></a>
      ${GROUPS.map((g) => `<section class="man-group"><h2>${g.name}</h2><div class="man-list">${MANOVRE.filter((m) => m.group === g.id).map((m) => {
        const r = store.manovra(m.id);
        return `<a class="man-card" href="#manovra-${m.id}"><span class="eyebrow">${m.kind === '3d' ? 'Barca 3D' : 'Schema dall\'alto'} · ${m.steps.length} passaggi</span><h3>${esc(m.title)}</h3><p>${esc(m.summary)}</p>${r?.best ? '<span class="meta ok">✓ ordine completato</span>' : ''}</a>`;
      }).join('')}</div></section>`).join('')}
    </div>`;
  }

  function detail(m) {
    let i = 0;
    let playTimer = null;
    let tween = null;
    let pose = m.kind === 'top' ? { ...m.steps[0].p } : null;
    let st3d = m.kind === '3d' ? stateAt(m, 0) : null;
    const g = GROUPS.find((x) => x.id === m.group);
    root.innerHTML = `<div class="page">
      <p style="margin-bottom:12px"><a href="#manovre">← Tutte le manovre</a></p>
      <header class="page-head"><span class="eyebrow">${esc(g.name)} · ${esc(m.sub)}</span><h1>${esc(m.title)}</h1><p>${esc(m.summary)}</p>${m.id === 'ormeggio-inglese' || m.id === 'ormeggio-poppa' ? `<p><a class="btn small" href="#ormeggio-${m.id === 'ormeggio-inglese' ? 'inglese' : 'poppa'}">Prova con altri venti nel simulatore →</a></p>` : ''}</header>
      <div class="man">
        <div style="display:grid;gap:12px;min-width:0">
          <div class="step-nav">
            <button type="button" class="btn" id="mPrev" aria-label="Passo precedente">←</button>
            <button type="button" class="btn primary" id="mNext">Avanti →</button>
            <button type="button" class="btn" id="mPlay">Riproduci</button>
            <span class="count" id="mCount"></span>
          </div>
          <ol class="steps" id="mSteps">${m.steps.map((s, k) => `<li><button type="button" class="step" data-k="${k}"><span class="n">${k + 1}</span><span>${s.who ? `<span class="who">${esc(s.who)}</span>` : ''}${s.cmd ? `<span class="cmd">${esc(s.cmd)}</span><br>` : ''}${s.text}</span></button></li>`).join('')}</ol>
          <div class="widget" id="orderBox"><span class="eyebrow">Mettiti alla prova</span><p>Rimetti i passaggi nell'ordine giusto, come all'esame.</p><div><button type="button" class="btn" id="orderStart">Rimetti in ordine</button></div></div>
        </div>
        <div class="man-scene" id="mScene"></div>
      </div>
    </div>`;
    const scene = $('#mScene', root);
    let viewer = null;
    if (m.kind === '3d') {
      scene.innerHTML = `<div class="stage" id="mStage"></div><div class="scene-cap"><span id="mCap"></span><span>Trascina per ruotare</span></div>`;
      try {
        viewer = getViewer();
        viewer.mount($('#mStage', root));
        viewer.setMode('wind');
        viewer.setLabels('off');
        viewer.setLayers({ scafo: true, interni: true, appendici: true, coperta: true, armo: true, correnti: true, vele: true, fanali: true, markers: false });
        viewer.setXray(false);
        viewer.setExplode(0);
        viewer.setSection('none');
        viewer.setWaterOpacity(0.7);
        viewer.boat.setParams({ rig: 'frazionato', jib: 'fiocco', rake: 1, bend: 0.35 });
        apply3d(st3d, false);
        const c = m.camera;
        viewer.flyTo(new THREE.Vector3(...c.pos), new THREE.Vector3(...c.target), 10);
      } catch (e) {
        scene.innerHTML = '<div class="placeholder" style="margin:12px"><strong>Grafica 3D non disponibile</strong>Segui i passaggi qui a fianco.</div>';
        viewer = null;
      }
    } else {
      scene.innerHTML = `<div id="mSvg"></div><div class="scene-cap"><span id="mCap"></span><span>Freccia blu: vento · tratteggio: rotta</span></div>`;
    }

    function apply3d(s, focusIds) {
      if (!viewer) return;
      const boom = s.boom == null ? null : -Math.sign(s.twa || 1) * s.boom;
      viewer.setWind(s.twa, { reef: s.reef, vang: s.vang, mainHoist: s.mainHoist, jibHoist: s.jibHoist, ...(boom != null ? { boom } : {}) });
      if (focusIds) viewer.select(focusIds.filter((id) => PARTS[id]), { focus: false });
    }

    function tween3d(from, to, focus) {
      cancelAnimationFrame(tween);
      const t0 = performance.now();
      const dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 900;
      const tr = (s) => (s.boom == null ? Math.abs(trim(s.twa).boom) : s.boom);
      const fb = tr(from), tb = tr(to);
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / dur);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const s = {};
        for (const key of ['twa', 'reef', 'vang', 'mainHoist', 'jibHoist']) s[key] = from[key] + (to[key] - from[key]) * e;
        s.boom = from.boom == null && to.boom == null ? null : fb + (tb - fb) * e;
        apply3d(s, null);
        if (k < 1) tween = requestAnimationFrame(step);
        else { apply3d(to, focus); st3d = to; }
      };
      viewer?.select(focus.filter((id) => PARTS[id]), { focus: false });
      step();
    }

    function drawTop(p) {
      $('#mSvg', root).innerHTML = topSvg(m, i, p);
    }
    function tweenTop(from, to) {
      cancelAnimationFrame(tween);
      const t0 = performance.now();
      const dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1000;
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / dur);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        pose = lerpPose(from, to, e);
        drawTop(pose);
        if (k < 1) tween = requestAnimationFrame(step);
      };
      step();
    }

    function go(k, animate = true) {
      const prev = i;
      i = Math.max(0, Math.min(m.steps.length - 1, k));
      const s = m.steps[i];
      for (const b of $$('.step', root)) b.classList.toggle('is-on', +b.dataset.k === i);
      $('#mCount', root).textContent = `Passo ${i + 1} di ${m.steps.length}`;
      $('#mPrev', root).disabled = i === 0;
      $('#mNext', root).textContent = i === m.steps.length - 1 ? 'Ricomincia' : 'Avanti →';
      if (m.kind === '3d') {
        const to = stateAt(m, i);
        if (animate && viewer) tween3d(st3d, to, s.focus ?? []);
        else { st3d = to; apply3d(to, s.focus ?? []); }
        $('#mCap', root).textContent = (s.focus ?? []).map((id) => PARTS[id]?.name).filter(Boolean).join(' · ');
      } else {
        const to = { ...s.p };
        if (animate && prev !== i) tweenTop(pose, to);
        else { pose = to; drawTop(pose); }
        const eng = s.p.eng ? ENG[s.p.eng] : (m.scene.dock || s.sails === 'none' ? '' : 'A vela');
        $('#mCap', root).textContent = eng;
      }
      const active = $(`.step[data-k="${i}"]`, root);
      if (active && prev !== i) {
        const r = active.getBoundingClientRect();
        if (r.top < 70 || r.bottom > window.innerHeight) active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }

    function stopPlay() { clearInterval(playTimer); playTimer = null; $('#mPlay', root).textContent = 'Riproduci'; }
    $('#mPrev', root).addEventListener('click', () => { stopPlay(); go(i - 1); });
    $('#mNext', root).addEventListener('click', () => { stopPlay(); go(i === m.steps.length - 1 ? 0 : i + 1); });
    $('#mPlay', root).addEventListener('click', () => {
      if (playTimer) return stopPlay();
      if (i === m.steps.length - 1) go(0);
      $('#mPlay', root).textContent = 'Pausa';
      playTimer = setInterval(() => { if (i >= m.steps.length - 1) stopPlay(); else go(i + 1); }, 3600);
    });
    for (const b of $$('.step', root)) b.addEventListener('click', () => { stopPlay(); go(+b.dataset.k); });

    // esercizio di ordinamento
    $('#orderStart', root).addEventListener('click', () => {
      let items = shuffle(m.steps.map((s, k) => ({ k, t: stripTags((s.cmd ? s.cmd + ' ' : '') + s.text) })));
      if (items.every((x, n) => x.k === n)) items = items.reverse();
      const box = $('#orderBox', root);
      const draw = (checked = false) => {
        box.innerHTML = `<span class="eyebrow">Rimetti in ordine</span>
          <ol class="order-list">${items.map((x, n) => `<li class="order-item ${checked ? (x.k === n ? 'good' : 'bad') : ''}"><span>${esc(x.t)}</span><span class="mv"><button type="button" data-up="${n}" aria-label="Sposta su" ${n === 0 ? 'disabled' : ''}>↑</button><button type="button" data-dn="${n}" aria-label="Sposta giù" ${n === items.length - 1 ? 'disabled' : ''}>↓</button></span></li>`).join('')}</ol>
          <div class="chips"><button type="button" class="btn primary" id="orderCheck">Verifica</button><button type="button" class="btn" id="orderAgain">Mescola di nuovo</button></div>
          <p id="orderOut" aria-live="polite"></p>`;
        for (const b of $$('[data-up]', box)) b.addEventListener('click', () => { const n = +b.dataset.up; [items[n - 1], items[n]] = [items[n], items[n - 1]]; draw(); });
        for (const b of $$('[data-dn]', box)) b.addEventListener('click', () => { const n = +b.dataset.dn; [items[n + 1], items[n]] = [items[n], items[n + 1]]; draw(); });
        $('#orderCheck', box).addEventListener('click', () => {
          const right = items.filter((x, n) => x.k === n).length;
          const ok = right === items.length;
          store.doneManovra(m.id, ok);
          draw(true);
          $('#orderOut', box).innerHTML = ok ? '<b class="ok">Ordine perfetto.</b>' : `<b class="ko">${right} di ${items.length} al posto giusto.</b> Le voci in rosso sono fuori posto: riprova.`;
        });
        $('#orderAgain', box).addEventListener('click', () => { items = shuffle(items); draw(); });
      };
      draw();
    });

    go(0, false);
    destroyFn = () => {
      stopPlay();
      cancelAnimationFrame(tween);
      if (viewer) { viewer.select([], {}); viewer.setMode('explore'); viewer.unmount(); }
    };
  }

  function render(a) {
    destroyFn?.();
    destroyFn = null;
    const m = MANOVRE.find((x) => x.id === a);
    if (m) detail(m); else list();
    window.scrollTo(0, 0);
  }

  render(arg);
  return { update: render, destroy: () => destroyFn?.() };
}
