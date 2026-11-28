import { CARTE, BEAUFORT } from '../data/signals.js';
import { ROSA } from '../data/signals.js';
import { $, $$, esc } from '../util.js';
import { f1, arrowDefs } from './draw.js';
import { knotsToForce } from './meteo.js';

const R = Math.PI / 180;

export function carte(el) {
  el.innerHTML = `<div class="tablewrap"><table class="data"><thead><tr><th>Tipo di carta</th><th>Scala</th><th>Uso principale</th></tr></thead><tbody>
    ${CARTE.map((c) => `<tr><td><b>${esc(c.tipo)}</b></td><td class="mono">${esc(c.scala)}</td><td>${esc(c.uso)}</td></tr>`).join('')}
  </tbody></table></div><p class="muted" style="font-size:14px">Più il secondo numero della scala è piccolo, più la carta è dettagliata.</p>`;
}

export function ortodromia(el) {
  let mode = 'mercatore';
  const draw = () => {
    const merc = mode === 'mercatore';
    let grid = '';
    if (merc) {
      for (let x = 30; x <= 470; x += 55) grid += `<line x1="${x}" y1="20" x2="${x}" y2="220" stroke="var(--rule)"/>`;
      for (const y of [40, 85, 125, 160, 190, 215]) grid += `<line x1="20" y1="${y}" x2="480" y2="${y}" stroke="var(--rule)"/>`;
    } else {
      for (let k = -4; k <= 4; k++) grid += `<line x1="250" y1="-60" x2="${250 + k * 70}" y2="230" stroke="var(--rule)"/>`;
      for (const r of [130, 180, 230, 280]) grid += `<path d="M${250 - r},${-60 + r * 0.55} Q250,${-60 + r * 1.15} ${250 + r},${-60 + r * 0.55}" fill="none" stroke="var(--rule)"/>`;
    }
    const A = [70, 170], B = [430, 170];
    const straight = `M${A[0]},${A[1]} L${B[0]},${B[1]}`;
    const curved = merc ? `M${A[0]},${A[1]} Q250,40 ${B[0]},${B[1]}` : `M${A[0]},${A[1]} Q250,255 ${B[0]},${B[1]}`;
    const orto = merc ? curved : straight;
    const losso = merc ? straight : curved;
    el.innerHTML = `<div class="seg" role="group" aria-label="Tipo di carta"><button type="button" data-m="mercatore" aria-pressed="${merc}">Carta di Mercatore</button><button type="button" data-m="gnomonica" aria-pressed="${!merc}">Carta gnomonica</button></div>
      <svg class="svgbox" viewBox="0 0 500 240" role="img" aria-label="Ortodromia e lossodromia sulla carta ${mode}">
        <rect x="0" y="0" width="500" height="240" fill="var(--chart-blue)"/>
        ${grid}
        <path d="${orto}" fill="none" stroke="#2f6fb8" stroke-width="3.5"/>
        <path d="${losso}" fill="none" stroke="var(--port)" stroke-width="3.5" stroke-dasharray="${merc ? '0' : '8 5'}"/>
        <circle cx="${A[0]}" cy="${A[1]}" r="6" fill="var(--ink)"/><circle cx="${B[0]}" cy="${B[1]}" r="6" fill="var(--ink)"/>
        <text x="${A[0] - 4}" y="${A[1] + 24}" font-size="14" font-weight="600" fill="var(--ink)">A</text>
        <text x="${B[0] - 4}" y="${B[1] + 24}" font-size="14" font-weight="600" fill="var(--ink)">B</text>
        <text x="250" y="${merc ? 92 : 160}" text-anchor="middle" font-size="13" fill="#2f6fb8" font-weight="600">ortodromia</text>
        <text x="250" y="${merc ? 162 : 228}" text-anchor="middle" font-size="13" fill="var(--port)" font-weight="600">lossodromia</text>
        <text x="480" y="16" text-anchor="end" font-size="11" fill="var(--muted)">${merc ? 'Polo ↑  ·  Equatore ↓' : 'Polo ↑'}</text>
      </svg>
      <p>${merc ? 'Su Mercatore la <b>lossodromia</b> è una retta (prora costante); l\'<b>ortodromia</b> è una curva con la concavità verso l\'equatore: sembra più lunga ma è la più breve.' : 'Sulla gnomonica l\'<b>ortodromia</b> è una retta: la si traccia qui, la si divide in tratti e si riportano i punti su Mercatore.'}</p>`;
    for (const b of $$('[data-m]', el)) b.addEventListener('click', () => { mode = b.dataset.m; draw(); });
  };
  draw();
}

