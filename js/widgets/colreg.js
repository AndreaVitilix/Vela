import { GERARCHIA, VESSELS, SOUNDS } from '../data/signals.js';
import { norm180 } from '../sailing.js';
import { $, $$, esc } from '../util.js';
import { f1, boatTop, windArrow, lightStack, dayShapes, arrowDefs } from './draw.js';
import { playPattern, stopAll, patternHtml, patternText } from './audio.js';

const R = Math.PI / 180;

export function gerarchia(el) {
  el.innerHTML = `<ol class="clean" style="display:grid;gap:6px;counter-reset:g">
      ${GERARCHIA.map((g, i) => `<li style="display:grid;grid-template-columns:34px 1fr;gap:8px;align-items:baseline"><span style="font:600 26px/1 var(--font-display);color:var(--accent)">${i + 1}</span><span><b>${esc(g.n)}</b>${g.d ? `<br><span class="muted" style="font-size:14px">${esc(g.d)}</span>` : ''}</span></li>`).join('')}
    </ol>
    <div class="field"><span class="lab">Confronta due unità in rotta di collisione</span>
      <div class="two"><select id="gA">${GERARCHIA.map((g, i) => `<option value="${i}" ${i === 4 ? 'selected' : ''}>${esc(g.n)}</option>`).join('')}</select>
      <select id="gB">${GERARCHIA.map((g, i) => `<option value="${i}" ${i === 3 ? 'selected' : ''}>${esc(g.n)}</option>`).join('')}</select></div></div>
    <p id="gOut" class="note"></p>`;
  const draw = () => {
    const a = +$('#gA', el).value, b = +$('#gB', el).value;
    const A = GERARCHIA[a].n.toLowerCase(), B = GERARCHIA[b].n.toLowerCase();
    $('#gOut', el).innerHTML = a === b ? 'Stessa categoria: valgono le regole specifiche (per due barche a vela la Regola 12, sotto).' : a < b ? `Ha la precedenza la <b>${A}</b>: la ${B} deve manovrare.` : `Ha la precedenza la <b>${B}</b>: la ${A} deve manovrare.`;
  };
  $('#gA', el).addEventListener('change', draw);
  $('#gB', el).addEventListener('change', draw);
  draw();
}

// ——— Regola 12: scenari casuali ———
export function genRule12() {
  for (let tries = 0; tries < 200; tries++) {
    const wind = Math.round(Math.random() * 24) * 15;
    const pickHdg = () => {
      const twa = (50 + Math.random() * 110) * (Math.random() < 0.5 ? -1 : 1);
      return (((wind - twa) % 360) + 360) % 360;
    };
    const hA = pickHdg(), hB = pickHdg();
    let diff = Math.abs(norm180(hA - hB));
    if (diff < 50) continue;
    const C = [160, 125];
    const dA = 70 + Math.random() * 30, dB = 70 + Math.random() * 30;
    const A = { x: C[0] - Math.sin(hA * R) * dA, y: C[1] + Math.cos(hA * R) * dA, hdg: hA };
    const B = { x: C[0] - Math.sin(hB * R) * dB, y: C[1] + Math.cos(hB * R) * dB, hdg: hB };
    if ([A, B].some((p) => p.x < 30 || p.x > 290 || p.y < 30 || p.y > 225)) continue;
    const tack = (h) => (norm180(wind - h) > 0 ? 'dritta' : 'sinistra');
    A.tack = tack(hA); B.tack = tack(hB);
    let giveWay, reason;
    if (A.tack !== B.tack) {
      giveWay = A.tack === 'sinistra' ? 'A' : 'B';
      reason = `Mure diverse: ${giveWay} naviga con mure a sinistra e deve dare la precedenza a chi ha mure a dritta.`;
    } else {
      const ux = Math.sin(wind * R), uy = -Math.cos(wind * R); // verso la provenienza del vento
      const pa = A.x * ux + A.y * uy, pb = B.x * ux + B.y * uy;
      if (Math.abs(pa - pb) < 18) continue;
      giveWay = pa > pb ? 'A' : 'B';
      reason = `Mure uguali (entrambe a ${A.tack}): ${giveWay} è sopravento e deve dare la precedenza alla barca sottovento.`;
    }
    return { wind, A, B, giveWay, reason };
  }
  return null;
}

