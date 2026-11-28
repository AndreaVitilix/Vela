import { ROSA, BEAUFORT, DOUGLAS } from '../data/signals.js';
import { apparent } from '../sailing.js';
import { $, $$, esc } from '../util.js';
import { f1, arrowDefs, boatTop } from './draw.js';

const R = Math.PI / 180;

export function compass(el) {
  let sel = 315;
  const draw = () => {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = i * 22.5 * R;
      const r = i % 2 === 0 ? (i % 4 === 0 ? 118 : 92) : 34;
      pts.push(`${f1(Math.sin(a) * r)},${f1(-Math.cos(a) * r)}`);
    }
    const star = ROSA.map((w) => {
      const a = w.a * R;
      const main = w.a % 90 === 0;
      const r = main ? 118 : 92;
      const tip = [Math.sin(a) * r, -Math.cos(a) * r];
      const l = [Math.sin(a - 0.25) * 22, -Math.cos(a - 0.25) * 22];
      const rr = [Math.sin(a + 0.25) * 22, -Math.cos(a + 0.25) * 22];
      const on = w.a === sel;
      return `<path d="M0,0 L${f1(l[0])},${f1(l[1])} L${f1(tip[0])},${f1(tip[1])} Z" fill="${on ? 'var(--accent)' : 'var(--ink)'}"/><path d="M0,0 L${f1(rr[0])},${f1(rr[1])} L${f1(tip[0])},${f1(tip[1])} Z" fill="${on ? 'color-mix(in srgb, var(--accent) 55%, var(--surface))' : 'color-mix(in srgb, var(--ink) 35%, var(--surface))'}"/>`;
    }).join('');
    const labels = ROSA.map((w) => {
      const a = w.a * R;
      const r = 146;
      const x = Math.sin(a) * r, y = -Math.cos(a) * r;
      const on = w.a === sel;
      return `<g class="rw" data-a="${w.a}" style="cursor:pointer" tabindex="0" role="button" aria-label="${w.name}, da ${w.dir}">
        <circle cx="${f1(x)}" cy="${f1(y)}" r="30" fill="${on ? 'var(--accent-soft)' : 'transparent'}"/>
        <text x="${f1(x)}" y="${f1(y - 3)}" text-anchor="middle" font-size="17" font-weight="600" fill="${on ? 'var(--accent)' : 'var(--ink)'}">${w.name}</text>
        <text x="${f1(x)}" y="${f1(y + 13)}" text-anchor="middle" font-size="12" fill="var(--muted)" font-family="var(--font-mono)">${w.short}</text></g>`;
    }).join('');
    const w = ROSA.find((x) => x.a === sel);
    const a = sel * R;
    const ax = Math.sin(a) * 120, ay = -Math.cos(a) * 120;
    el.innerHTML = `<span class="eyebrow">Tocca un vento</span>
      <svg class="compass" viewBox="-190 -180 380 360" role="group" aria-label="Rosa dei venti">
        <defs>${arrowDefs('rwArr', 'var(--accent)')}</defs>
        <circle r="118" fill="none" stroke="var(--rule)"/>
        <circle r="60" fill="none" stroke="var(--rule)" stroke-dasharray="3 4"/>
        ${star}
        <line x1="${f1(ax * 1.05)}" y1="${f1(ay * 1.05)}" x2="${f1(ax * 0.3)}" y2="${f1(ay * 0.3)}" stroke="var(--accent)" stroke-width="5" marker-end="url(#rwArr)" opacity=".85"/>
        ${labels}
      </svg>
      <p><b>${w.name}</b>: soffia da <b>${w.dir}</b> (${w.a}°) verso ${ROSA.find((x) => x.a === (w.a + 180) % 360).dir}.</p>`;
    for (const g of $$('.rw', el)) {
      const pick = () => { sel = +g.dataset.a; draw(); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    }
  };
  draw();
}

