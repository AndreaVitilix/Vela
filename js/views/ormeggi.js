// Simulatore di ormeggio: mostra la manovra corretta in funzione del vento.
import { planOf, poseAt, phaseDuration, lineEnds, TYPES, n180, n360, dirVec, interp } from '../sim/ormeggi.js';
import { $, $$, esc } from '../util.js';

const DEG = Math.PI / 180;
const S = { type: 'inglese', theta: 90, kn: 12, speed: 1, showRoute: true, showGhost: true };
const PRESETS = [
  [0, 'Da terra'], [180, 'In banchina'], [90, 'Lungo banchina da est'], [270, 'Lungo banchina da ovest'],
  [135, 'Obliquo da SE'], [315, 'Obliquo da NO'],
];
const ENG = { avanti: 'Marcia avanti', indietro: 'Retromarcia', folle: 'Folle', spento: 'Motore spento' };

function themeColors() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n, f) => cs.getPropertyValue(n).trim() || f;
  return {
    water: v('--chart-blue', '#d4e6ef'), surface: v('--surface', '#fff'), surface2: v('--surface-2', '#e7eff3'),
    ink: v('--ink', '#0f1e28'), muted: v('--muted', '#526470'), accent: v('--accent', '#b0246b'),
    rule: v('--rule', '#cbd9e1'), port: v('--port', '#c62828'), stbd: v('--stbd', '#12804a'),
    dock: v('--dock', '#c4b691'), dockEdge: v('--dock-edge', '#8f8468'), rope: v('--rope', '#d08a1e'), trappa: v('--trappa', '#5b6670'),
    wind: '#2f6fb8',
  };
}

function relWind(theta, h) {
  const r = n180(theta - h);
  const a = Math.abs(r);
  const side = r > 0 ? 'a dritta' : 'a sinistra';
  if (a < 20) return { txt: 'di prua (prua al vento)', ok: true };
  if (a > 160) return { txt: 'di poppa', ok: false };
  if (a < 60) return { txt: `al mascone ${side === 'a dritta' ? 'di dritta' : 'di sinistra'}`, ok: false };
  if (a <= 120) return { txt: `al traverso ${side}`, ok: false };
  return { txt: `al giardinetto ${side === 'a dritta' ? 'di dritta' : 'di sinistra'}`, ok: false };
}