export function drawRule12(s, reveal = false) {
  const col = { A: 'var(--accent)', B: '#2f6fb8' };
  const boat = (k) => boatTop({ x: s[k].x, y: s[k].y, hdg: s[k].hdg, windFrom: s.wind, color: `color-mix(in srgb, ${col[k]} 25%, var(--surface))`, stroke: col[k], scale: 1.25, label: k, labelColor: col[k] });
  const tag = (k) => reveal ? `<text x="${f1(s[k].x)}" y="${f1(s[k].y + 42)}" text-anchor="middle" font-size="11" fill="var(--ink)">mure a ${s[k].tack}</text>` : '';
  const a = s.wind * R;
  return `<svg class="svgbox" viewBox="0 0 320 250" role="img" aria-label="Due barche a vela in rotta di collisione">
    <rect width="320" height="250" fill="var(--chart-blue)"/>
    <circle cx="160" cy="125" r="5" fill="none" stroke="var(--muted)" stroke-dasharray="2 2"/>
    ${windArrow(160 + Math.sin(a) * 100, 125 - Math.cos(a) * 100, s.wind, 40, '#2f6fb8', 'r12w')}
    ${boat('A')}${boat('B')}${tag('A')}${tag('B')}
  </svg>`;
}

export function regola12(el) {
  let s = genRule12();
  let answered = false;
  let score = { ok: 0, n: 0 };
  const draw = () => {
    el.innerHTML = `<span class="eyebrow">Chi deve dare la precedenza?</span>
      <div class="two">${drawRule12(s, answered)}
      <div style="display:grid;gap:10px;align-content:start">
        <p class="muted" style="font-size:14px">Il vento arriva dalla freccia blu. Le vele sono disegnate sottovento.</p>
        <div class="chips"><button type="button" class="btn" data-ans="A" ${answered ? 'disabled' : ''}>Barca A</button><button type="button" class="btn" data-ans="B" ${answered ? 'disabled' : ''}>Barca B</button></div>
        <div id="r12Out"></div>
        <div class="chips"><button type="button" class="btn small" id="r12Next">Nuovo scenario</button><span class="muted mono" style="font-size:13px;align-self:center">${score.ok}/${score.n} corrette</span></div>
      </div></div>`;
    for (const b of $$('[data-ans]', el)) b.addEventListener('click', () => {
      answered = true;
      const ok = b.dataset.ans === s.giveWay;
      score.n++; if (ok) score.ok++;
      draw();
      $('#r12Out', el).innerHTML = `<p class="${ok ? 'ok' : 'ko'}"><b>${ok ? 'Giusto.' : 'No.'}</b> ${esc(s.reason)}</p>`;
    });
    $('#r12Next', el).addEventListener('click', () => { s = genRule12(); answered = false; draw(); });
  };
  draw();
}

// ——— Fanali: settori ———
export function lightsSeen(bearing, prop = 'vela') {
  const b = norm180(bearing);
  return {
    masthead: prop === 'motore' && Math.abs(b) <= 112.5,
    green: b >= -2 && b <= 112.5,
    red: b <= 2 && b >= -112.5,
    stern: Math.abs(b) >= 112.5,
  };
}

export function seenStack(on) {
  // come appare da lontano: bianca alta, laterali, poppa
  const items = [];
  if (on.masthead) items.push('<circle cx="60" cy="22" r="6" fill="#fff"/><circle cx="60" cy="22" r="13" fill="#fff" opacity=".25"/>');
  if (on.red && on.green) items.push('<circle cx="48" cy="62" r="6" fill="#ff3b3b"/><circle cx="48" cy="62" r="13" fill="#ff3b3b" opacity=".25"/><circle cx="72" cy="62" r="6" fill="#22e06b"/><circle cx="72" cy="62" r="13" fill="#22e06b" opacity=".25"/>');
  else if (on.red) items.push('<circle cx="60" cy="62" r="6" fill="#ff3b3b"/><circle cx="60" cy="62" r="13" fill="#ff3b3b" opacity=".25"/>');
  else if (on.green) items.push('<circle cx="60" cy="62" r="6" fill="#22e06b"/><circle cx="60" cy="62" r="13" fill="#22e06b" opacity=".25"/>');
  if (on.stern) items.push('<circle cx="60" cy="66" r="6" fill="#fff"/><circle cx="60" cy="66" r="13" fill="#fff" opacity=".25"/>');
  return `<svg viewBox="0 0 120 90" role="img" aria-label="Luci visibili"><rect width="120" height="90" rx="6" fill="#06101a"/><line x1="0" y1="80" x2="120" y2="80" stroke="#13273a"/>${items.join('')}</svg>`;
}