export function apparentW(el) {
  const st = { tws: 12, twa: 60, bs: 6 };
  el.innerHTML = `<span class="eyebrow">Somma dei vettori</span>
    <div class="two">
      <svg class="svgbox" id="apSvg" viewBox="-150 -150 300 300" role="img" aria-label="Triangolo del vento apparente"></svg>
      <div style="display:grid;gap:12px">
        <div class="field"><label for="apTws">Vento reale <output id="apTwsO"></output></label><input type="range" id="apTws" min="4" max="30" step="1" value="${st.tws}"></div>
        <div class="field"><label for="apTwa">Angolo del vento reale dalla prua <output id="apTwaO"></output></label><input type="range" id="apTwa" min="30" max="180" step="5" value="${st.twa}"></div>
        <div class="field"><label for="apBs">Velocità della barca <output id="apBsO"></output></label><input type="range" id="apBs" min="0" max="10" step="0.5" value="${st.bs}"></div>
        <dl class="kv" id="apOut"></dl>
        <p class="muted" style="font-size:14px">Il vento apparente arriva sempre <b>più da prua</b> del vento reale. Di bolina è più forte del reale, in poppa più debole.</p>
      </div>
    </div>`;
  const svg = $('#apSvg', el);
  const draw = () => {
    const ap = apparent(st.twa, st.tws, st.bs);
    const k = Math.min(6.5, 190 / (st.tws + st.bs));
    // vettori come movimento dell'aria (verso cui soffia), testa-coda; il risultante arriva sulla prua
    const t = st.twa * R;
    const wt = [-Math.sin(t) * st.tws * k, Math.cos(t) * st.tws * k];
    const wm = [0, st.bs * k];
    const p2 = [0, 52];
    const p1 = [p2[0] - wm[0], p2[1] - wm[1]];
    const p0 = [p1[0] - wt[0], p1[1] - wt[1]];
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const lab = (a, b, txt, col, side) => {
      const [mx, my] = mid(a, b);
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const L = Math.hypot(dx, dy) || 1;
      const nx = (-dy / L) * side * 14, ny = (dx / L) * side * 14;
      return `<text x="${f1(mx + nx)}" y="${f1(my + ny)}" text-anchor="middle" font-size="12" fill="${col}" font-weight="600">${txt}</text>`;
    };
    svg.setAttribute('viewBox', '-150 -170 300 300');
    svg.innerHTML = `<defs>${arrowDefs('apT', '#2f6fb8')}${arrowDefs('apM', 'var(--muted)')}${arrowDefs('apA', 'var(--accent)')}</defs>
      ${boatTop({ x: 0, y: 100, hdg: 0, windFrom: ap.awa, scale: 2, color: 'var(--surface)' })}
      <line x1="${f1(p0[0])}" y1="${f1(p0[1])}" x2="${f1(p1[0])}" y2="${f1(p1[1])}" stroke="#2f6fb8" stroke-width="4" marker-end="url(#apT)"/>
      ${st.bs >= 0.2 ? `<line x1="${f1(p1[0])}" y1="${f1(p1[1])}" x2="${f1(p2[0])}" y2="${f1(p2[1])}" stroke="var(--muted)" stroke-width="4" marker-end="url(#apM)"/>` : ''}
      <line x1="${f1(p0[0])}" y1="${f1(p0[1])}" x2="${f1(p2[0])}" y2="${f1(p2[1])}" stroke="var(--accent)" stroke-width="4" stroke-dasharray="7 4" marker-end="url(#apA)"/>
      ${lab(p0, p1, 'reale', '#2f6fb8', 1)}
      ${st.bs >= 0.2 ? lab(p1, p2, 'trascinamento', 'var(--muted)', 1) : ''}
      ${lab(p0, p2, 'apparente', 'var(--accent)', -1)}`;
    $('#apTwsO', el).textContent = `${st.tws} kn`;
    $('#apTwaO', el).textContent = `${st.twa}°`;
    $('#apBsO', el).textContent = `${st.bs} kn`;
    $('#apOut', el).innerHTML = `<dt>Vento apparente</dt><dd>${ap.aws.toFixed(1)} kn</dd><dt>Angolo apparente</dt><dd>${Math.round(Math.abs(ap.awa))}°</dd><dt>Differenza di angolo</dt><dd>${Math.round(st.twa - Math.abs(ap.awa))}° più a prua</dd>`;
  };
  for (const [id, key] of [['apTws', 'tws'], ['apTwa', 'twa'], ['apBs', 'bs']]) {
    $('#' + id, el).addEventListener('input', (e) => { st[key] = +e.target.value; draw(); });
  }
  draw();
}