export function fronti(el) {
  const line = (y, color, sym) => {
    let s = `<path d="M20,${y} C120,${y - 18} 220,${y + 18} 330,${y}" fill="none" stroke="${color}" stroke-width="3"/>`;
    for (let i = 0; i < 6; i++) {
      const t = 0.08 + i * 0.15;
      const x = 20 + t * 310;
      const yy = y - Math.sin(t * Math.PI * 2) * 9;
      const kind = sym === 'mix' ? (i % 2 ? 'semi' : 'tri') : sym;
      const c = sym === 'mix' ? color : color;
      if (kind === 'tri') s += `<path d="M${f1(x - 7)},${f1(yy)} L${f1(x)},${f1(yy - 12)} L${f1(x + 7)},${f1(yy)} Z" fill="${c}"/>`;
      else s += `<path d="M${f1(x - 7)},${f1(yy)} A7,7 0 0 1 ${f1(x + 7)},${f1(yy)} Z" fill="${c}"/>`;
    }
    return s;
  };
  el.innerHTML = `<svg class="svgbox" viewBox="0 0 520 210" role="img" aria-label="Simboli dei fronti">
      ${line(40, '#2563eb', 'tri')}<text x="350" y="45" font-size="14" fill="var(--ink)"><tspan font-weight="600">Fronte freddo</tspan>: blu a triangoli</text>
      ${line(105, '#dc2626', 'semi')}<text x="350" y="110" font-size="14" fill="var(--ink)"><tspan font-weight="600">Fronte caldo</tspan>: rosso a semicerchi</text>
      ${line(170, '#7c3aed', 'mix')}<text x="350" y="175" font-size="14" fill="var(--ink)"><tspan font-weight="600">Fronte occluso</tspan>: viola, misto</text>
    </svg>
    <p class="muted" style="font-size:14px">I simboli puntano nella direzione in cui il fronte avanza.</p>`;
}

export function ventosuolo(el) {
  const st = { vg: 30, where: 'mare' };
  el.innerHTML = `<div class="two"><div style="display:grid;gap:12px">
      <div class="field"><label for="vsVg">Vento geostrofico dal nomogramma <output id="vsVgO"></output></label><input type="range" id="vsVg" min="5" max="60" step="1" value="${st.vg}"></div>
      <div class="field"><span class="lab">Dove navighi</span><div class="seg" role="group">${[['mare', 'In mare aperto'], ['costa', 'Vicino alla costa']].map(([k, v]) => `<button type="button" data-w="${k}" aria-pressed="${st.where === k}">${v}</button>`).join('')}</div></div>
    </div><dl class="kv" id="vsOut"></dl></div>`;
  const draw = () => {
    $('#vsVgO', el).textContent = `${st.vg} nodi`;
    const lo = st.where === 'mare' ? st.vg * 0.7 : st.vg * 0.5;
    const hi = st.where === 'mare' ? st.vg * 0.7 : st.vg * 0.7;
    const txt = lo === hi ? `${Math.round(lo)} kn` : `${Math.round(lo)}–${Math.round(hi)} kn`;
    const f1 = knotsToForce(lo), f2 = knotsToForce(hi);
    $('#vsOut', el).innerHTML = `<dt>Riduzione</dt><dd>${st.where === 'mare' ? 'circa 30%' : '30–50%'}</dd><dt>Vento al suolo</dt><dd>${txt}</dd><dt>Forza Beaufort</dt><dd>${f1 === f2 ? f1 : f1 + '–' + f2} (${BEAUFORT[f2].name.toLowerCase()})</dd><dt>Deviazione verso la bassa</dt><dd>${st.where === 'mare' ? '5°–10°' : 'fino a 30° sulla terraferma'}</dd>`;
  };
  $('#vsVg', el).addEventListener('input', (e) => { st.vg = +e.target.value; draw(); });
  for (const b of $$('[data-w]', el)) b.addEventListener('click', () => { st.where = b.dataset.w; for (const x of $$('[data-w]', el)) x.setAttribute('aria-pressed', String(x === b)); draw(); });
  draw();
}