export function fanali2d(el) {
  const st = { obs: 40, prop: 'vela' };
  el.innerHTML = `<span class="eyebrow">Trascina l'osservatore attorno alla barca</span>
    <div class="two">
      <svg class="svgbox" id="fsvg" viewBox="-160 -160 320 320" style="touch-action:none;cursor:pointer" role="slider" tabindex="0" aria-label="Posizione dell'osservatore attorno alla barca" aria-valuemin="-180" aria-valuemax="180"></svg>
      <div style="display:grid;gap:12px;align-content:start">
        <div class="seg" role="group" aria-label="Propulsione"><button type="button" data-p="vela" aria-pressed="true">A vela</button><button type="button" data-p="motore" aria-pressed="false">A motore</button></div>
        <div id="fSeen" style="max-width:220px"></div>
        <p id="fTxt"></p>
      </div>
    </div>`;
  const svg = $('#fsvg', el);
  const sector = (a0, a1, r, fill, op = 0.35) => {
    const p = (a) => [Math.sin(a * R) * r, -Math.cos(a * R) * r];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `<path d="M0,0 L${f1(x0)},${f1(y0)} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f1(x1)},${f1(y1)} Z" fill="${fill}" opacity="${op}"/>`;
  };
  const draw = () => {
    const on = lightsSeen(st.obs, st.prop);
    const a = st.obs * R;
    const ox = Math.sin(a) * 128, oy = -Math.cos(a) * 128;
    svg.innerHTML = `<rect x="-160" y="-160" width="320" height="320" fill="#0b1724"/>
      ${st.prop === 'motore' ? sector(-112.5, 112.5, 150, '#ffffff', 0.08) : ''}
      ${sector(0, 112.5, 110, '#22e06b')}${sector(-112.5, 0, 110, '#ff3b3b')}${sector(112.5, 247.5, 110, '#ffffff', 0.22)}
      <text x="70" y="-60" fill="#22e06b" font-size="12" font-family="var(--font-mono)">112,5°</text>
      <text x="-112" y="-60" fill="#ff6b6b" font-size="12" font-family="var(--font-mono)">112,5°</text>
      <text x="0" y="128" fill="#fff" font-size="12" text-anchor="middle" font-family="var(--font-mono)">135°</text>
      ${st.prop === 'motore' ? '<text x="0" y="-136" fill="#fff" font-size="11" text-anchor="middle" font-family="var(--font-mono)">testa d\'albero 225°</text>' : ''}
      ${boatTop({ x: 0, y: 0, hdg: 0, sails: 'none', color: '#d8dee3', stroke: '#fff', scale: 2 })}
      <line x1="0" y1="0" x2="${f1(ox)}" y2="${f1(oy)}" stroke="#fff" stroke-dasharray="3 4" opacity=".6"/>
      <g transform="translate(${f1(ox)},${f1(oy)})"><circle r="14" fill="var(--accent)" stroke="#fff" stroke-width="2"/><circle r="4" fill="#fff"/></g>`;
    svg.setAttribute('aria-valuenow', String(Math.round(st.obs)));
    $('#fSeen', el).innerHTML = seenStack(on);
    let t = '';
    if (on.red && on.green) t = 'Vedi <b>rosso e verde</b>: la barca ti viene incontro di prua.';
    else if (on.green) t = 'Vedi il <b>verde</b>: guardi il fianco di dritta; la barca si muove da sinistra verso destra.';
    else if (on.red) t = 'Vedi il <b>rosso</b>: guardi il fianco di sinistra; la barca si muove da destra verso sinistra.';
    else if (on.stern) t = 'Vedi solo il <b>bianco di poppa</b>: la barca si allontana.';
    if (on.masthead) t += ' La bianca alta di testa d\'albero dice che è <b>a motore</b>.';
    $('#fTxt', el).innerHTML = `${t} <span class="muted mono">(${Math.abs(Math.round(norm180(st.obs)))}° ${norm180(st.obs) >= 0 ? 'a dritta' : 'a sinistra'})</span>`;
  };
  const fromEv = (e) => {
    const r = svg.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    return Math.atan2(x, -y) / R;
  };
  let drag = false;
  svg.addEventListener('pointerdown', (e) => { drag = true; svg.setPointerCapture(e.pointerId); st.obs = fromEv(e); draw(); });
  svg.addEventListener('pointermove', (e) => { if (drag) { st.obs = fromEv(e); draw(); } });
  svg.addEventListener('pointerup', () => { drag = false; });
  svg.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowDown'].includes(e.key)) { st.obs -= 5; draw(); e.preventDefault(); }
    if (['ArrowRight', 'ArrowUp'].includes(e.key)) { st.obs += 5; draw(); e.preventDefault(); }
  });
  for (const b of $$('[data-p]', el)) b.addEventListener('click', () => { st.prop = b.dataset.p; for (const x of $$('[data-p]', el)) x.setAttribute('aria-pressed', String(x === b)); draw(); });
  draw();
}