export function pressure(el) {
  let hemi = 'nord';
  const draw = () => {
    const iso = (cx, cy) => [26, 50, 74, 98].map((r) => `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.15}" ry="${r}" fill="none" stroke="var(--muted)" stroke-width="1"/>`).join('');
    // frecce tangenti con convergenza verso la bassa (attrito) e divergenza dall'alta
    const arrows = (cx, cy, cw, inward) => {
      let s = '';
      for (let k = 0; k < 8; k++) {
        const a = (k * 45 + 20) * R;
        const r = 62;
        const x = cx + Math.cos(a) * r * 1.15, y = cy + Math.sin(a) * r;
        const tang = cw ? a + Math.PI / 2 : a - Math.PI / 2;
        const tilt = inward ? (cw ? 0.35 : -0.35) : (cw ? -0.35 : 0.35);
        const d = tang + tilt;
        const L = 26;
        s += `<line x1="${f1(x - Math.cos(d) * L / 2)}" y1="${f1(y - Math.sin(d) * L / 2)}" x2="${f1(x + Math.cos(d) * L / 2)}" y2="${f1(y + Math.sin(d) * L / 2)}" stroke="var(--accent)" stroke-width="2.6" marker-end="url(#prA)"/>`;
      }
      return s;
    };
    const north = hemi === 'nord';
    el.innerHTML = `<div class="seg" role="group" aria-label="Emisfero"><button type="button" data-h="nord" aria-pressed="${north}">Emisfero nord</button><button type="button" data-h="sud" aria-pressed="${!north}">Emisfero sud</button></div>
      <svg class="svgbox" viewBox="0 0 520 230" role="img" aria-label="Circolazione dei venti attorno ad alta e bassa pressione">
        <defs>${arrowDefs('prA', 'var(--accent)')}</defs>
        ${iso(130, 115)}${iso(390, 115)}
        ${arrows(130, 115, north, false)}${arrows(390, 115, !north, true)}
        <text x="130" y="128" text-anchor="middle" font-size="38" font-weight="700" fill="var(--stbd)" font-family="var(--font-display)">A</text>
        <text x="390" y="128" text-anchor="middle" font-size="38" font-weight="700" fill="var(--port)" font-family="var(--font-display)">B</text>
      </svg>
      <p>${north ? 'Emisfero nord: attorno all\'<b>alta</b> i venti girano in senso <b>orario</b> e divergono; attorno alla <b>bassa</b> in senso <b>antiorario</b> e convergono verso il centro.' : 'Emisfero sud: i versi si invertono, perché la forza di Coriolis devia verso sinistra.'}</p>`;
    for (const b of $$('[data-h]', el)) b.addEventListener('click', () => { hemi = b.dataset.h; draw(); });
  };
  draw();
}