export function barbSvg(kn, from, size = 200) {
  const a = from * R;
  const ux = Math.sin(a), uy = -Math.cos(a);
  const px = -uy, py = ux; // perpendicolare
  const L = 78;
  const cx = 0, cy = 0;
  const ex = cx + ux * L, ey = cy + uy * L;
  let s = `<circle cx="0" cy="0" r="6" fill="none" stroke="var(--ink)" stroke-width="2"/><line x1="${f1(ux * 6)}" y1="${f1(uy * 6)}" x2="${f1(ex)}" y2="${f1(ey)}" stroke="var(--ink)" stroke-width="2.4"/>`;
  let rest = Math.round(kn / 5) * 5;
  let d = 0;
  const step = 9;
  while (rest >= 50) {
    const bx = ex - ux * d, by = ey - uy * d;
    const b2x = ex - ux * (d + step), b2y = ey - uy * (d + step);
    s += `<path d="M${f1(bx)},${f1(by)} L${f1(bx + px * 24)},${f1(by + py * 24)} L${f1(b2x)},${f1(b2y)} Z" fill="var(--ink)"/>`;
    d += step + 3;
    rest -= 50;
  }
  while (rest >= 10) {
    const bx = ex - ux * d, by = ey - uy * d;
    s += `<line x1="${f1(bx)}" y1="${f1(by)}" x2="${f1(bx + px * 24 + ux * 6)}" y2="${f1(by + py * 24 + uy * 6)}" stroke="var(--ink)" stroke-width="2.4"/>`;
    d += step;
    rest -= 10;
  }
  if (rest >= 5) {
    if (d === 0) d = step;
    const bx = ex - ux * d, by = ey - uy * d;
    s += `<line x1="${f1(bx)}" y1="${f1(by)}" x2="${f1(bx + px * 12 + ux * 3)}" y2="${f1(by + py * 12 + uy * 3)}" stroke="var(--ink)" stroke-width="2.4"/>`;
  }
  return `<svg viewBox="-110 -110 220 220" width="${size}" height="${size}" role="img" aria-label="Barbula: ${kn} nodi da ${from} gradi">${s}</svg>`;
}

export function barbule(el) {
  const st = { kn: 25, from: 315 };
  el.innerHTML = `<div class="two"><div style="display:grid;place-items:center" id="bbSvg"></div>
    <div style="display:grid;gap:12px;align-content:start">
      <div class="field"><label for="brKn">Intensità <output id="brKnO"></output></label><input type="range" id="brKn" min="0" max="120" step="5" value="${st.kn}"></div>
      <div class="field"><label for="brFrom">Provenienza</label><select id="brFrom">${ROSA.map((x) => `<option value="${x.a}" ${x.a === st.from ? 'selected' : ''}>${x.name} (${x.dir})</option>`).join('')}</select></div>
      <p id="brTxt"></p>
    </div></div>`;
  const draw = () => {
    $('#bbSvg', el).innerHTML = barbSvg(st.kn, st.from);
    $('#brKnO', el).textContent = `${st.kn} nodi`;
    const flags = Math.floor(st.kn / 50), longs = Math.floor((st.kn % 50) / 10), shorts = (st.kn % 10) >= 5 ? 1 : 0;
    const parts = [];
    if (flags) parts.push(`${flags} bandierin${flags > 1 ? 'e' : 'a'} (${flags * 50})`);
    if (longs) parts.push(`${longs} stanghett${longs > 1 ? 'e' : 'a'} lung${longs > 1 ? 'he' : 'a'} (${longs * 10})`);
    if (shorts) parts.push('1 stanghetta corta (5)');
    $('#brTxt', el).innerHTML = st.kn === 0 ? 'Calma: solo il cerchio.' : `${parts.join(' + ')} = <b>${st.kn} nodi</b>, forza ${knotsToForce(st.kn)} Beaufort.`;
  };
  $('#brKn', el).addEventListener('input', (e) => { st.kn = +e.target.value; draw(); });
  $('#brFrom', el).addEventListener('change', (e) => { st.from = +e.target.value; draw(); });
  draw();
}