export function speciali(el) {
  el.innerHTML = `<div class="vessel-grid">${VESSELS.map((v) => `<div class="vessel"><b>${esc(v.name)}</b><div class="pics"><div><span class="eyebrow">Notte</span>${lightStack(v.lights)}</div><div><span class="eyebrow">Giorno</span>${dayShapes(v.shapes)}</div></div><p>${esc(v.desc)}</p></div>`).join('')}</div>`;
}

export function suoni(el) {
  let fast = false;
  let playing = null;
  const groups = [['manovra', 'Manovra e sorpasso (in vista)'], ['nebbia', 'Visibilità ridotta (ogni 2 minuti)']];
  el.innerHTML = `<label class="check"><input type="checkbox" id="sFast"> Durate accorciate (più rapido da ascoltare)</label>
    ${groups.map(([g, t]) => `<div class="field"><span class="lab">${t}</span><div class="sound-list">${SOUNDS.filter((s) => s.group === g).map((s) => `<div class="sound-row" data-s="${s.id}"><button type="button" class="play" aria-label="Ascolta: ${esc(s.name)}"><svg viewBox="0 0 16 16"><path d="M4 2 L14 8 L4 14 Z" fill="currentColor"/></svg></button><span class="pattern" aria-label="${patternText(s.p)}">${patternHtml(s.p)}</span><span class="desc">${esc(s.name)}</span></div>`).join('')}
      ${g === 'nebbia' ? `<div class="sound-row" data-s="bell" data-p="B"><button type="button" class="play" aria-label="Ascolta la campana"><svg viewBox="0 0 16 16"><path d="M4 2 L14 8 L4 14 Z" fill="currentColor"/></svg></button><span class="pattern"><i class="l"></i><i class="l"></i></span><span class="desc">Unità all'ancora o incagliata: rulli rapidi di campana a prua per 5 secondi ogni minuto</span></div>` : ''}</div></div>`).join('')}`;
  $('#sFast', el).addEventListener('change', (e) => { fast = e.target.checked; });
  for (const row of $$('.sound-row', el)) {
    const id = row.dataset.s;
    const p = row.dataset.p ?? SOUNDS.find((s) => s.id === id).p;
    $('.play', row).addEventListener('click', () => {
      if (playing === row) { stopAll(); return; }
      for (const r of $$('.sound-row', el)) r.classList.remove('playing');
      playing = row;
      row.classList.add('playing');
      const marks = $$('.pattern i', row);
      playPattern(p, {
        fast,
        onStep: (i) => { marks.forEach((m, k) => m.classList.toggle('on', p === 'B' ? i >= 0 : k === i)); if (i < 0) { row.classList.remove('playing'); if (playing === row) playing = null; } },
      });
    });
  }
  return () => stopAll();
}

export function iala(el) {
  el.innerHTML = `<svg class="svgbox" viewBox="0 0 420 260" role="img" aria-label="Ingresso in porto: rosso a sinistra, verde a dritta">
      <defs>${arrowDefs('ialaA', 'var(--muted)')}<filter id="glw" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="4"/></filter></defs>
      <rect width="420" height="260" fill="var(--chart-blue)"/>
      <path d="M0,0 H170 V110 L150,118 V20 H0 Z" fill="#c9b98f"/>
      <path d="M420,0 H250 V110 L270,118 V20 H420 Z" fill="#c9b98f"/>
      <circle cx="160" cy="116" r="14" fill="#ff3b3b" opacity=".5" filter="url(#glw)"/><circle cx="160" cy="116" r="6" fill="#ff3b3b"/>
      <circle cx="260" cy="116" r="14" fill="#22e06b" opacity=".5" filter="url(#glw)"/><circle cx="260" cy="116" r="6" fill="#22e06b"/>
      <text x="96" y="140" font-size="13" fill="var(--port)" font-weight="600">rosso a sinistra</text>
      <text x="270" y="140" font-size="13" fill="var(--stbd)" font-weight="600">verde a dritta</text>
      <path d="M210,250 C210,200 210,140 210,60" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 5" marker-end="url(#ialaA)"/>
      ${boatTop({ x: 210, y: 205, hdg: 0, sails: 'none', scale: 1.4 })}
      <text x="210" y="40" text-anchor="middle" font-size="13" fill="var(--ink)">porto</text>
    </svg>
    <p>Entrando (IALA regione A): <b>rosso a sinistra, verde a dritta</b>. Uscendo dal porto i lati si invertono.</p>`;
}