export function buysballot(el) {
  let from = 270;
  const names = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
  const card = (deg) => names[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];
  const draw = () => {
    const facing = from;
    const lowB = (facing + 120) % 360, highB = (facing + 300) % 360;
    const pos = (h, r) => { const a = (h / 12) * 360 * R; return [Math.sin(a) * r, -Math.cos(a) * r]; };
    let ticks = '';
    for (let h = 1; h <= 12; h++) {
      const [x, y] = pos(h, 96);
      ticks += `<text x="${f1(x)}" y="${f1(y + 5)}" text-anchor="middle" font-size="14" fill="var(--muted)" font-family="var(--font-mono)">${h}</text>`;
    }
    const [hx, hy] = pos(10, 62), [lx, ly] = pos(4, 62);
    const w = ROSA.find((x) => x.a === from);
    el.innerHTML = `<div class="two">
      <svg class="svgbox" viewBox="-130 -130 260 260" role="img" aria-label="Orologio di Buys Ballot">
        <defs>${arrowDefs('bbA', '#2f6fb8')}</defs>
        <circle r="112" fill="var(--surface-2)" stroke="var(--rule)"/>
        ${ticks}
        <line x1="0" y1="-128" x2="0" y2="-38" stroke="#2f6fb8" stroke-width="5" marker-end="url(#bbA)"/>
        <text x="8" y="-112" font-size="11" fill="#2f6fb8" font-weight="600">vento</text>
        <circle r="16" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>
        <path d="M-5,-14 L0,-24 L5,-14 Z" fill="var(--ink)"/>
        <circle cx="${f1(hx)}" cy="${f1(hy)}" r="20" fill="color-mix(in srgb, var(--stbd) 18%, var(--surface))" stroke="var(--stbd)"/>
        <text x="${f1(hx)}" y="${f1(hy + 8)}" text-anchor="middle" font-size="22" font-weight="700" fill="var(--stbd)" font-family="var(--font-display)">A</text>
        <circle cx="${f1(lx)}" cy="${f1(ly)}" r="20" fill="color-mix(in srgb, var(--port) 18%, var(--surface))" stroke="var(--port)"/>
        <text x="${f1(lx)}" y="${f1(ly + 8)}" text-anchor="middle" font-size="22" font-weight="700" fill="var(--port)" font-family="var(--font-display)">B</text>
      </svg>
      <div style="display:grid;gap:10px;align-content:start">
        <div class="field"><label for="bbFrom">Vento che ti arriva in faccia</label>
          <select id="bbFrom">${ROSA.map((x) => `<option value="${x.a}" ${x.a === from ? 'selected' : ''}>${x.name} (da ${x.dir})</option>`).join('')}</select></div>
        <p>Guardi verso <b>${w.dir}</b>, da dove arriva il ${w.name}. L'<b>alta pressione</b> è a ore 10, avanti a sinistra, verso <b>${card(highB)}</b>. La <b>bassa pressione</b> è a ore 4, dietro a destra, verso <b>${card(lowB)}</b>.</p>
        <p class="muted" style="font-size:14px">Nell'emisfero sud la regola si inverte.</p>
      </div></div>`;
    $('#bbFrom', el).addEventListener('change', (e) => { from = +e.target.value; draw(); });
  };
  draw();
}

export function brezze(el) {
  let day = true;
  const draw = () => {
    const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--accent)" stroke-width="3" marker-end="url(#bzA)"/>`;
    const flow = day
      ? arrow(90, 150, 300, 150) + arrow(330, 120, 330, 60) + arrow(300, 40, 90, 40) + arrow(60, 60, 60, 120)
      : arrow(300, 150, 90, 150) + arrow(60, 120, 60, 60) + arrow(90, 40, 300, 40) + arrow(330, 60, 330, 120);
    el.innerHTML = `<div class="seg" role="group" aria-label="Momento della giornata"><button type="button" data-d="1" aria-pressed="${day}">Giorno</button><button type="button" data-d="0" aria-pressed="${!day}">Notte</button></div>
      <svg class="svgbox" viewBox="0 0 420 200" role="img" aria-label="Brezza ${day ? 'di mare' : 'di terra'}">
        <defs>${arrowDefs('bzA', 'var(--accent)')}</defs>
        <rect x="0" y="0" width="420" height="200" fill="${day ? 'color-mix(in srgb, var(--scene-sky) 70%, var(--surface))' : '#0d1b28'}"/>
        <rect x="0" y="165" width="220" height="35" fill="var(--scene-sea)"/>
        <path d="M220,200 L220,168 Q280,150 340,160 Q380,140 420,150 L420,200 Z" fill="${day ? '#c9a86a' : '#5b4a2c'}"/>
        ${day ? '<circle cx="370" cy="40" r="18" fill="#ffcc33"/>' : '<circle cx="370" cy="40" r="14" fill="#e8e6d8"/><circle cx="377" cy="35" r="12" fill="#0d1b28"/>'}
        ${flow}
        <text x="110" y="192" font-size="12" fill="#fff">mare ${day ? 'più fresco' : 'più caldo'}</text>
        <text x="300" y="192" font-size="12" fill="#fff" text-anchor="middle">terra ${day ? 'più calda' : 'più fredda'}</text>
      </svg>
      <p>${day ? '<b>Brezza di mare</b>: di giorno la terra si scalda prima del mare, l\'aria calda sale e richiama aria fresca dal mare verso la costa.' : '<b>Brezza di terra</b>: di notte la terra perde calore più in fretta del mare e l\'aria scorre dalla costa verso l\'acqua più calda.'}</p>`;
    for (const b of $$('[data-d]', el)) b.addEventListener('click', () => { day = b.dataset.d === '1'; draw(); });
  };
  draw();
}