export function renderOrmeggi(root, arg) {
  if (arg && TYPES[arg]) S.type = arg;
  root.innerHTML = `
  <div class="barca sim">
    <div class="stage sim-stage" id="simStage">
      <canvas id="simCv" role="img" aria-label="Vista dall'alto del porto con la barca che esegue l'ormeggio"></canvas>
      <div class="sim-hud" id="simHud" aria-live="polite"></div>
      <div class="sim-controls" role="group" aria-label="Controlli della simulazione">
        <button type="button" class="btn small" id="sPrev" aria-label="Passo precedente">←</button>
        <button type="button" class="btn small primary" id="sPlay">▶ Riproduci</button>
        <button type="button" class="btn small" id="sNext" aria-label="Passo successivo">→</button>
        <button type="button" class="btn small" id="sRestart" aria-label="Ricomincia">↺</button>
        <div class="seg" role="group" aria-label="Velocità">${[[0.5, '½×'], [1, '1×'], [2, '2×']].map(([v, l]) => `<button type="button" data-speed="${v}" aria-pressed="${S.speed === v}">${l}</button>`).join('')}</div>
      </div>
    </div>
    <aside class="dock" aria-label="Pannello del simulatore">
      <div class="modes three" role="tablist">${Object.entries(TYPES).map(([k, t]) => `<button role="tab" data-type="${k}" aria-selected="${S.type === k}">${t.name}</button>`).join('')}</div>
      <div class="dock-body">
        <header style="display:grid;gap:6px">
          <span class="eyebrow">Simulatore di ormeggio</span>
          <h2 style="font-size:32px" id="sTitle"></h2>
          <p class="muted" id="sSub"></p>
          <p style="font-size:14px">Scegli da dove arriva il vento: il simulatore ricalcola la manovra corretta, dalla posizione di partenza all'ultima cima. Puoi cambiare il vento in qualunque momento, anche a metà manovra.</p>
        </header>
        <section class="field" aria-label="Vento">
          <span class="lab">Vento <output id="sWindO" class="mono"></output></span>
          <svg class="wind-dial" id="sDial" viewBox="-115 -115 230 230" role="slider" tabindex="0" aria-label="Direzione di provenienza del vento" aria-valuemin="0" aria-valuemax="359"></svg>
          <div class="chips">${PRESETS.map(([a, n]) => `<button type="button" class="chip" data-preset="${a}">${n}</button>`).join('')}<button type="button" class="chip" id="sRandom">Casuale</button></div>
          <label for="sKn" class="lab" style="margin-top:6px">Intensità <output id="sKnO"></output></label>
          <input type="range" id="sKn" min="0" max="25" step="1" value="${S.kn}">
        </section>
        <section class="sim-sum" id="sSum" aria-label="Con questo vento"></section>
        <ol class="steps" id="sSteps"></ol>
        <div style="display:grid;gap:8px">
          <label class="check"><input type="checkbox" id="sRoute" ${S.showRoute ? 'checked' : ''}> Mostra la rotta</label>
          <label class="check"><input type="checkbox" id="sGhost" ${S.showGhost ? 'checked' : ''}> Mostra dove finiresti senza correggere lo scarroccio</label>
        </div>
        <p class="muted" style="font-size:13px">Sloop di 10,4 m con elica destrorsa. Spazi, velocità e scarroccio sono indicativi: servono a capire dove mettere la barca e perché.</p>
      </div>
    </aside>
  </div>`;

  const cv = $('#simCv', root);
  const ctx = cv.getContext('2d');
  const stage = $('#simStage', root);
  let colors = themeColors();
  let plan = null;
  let k = 0, t = 1, playing = false, hold = 0, trans = null;
  let pose = null;
  let lastK = -1;
  let raf = null, last = performance.now(), clock = 0;
  const particles = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), o: Math.random() }));
  let W = 1, H = 1, dpr = 1;

  const resize = () => {
    const r = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();
  const refreshColors = () => { colors = themeColors(); drawDial(); };
  const mo = new MutationObserver(refreshColors);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener?.('change', refreshColors);

  // ——— pianificazione ———
  function build(keepPhase) {
    const oldPose = pose;
    const oldKey = plan?.phases[k]?.key;
    const oldK = k;
    plan = planOf(S.type, S.theta, S.kn);
    if (keepPhase && oldKey) {
      let nk = plan.phases.findIndex((p) => p.key === oldKey);
      if (nk < 0 && oldKey === 'rotazione') nk = plan.phases.findIndex((p) => p.key === 'attesa');
      if (nk < 0) nk = Math.min(oldK, plan.phases.length - 1);
      k = nk;
      t = 1;
      if (oldPose) trans = { from: oldPose, to: plan.phases[k].pose, t: 0, dur: 0.8 };
    } else {
      k = 0; t = 1; trans = null; playing = false;
    }
    hold = 0;
    lastK = -1;
    renderPanel();
  }

  function renderPanel() {
    const T = TYPES[S.type];
    $('#sTitle', root).textContent = T.long;
    $('#sSub', root).textContent = T.sub;
    for (const b of $$('[data-type]', root)) b.setAttribute('aria-selected', String(b.dataset.type === S.type));
    const w = plan.w;
    $('#sWindO', root).textContent = S.kn < 2 ? 'calma' : `${w.name} (${w.short}) · da ${Math.round(w.theta)}°`;
    $('#sKnO', root).textContent = `${S.kn} nodi`;
    $('#sSum', root).innerHTML = `<span class="eyebrow">Con questo vento</span>${plan.summary.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${b}</dd></div>`).join('')}`;
    $('#sSteps', root).innerHTML = plan.phases.map((p, i) => `<li><button type="button" class="step" data-k="${i}"><span class="n">${i + 1}</span><span><span class="who">${esc(p.title)}</span>${p.text}</span></button></li>`).join('');
    for (const b of $$('#sSteps .step', root)) b.addEventListener('click', () => goTo(+b.dataset.k, true));
    drawDial();
    markStep();
  }

  function markStep() {
    for (const b of $$('#sSteps .step', root)) b.classList.toggle('is-on', +b.dataset.k === k);
    const n = plan.phases.length;
    $('#sPrev', root).disabled = k === 0 && t >= 1;
    $('#sNext', root).disabled = k >= n - 1 && t >= 1;
    $('#sPlay', root).textContent = playing ? '❚❚ Pausa' : k >= n - 1 && t >= 1 ? '↺ Rivedi' : '▶ Riproduci';
  }

  function goTo(j, animate) {
    k = Math.max(0, Math.min(plan.phases.length - 1, j));
    t = animate && k > 0 ? 0 : 1;
    trans = null;
    hold = 0;
    const el = $(`#sSteps .step[data-k="${k}"]`, root);
    if (el && window.innerWidth > 900) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  // ——— comandi ———
  $('#sPlay', root).addEventListener('click', () => {
    const n = plan.phases.length;
    if (playing) { playing = false; return; }
    if (k >= n - 1 && t >= 1) { k = 0; t = 1; }
    playing = true;
    hold = 99;
  });
  $('#sPrev', root).addEventListener('click', () => { playing = false; goTo(t < 1 ? k : k - 1, false); });
  $('#sNext', root).addEventListener('click', () => { playing = false; goTo(k + 1, true); });
  $('#sRestart', root).addEventListener('click', () => { playing = false; goTo(0, false); });
  for (const b of $$('[data-speed]', root)) b.addEventListener('click', () => { S.speed = +b.dataset.speed; for (const x of $$('[data-speed]', root)) x.setAttribute('aria-pressed', String(x === b)); });
  for (const b of $$('[data-type]', root)) b.addEventListener('click', () => { location.hash = 'ormeggio-' + b.dataset.type; });
  for (const b of $$('[data-preset]', root)) b.addEventListener('click', () => setWind(+b.dataset.preset));
  $('#sRandom', root).addEventListener('click', () => { S.kn = 6 + Math.round(Math.random() * 14); $('#sKn', root).value = S.kn; setWind(Math.round(Math.random() * 72) * 5); });
  $('#sKn', root).addEventListener('input', (e) => { S.kn = +e.target.value; build(true); });
  $('#sRoute', root).addEventListener('change', (e) => { S.showRoute = e.target.checked; });
  $('#sGhost', root).addEventListener('change', (e) => { S.showGhost = e.target.checked; });

  function setWind(theta) {
    S.theta = n360(Math.round(theta));
    build(true);
  }

  // ——— quadrante del vento ———
  const dial = $('#sDial', root);
  function drawDial() {
    const R = 100;
    const a = S.theta * DEG;
    const x1 = Math.sin(a) * (R + 4), y1 = -Math.cos(a) * (R + 4);
    const x2 = Math.sin(a) * 34, y2 = -Math.cos(a) * 34;
    let ticks = '';
    for (let d = 0; d < 360; d += 15) {
      const r = d * DEG, l = d % 45 === 0 ? 10 : 5;
      ticks += `<line x1="${(Math.sin(r) * (R - l)).toFixed(1)}" y1="${(-Math.cos(r) * (R - l)).toFixed(1)}" x2="${(Math.sin(r) * R).toFixed(1)}" y2="${(-Math.cos(r) * R).toFixed(1)}" stroke="var(--muted)" stroke-width="1"/>`;
    }
    const lab = (txt, d) => `<text x="${(Math.sin(d * DEG) * (R - 22)).toFixed(1)}" y="${(-Math.cos(d * DEG) * (R - 22) + 4).toFixed(1)}" text-anchor="middle" font-size="12" fill="var(--muted)" font-family="var(--font-mono)">${txt}</text>`;
    const calm = S.kn < 2;
    dial.innerHTML = `<defs><clipPath id="dclip"><circle r="${R}"/></clipPath><marker id="dwh" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#2f6fb8"/></marker></defs>
      <circle r="${R}" fill="var(--chart-blue)" stroke="var(--rule)"/>
      <rect x="-${R}" y="-${R}" width="${2 * R}" height="38" fill="var(--dock)" clip-path="url(#dclip)"/>
      <line x1="-${R}" y1="${-R + 38}" x2="${R}" y2="${-R + 38}" stroke="var(--dock-edge)" stroke-width="2" clip-path="url(#dclip)"/>
      <text x="0" y="${-R + 26}" text-anchor="middle" font-size="11" fill="#3b3426" font-weight="600" letter-spacing="1">BANCHINA</text>
      ${ticks}${lab('E', 90)}${lab('S', 180)}${lab('O', 270)}
      <path d="M-5,6 L0,-12 L5,6 Z" fill="var(--ink)" transform="translate(0,22) scale(1.2)"/>
      ${calm ? '<text x="0" y="-48" text-anchor="middle" font-size="13" fill="var(--muted)">calma</text>' : `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#2f6fb8" stroke-width="6" marker-end="url(#dwh)"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="9" fill="#2f6fb8"/>`}`;
    dial.setAttribute('aria-valuenow', String(S.theta));
    dial.setAttribute('aria-valuetext', `vento da ${S.theta} gradi`);
  }
  const fromEv = (e) => {
    const r = dial.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    return Math.round(Math.atan2(x, -y) / DEG / 5) * 5;
  };
  let drag = false;
  dial.addEventListener('pointerdown', (e) => { drag = true; dial.setPointerCapture(e.pointerId); setWind(fromEv(e)); });
  dial.addEventListener('pointermove', (e) => { if (drag) { const a = n360(fromEv(e)); if (a !== S.theta) setWind(a); } });
  dial.addEventListener('pointerup', () => { drag = false; });
  dial.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setWind(S.theta - 5); e.preventDefault(); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setWind(S.theta + 5); e.preventDefault(); }
  });

  // ——— disegno ———
  function view() {
    const b = plan.scene.box;
    // area utile: tutte le pose della manovra più un margine (zoom maggiore sugli schermi stretti)
    let xa = Infinity, xb = -Infinity;
    for (const ph of plan.phases) { xa = Math.min(xa, ph.pose.x); xb = Math.max(xb, ph.pose.x); }
    xa = Math.max(b.x0, xa - 7.5); xb = Math.min(b.x1, xb + 7.5);
    const bh = b.y1 - b.y0;
    const pad = 8;
    const sc = Math.min((W - pad * 2) / (xb - xa), (H - pad - 64) / bh);
    const ox = W / 2 - ((xa + xb) / 2) * sc;
    const oy = pad - b.y0 * sc; // la banchina resta in alto, il mare riempie il resto
    return { sc, ox, oy, X: (x) => ox + x * sc, Y: (y) => oy + y * sc };
  }

  function hullPath(c) {
    c.beginPath();
    c.moveTo(0, -5.2);
    c.bezierCurveTo(1.25, -4.3, 1.8, -1.8, 1.76, 0.6);
    c.lineTo(1.56, 5.2);
    c.lineTo(-1.56, 5.2);
    c.lineTo(-1.76, 0.6);
    c.bezierCurveTo(-1.8, -1.8, -1.25, -4.3, 0, -5.2);
    c.closePath();
  }

  function drawBoat(v, p, o = {}) {
    const c = ctx;
    c.save();
    c.translate(v.X(p.x), v.Y(p.y));
    c.rotate(p.h * DEG);
    c.scale(v.sc, v.sc);
    const px = 1 / v.sc;
    if (o.ghost) {
      hullPath(c);
      c.setLineDash([4 * px, 3 * px]);
      c.lineWidth = 1.6 * px;
      c.strokeStyle = o.ghost;
      c.stroke();
      c.restore();
      return;
    }
    // scia del motore
    if (o.eng === 'avanti' || o.eng === 'indietro') {
      c.fillStyle = colors.surface;
      for (let i = 0; i < 7; i++) {
        const ph = (clock * 1.6 + i / 7) % 1;
        const y = o.eng === 'avanti' ? 5.4 + ph * 3.2 : 4.6 - ph * 3.4;
        const x = (o.eng === 'avanti' ? (i % 2 ? 0.35 : -0.35) * (1 + ph) : (i % 2 ? 2.0 : -2.0) * (0.9 + ph * 0.3));
        c.globalAlpha = 0.55 * (1 - ph);
        c.beginPath();
        c.arc(x, y, 0.22 + ph * 0.25, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    hullPath(c);
    c.fillStyle = o.fill ?? colors.surface;
    c.fill();
    c.lineWidth = (o.mine ? 2.2 : 1.2) * px;
    c.strokeStyle = o.stroke ?? colors.ink;
    c.stroke();
    // coperta
    c.lineWidth = 1 * px;
    c.strokeStyle = o.detail ?? colors.muted;
    c.beginPath();
    c.roundRect ? c.roundRect(-0.95, -2.7, 1.9, 3.6, 0.5) : c.rect(-0.95, -2.7, 1.9, 3.6);
    c.stroke();
    c.beginPath();
    c.rect(-1.1, 1.5, 2.2, 3.3);
    c.stroke();
    c.fillStyle = o.detail ?? colors.muted;
    c.beginPath();
    c.arc(0, -1.6, 0.2, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 0.18;
    c.strokeStyle = o.detail ?? colors.muted;
    c.beginPath();
    c.moveTo(0, -1.6);
    c.lineTo(0, 3.9);
    c.stroke();
    // parabordi
    if (o.fenders) {
      const sides = o.fenders === 'both' ? [-1, 1] : [o.fenders === 'P' ? -1 : 1];
      c.fillStyle = '#2f6fb8';
      for (const s of sides) for (const y of [-2.6, 0, 2.6]) {
        c.beginPath();
        c.roundRect ? c.roundRect(s * 1.98 - 0.2, y - 0.5, 0.4, 1.0, 0.2) : c.rect(s * 1.98 - 0.2, y - 0.5, 0.4, 1.0);
        c.fill();
      }
    }
    // equipaggio
    if (o.crew) {
      c.fillStyle = colors.accent;
      c.strokeStyle = colors.surface;
      c.lineWidth = 1 * px;
      for (const w of o.crew) {
        c.beginPath();
        c.arc(0, w === 'bow' ? -3.8 : 4.3, 0.42, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
    }
    c.restore();
  }

  function draw() {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const v = view();
    const sc = v.sc;
    // mare e banchina
    c.fillStyle = colors.water;
    c.fillRect(0, 0, W, H);
    c.fillStyle = colors.dock;
    c.fillRect(0, 0, W, v.Y(0));
    c.fillStyle = colors.dockEdge;
    c.fillRect(0, v.Y(0) - 3, W, 3);
    c.fillStyle = '#3b3426';
    c.font = `600 ${Math.max(11, Math.min(14, sc * 1.2))}px system-ui, sans-serif`;
    c.textAlign = 'right';
    c.fillText('BANCHINA', W - 16, v.Y(0) - Math.max(10, sc * 1.6));
    c.textAlign = 'left';
    for (let x = -40; x <= 40; x += 4.6) {
      c.beginPath();
      c.arc(v.X(x + 2.3), v.Y(0) - 3, Math.max(2, sc * 0.22), 0, Math.PI * 2);
      c.fill();
    }
    // vento: increspature in movimento
    const w = plan.w;
    if (S.kn >= 2) {
      const bd = { x: -w.fx, y: -w.fy };
      const sp = 0.7 + S.kn * 0.22;
      const b = plan.scene.box;
      c.strokeStyle = colors.muted;
      c.lineWidth = 1.2;
      for (const p of particles) {
        const span = { x: b.x1 - b.x0 + 20, y: b.y1 + 10 };
        const x = b.x0 - 10 + ((((p.x * span.x + bd.x * sp * clock) % span.x) + span.x) % span.x);
        const y = ((((p.y * span.y + bd.y * sp * clock) % span.y) + span.y) % span.y);
        if (y < 0.5) continue;
        const L = 1.4;
        c.globalAlpha = 0.12 + 0.2 * p.o;
        c.beginPath();
        c.moveTo(v.X(x), v.Y(y));
        c.lineTo(v.X(x + bd.x * L), v.Y(y + bd.y * L));
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    // catenaria dei corpi morti
    if (plan.scene.chainY) {
      c.strokeStyle = colors.trappa;
      c.setLineDash([3, 6]);
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(0, v.Y(plan.scene.chainY));
      c.lineTo(W, v.Y(plan.scene.chainY));
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = colors.muted;
      c.font = '12px system-ui, sans-serif';
      c.fillText('catenaria dei corpi morti (trappe)', 12, v.Y(plan.scene.chainY) - 6);
    }
    // barche vicine e loro cime
    for (const n of plan.scene.neighbors) {
      if (n.lines) {
        const fake = { final: n, scene: plan.scene };
        for (const id of ['poppaP', 'poppaS', 'trappaP', 'trappaS']) {
          const e = lineEnds(id, n, fake);
          c.strokeStyle = e.kind === 'trappa' ? colors.trappa : colors.rope;
          c.globalAlpha = 0.45;
          c.lineWidth = e.kind === 'trappa' ? 1.2 : 1.5;
          c.setLineDash(e.kind === 'trappa' ? [4, 4] : []);
          c.beginPath();
          c.moveTo(v.X(e.a.x), v.Y(e.a.y));
          c.lineTo(v.X(e.b.x), v.Y(e.b.y));
          c.stroke();
          c.setLineDash([]);
          c.globalAlpha = 1;
        }
      }
      drawBoat(v, n, { fill: colors.surface2, stroke: colors.muted, detail: colors.rule });
    }
    // posizione finale
    drawBoat(v, plan.final, { ghost: colors.accent });
    // rotta
    if (S.showRoute) {
      const pts = [];
      for (let i = 1; i < plan.phases.length; i++) {
        if (plan.phases[i].motion === 'stay') continue;
        for (let s = 0; s <= 1.0001; s += 0.05) pts.push({ ...poseAt(plan, i, s), i, s });
      }
      c.lineWidth = 2;
      c.setLineDash([6, 6]);
      c.strokeStyle = colors.muted;
      c.globalAlpha = 0.7;
      c.beginPath();
      pts.forEach((p, n) => (n ? c.lineTo(v.X(p.x), v.Y(p.y)) : c.moveTo(v.X(p.x), v.Y(p.y))));
      c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 1;
      const done = pts.filter((p) => p.i < k || (p.i === k && p.s <= t + 0.001));
      if (done.length > 1 && !trans) {
        c.strokeStyle = colors.accent;
        c.lineWidth = 3;
        c.beginPath();
        done.forEach((p, n) => (n ? c.lineTo(v.X(p.x), v.Y(p.y)) : c.moveTo(v.X(p.x), v.Y(p.y))));
        if (k < plan.phases.length && plan.phases[k].motion !== 'stay' && t < 1) c.lineTo(v.X(pose.x), v.Y(pose.y));
        c.stroke();
      }
    }
    // errore senza correzione
    if (S.showGhost && plan.ghost) {
      const g = plan.ghost;
      c.strokeStyle = colors.port;
      c.setLineDash([5, 5]);
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(v.X(g.from.x), v.Y(g.from.y));
      c.lineTo(v.X(g.to.x), v.Y(g.to.y));
      c.stroke();
      c.setLineDash([]);
      drawBoat(v, g.to, { ghost: colors.port });
      c.fillStyle = colors.port;
      c.font = '600 12px system-ui, sans-serif';
      c.textAlign = 'center';
      const off = dirVec(g.to.h);
      c.fillText('senza correggere lo scarroccio', v.X(g.to.x - off.x * 7.5), v.Y(g.to.y - off.y * 7.5) + 4);
      c.textAlign = 'left';
    }
    // sopravento / sottovento
    if (S.kn >= 2 && Math.abs(w.fx) > 0.3 && plan.scene.chainY) {
      c.font = '600 12px system-ui, sans-serif';
      c.textAlign = 'center';
      const ws = w.fx > 0 ? 1 : -1;
      c.fillStyle = colors.stbd;
      c.fillText('sopravento', v.X(ws * 7), v.Y(14));
      c.fillStyle = colors.muted;
      c.fillText('sottovento', v.X(-ws * 7), v.Y(14));
      c.textAlign = 'left';
    }
    // cime della barca
    const ph = plan.phases[k];
    const prevLines = new Set(k > 0 ? plan.phases[k - 1].lines ?? [] : []);
    for (const id of ph.lines ?? []) {
      const e = lineEnds(id, pose, plan);
      if (!e) continue;
      const grow = prevLines.has(id) || trans ? 1 : Math.min(1, t * 1.6);
      const bx = e.a.x + (e.b.x - e.a.x) * grow, by = e.a.y + (e.b.y - e.a.y) * grow;
      c.strokeStyle = e.kind === 'trappa' ? colors.trappa : colors.rope;
      c.lineWidth = e.kind === 'trappa' ? 2 : 2.6;
      c.setLineDash(e.kind === 'trappa' ? [6, 4] : []);
      c.beginPath();
      c.moveTo(v.X(e.a.x), v.Y(e.a.y));
      c.lineTo(v.X(bx), v.Y(by));
      c.stroke();
      c.setLineDash([]);
      if (grow >= 1 && e.kind !== 'trappa') {
        c.fillStyle = '#3b3426';
        c.beginPath();
        c.arc(v.X(e.b.x), v.Y(e.b.y) - 3, Math.max(2.5, sc * 0.25), 0, Math.PI * 2);
        c.fill();
      }
    }
    // la nostra barca
    const fenders = ph.fenders === 'dock' ? plan.dockSide : ph.fenders;
    drawBoat(v, pose, { mine: true, stroke: colors.accent, eng: trans ? null : ph.eng, fenders, crew: ph.crew });
    // indicatore del vento
    const cx = W - 52, cy = H - 150;
    c.fillStyle = colors.surface;
    c.globalAlpha = 0.8;
    c.beginPath();
    c.arc(cx, cy, 36, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
    c.strokeStyle = colors.rule;
    c.lineWidth = 1;
    c.stroke();
    if (S.kn >= 2) {
      const f = dirVec(S.theta);
      c.strokeStyle = colors.wind;
      c.fillStyle = colors.wind;
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(cx + f.x * 27, cy + f.y * 27);
      c.lineTo(cx - f.x * 12, cy - f.y * 12);
      c.stroke();
      const hx = cx - f.x * 24, hy = cy - f.y * 24;
      const px = -f.y, py = f.x;
      c.beginPath();
      c.moveTo(hx, hy);
      c.lineTo(hx + f.x * 13 + px * 9, hy + f.y * 13 + py * 9);
      c.lineTo(hx + f.x * 13 - px * 9, hy + f.y * 13 - py * 9);
      c.closePath();
      c.fill();
    }
    c.fillStyle = colors.ink;
    c.font = '600 12px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText(S.kn >= 2 ? `${S.kn} kn` : 'calma', cx, cy + 52);
    c.textAlign = 'left';
    // scala
    const sx0 = 14, sy0 = H - 70;
    c.strokeStyle = colors.ink;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(sx0, sy0);
    c.lineTo(sx0 + 10 * sc, sy0);
    c.moveTo(sx0, sy0 - 4); c.lineTo(sx0, sy0 + 4);
    c.moveTo(sx0 + 10 * sc, sy0 - 4); c.lineTo(sx0 + 10 * sc, sy0 + 4);
    c.stroke();
    c.fillStyle = colors.ink;
    c.font = '12px system-ui, sans-serif';
    c.fillText('10 m', sx0, sy0 - 8);
    c.font = '600 12px system-ui, sans-serif';
    c.fillText('N ↑', sx0 + 10 * sc + 14, sy0 + 4);
  }

  function updateHud() {
    const ph = plan.phases[k];
    const rw = relWind(S.theta, pose.h);
    $('#simHud', root).innerHTML = `<span class="pill"><b>${k + 1}/${plan.phases.length}</b> ${esc(ph.title)}</span>
      <span class="pill">${ENG[ph.eng] ?? ''}</span>
      ${S.kn >= 2 ? `<span class="pill ${rw.ok ? 'ok' : ''}">Vento ${rw.txt}</span>` : ''}`;
  }

  let hudTimer = 0;
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const real = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (document.hidden) return;
    clock += real;
    const dt = real * S.speed;
    const n = plan.phases.length;
    if (trans) {
      trans.t += real / trans.dur;
      if (trans.t >= 1) trans = null;
    } else if (t < 1) {
      t = Math.min(1, t + dt / phaseDuration(plan, k));
      if (t >= 1) hold = 0;
    } else if (playing) {
      hold += dt;
      const wait = plan.phases[k].motion === 'stay' ? 2.6 : 1.2;
      if (hold > wait) {
        if (k < n - 1) { k++; t = 0; hold = 0; } else { playing = false; }
      }
    }
    pose = trans ? interp(trans.from, trans.to, trans.t, 'pivot') : poseAt(plan, k, t);
    draw();
    hudTimer += real;
    if (k !== lastK || hudTimer > 0.25) {
      if (k !== lastK) {
        lastK = k;
        const el = $(`#sSteps .step[data-k="${k}"]`, root);
        if (el && window.innerWidth > 900) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      hudTimer = 0;
      updateHud();
      markStep();
    }
  }

  build(false);
  pose = poseAt(plan, 0, 1);
  raf = requestAnimationFrame((n) => { last = n; tick(n); });

  return {
    update(a) {
      if (a && TYPES[a] && a !== S.type) { S.type = a; build(false); }
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      mq.removeEventListener?.('change', refreshColors);
    },
  };
}