function knotsToForce(kn) {
  const lim = [1, 3, 6, 10, 16, 21, 27, 33, 40, 47, 55, 63];
  for (let i = 0; i < lim.length; i++) if (kn <= lim[i] + 0.49) return i;
  return 12;
}
export { knotsToForce };

export function beaufort(el) {
  let kn = 18;
  el.innerHTML = `<div class="field"><label for="bfKn">Vento <output id="bfKnO"></output></label><input type="range" id="bfKn" min="0" max="70" step="1" value="${kn}"></div><div class="tablewrap"><table class="data"><thead><tr><th class="num">Forza</th><th>Nome</th><th class="num">Nodi</th><th>Effetti e cosa fare</th></tr></thead><tbody id="bfBody"></tbody></table></div>`;
  const draw = () => {
    const f = knotsToForce(kn);
    $('#bfKnO', el).textContent = `${kn} nodi = forza ${f}`;
    $('#bfBody', el).innerHTML = BEAUFORT.map((r) => `<tr class="${r.f === f ? 'hl' : ''}"><td class="num"><b>${r.f}</b></td><td>${r.hl ? '<b>' + r.name + '</b>' : r.name}</td><td class="num">${r.kn}</td><td>${r.note}</td></tr>`).join('');
  };
  $('#bfKn', el).addEventListener('input', (e) => { kn = +e.target.value; draw(); });
  draw();
}

export function douglas(el) {
  let h = 1.0;
  const lim = [0, 0.1, 0.5, 1.25, 2.5, 4, 6, 9, 14];
  const stateOf = (v) => { if (v <= 0) return 0; for (let i = 1; i < lim.length; i++) if (v <= lim[i]) return i; return 9; };
  el.innerHTML = `<div class="field"><label for="dgH">Altezza significativa dell'onda <output id="dgHO"></output></label><input type="range" id="dgH" min="0" max="8" step="0.05" value="${h}"></div><div class="tablewrap"><table class="data"><thead><tr><th class="num">Stato</th><th>Nome</th><th class="num">Onde (m)</th><th>Note</th></tr></thead><tbody id="dgBody"></tbody></table></div>`;
  const draw = () => {
    const s = stateOf(h);
    $('#dgHO', el).textContent = `${h.toFixed(2).replace('.', ',')} m = stato ${s}`;
    $('#dgBody', el).innerHTML = DOUGLAS.map((r) => `<tr class="${r.s === s ? 'hl' : ''}"><td class="num"><b>${r.s}</b></td><td>${r.hl ? '<b>' + esc(r.name) + '</b>' : esc(r.name)}</td><td class="num">${r.h}</td><td>${r.note}</td></tr>`).join('');
  };
  $('#dgH', el).addEventListener('input', (e) => { h = +e.target.value; draw(); });
  draw();
}
