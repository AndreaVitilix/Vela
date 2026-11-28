import { ANDATURE, andatura } from '../sailing.js';
import { PARTENZA } from '../data/signals.js';
import { ORALE } from '../data/questions.js';
import { $, $$, esc } from '../util.js';
import { f1, boatTop, windArrow, arrowDefs } from './draw.js';

const R = Math.PI / 180;

export function vela2d(el) {
  const lab = (id, text, x, y, tx, ty, anchor = 'start') => `<a href="#parte-${id}"><line x1="${x}" y1="${y}" x2="${tx}" y2="${ty - 4}" stroke="var(--muted)" stroke-width="1"/><circle cx="${x}" cy="${y}" r="3.5" fill="var(--accent)"/><text x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="14" font-weight="600" fill="var(--accent)" style="text-decoration:underline">${text}</text></a>`;
  const battens = [80, 130, 180, 230].map((y) => {
    const t = (y - 40) / 250;
    const leechX = 226 - (1 - Math.pow(1 - t, 1)) * 131 - Math.sin(Math.PI * t) * 18;
    return `<line x1="${f1(leechX + 4)}" y1="${y}" x2="222" y2="${y + 1}" stroke="var(--muted)" stroke-width="2"/>`;
  }).join('');
  const seams = [60, 105, 155, 205, 255].map((y) => {
    const t = (y - 40) / 250;
    const leechX = 226 - t * 131 - Math.sin(Math.PI * t) * 18;
    return `<line x1="${f1(leechX)}" y1="${y}" x2="226" y2="${y}" stroke="var(--rule)" stroke-width="1"/>`;
  }).join('');
  el.innerHTML = `<span class="eyebrow">Tocca un nome per vederlo sulla barca 3D</span>
    <svg class="svgbox" viewBox="0 0 440 380" role="img" aria-label="Anatomia di randa e fiocco">
      <rect width="440" height="380" fill="var(--surface)"/>
      <rect x="0" y="336" width="440" height="44" fill="var(--chart-blue)"/>
      <path d="M40,318 L392,318 L370,340 L70,340 Z" fill="var(--surface-2)" stroke="var(--ink)" stroke-width="1.5"/>
      <line x1="230" y1="318" x2="230" y2="28" stroke="var(--ink)" stroke-width="4"/>
      <line x1="232" y1="292" x2="92" y2="294" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
      <line x1="388" y1="318" x2="233" y2="70" stroke="var(--muted)" stroke-width="1.5"/>
      <line x1="228" y1="32" x2="44" y2="318" stroke="var(--muted)" stroke-width="1.2"/>
      <path d="M226,40 Q148,150 95,289 L226,288 Z" fill="color-mix(in srgb, var(--chart-blue) 50%, var(--surface))" stroke="var(--ink)" stroke-width="1.5"/>
      ${seams}${battens}
      <line x1="226" y1="258" x2="110" y2="258" stroke="var(--accent)" stroke-width="1" stroke-dasharray="3 3"/>
      <path d="M372,312 L246,92 L288,300 Z" fill="color-mix(in srgb, var(--surface-2) 70%, var(--surface))" stroke="var(--ink)" stroke-width="1.5"/>
      ${lab('angolo-penna', 'Angolo di penna', 226, 40, 252, 24)}
      ${lab('balumina', 'Balumina', 158, 160, 20, 150)}
      ${lab('stecche', 'Stecche', 175, 130, 20, 112)}
      ${lab('ferzi', 'Ferzi', 200, 205, 20, 192)}
      ${lab('terzaroli', 'Mano di terzaroli', 150, 258, 20, 236)}
      ${lab('angolo-scotta', 'Angolo di scotta', 95, 289, 10, 280)}
      ${lab('base', 'Base', 160, 291, 140, 312, 'middle')}
      ${lab('angolo-mura', 'Angolo di mura', 372, 312, 430, 300, 'end')}
      ${lab('inferitura', 'Inferitura', 309, 202, 430, 190, 'end')}
      ${lab('angolo-scotta', 'Angolo di scotta', 288, 300, 300, 360, 'middle')}
      <text x="130" y="200" font-size="15" font-weight="700" fill="var(--ink)" font-family="var(--font-display)" opacity=".5">RANDA</text>
      <text x="268" y="250" font-size="13" font-weight="700" fill="var(--ink)" font-family="var(--font-display)" opacity=".5">FIOCCO</text>
    </svg>`;
}

export function andature(el) {
  let sel = 90;
  const draw = () => {
    const hdgs = [0, 45, 70, 90, 120, 145, 180, -145, -120, -90, -70, -45];
    const boats = hdgs.map((h) => {
      const r = h === 0 ? 0 : 135;
      const a = h * R;
      const x = Math.sin(a) * r, y = -Math.cos(a) * r + (h === 0 ? 0 : 8);
      const on = Math.abs(h) === Math.abs(sel) && Math.sign(h || 1) === Math.sign(sel || 1);
      return `<g class="and-b" data-h="${h}" style="cursor:pointer" tabindex="0" role="button" aria-label="${andatura(h).name}">${on ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="30" fill="var(--accent-soft)"/>` : ''}${boatTop({ x, y, hdg: h, windFrom: 0, scale: 1.15, color: on ? 'color-mix(in srgb, var(--accent) 25%, var(--surface))' : 'var(--surface)', stroke: on ? 'var(--accent)' : 'var(--ink)' })}</g>`;
    }).join('');
    const sector = (a0, a1, r0, r1, fill) => {
      const p = (a, r) => [Math.sin(a * R) * r, -Math.cos(a * R) * r];
      const [x0, y0] = p(a0, r1), [x1, y1] = p(a1, r1), [x2, y2] = p(a1, r0), [x3, y3] = p(a0, r0);
      return `<path d="M${f1(x0)},${f1(y0)} A${r1},${r1} 0 0 1 ${f1(x1)},${f1(y1)} L${f1(x2)},${f1(y2)} A${r0},${r0} 0 0 0 ${f1(x3)},${f1(y3)} Z" fill="${fill}"/>`;
    };
    const labels = ANDATURE.filter((a) => a.id !== 'angolo-morto').map((a) => {
      const mid = (a.from + Math.min(180, a.to)) / 2;
      const p = (s) => [Math.sin(s * mid * R) * 186, -Math.cos(s * mid * R) * 186];
      const [x, y] = p(1), [x2, y2] = p(-1);
      return `<text x="${f1(x)}" y="${f1(y + 4)}" text-anchor="${mid > 160 ? 'middle' : 'start'}" font-size="11.5" fill="var(--muted)">${a.name}</text><text x="${f1(x2)}" y="${f1(y2 + 4)}" text-anchor="${mid > 160 ? 'middle' : 'end'}" font-size="11.5" fill="var(--muted)">${a.name}</text>`;
    }).join('');
    const A = andatura(sel);
    el.innerHTML = `<div class="two">
      <svg class="svgbox" viewBox="-250 -235 500 470" role="group" aria-label="Le andature attorno alla rosa del vento">
        ${sector(-45, 45, 0, 170, 'color-mix(in srgb, var(--ko) 14%, transparent)')}
        <circle r="170" fill="none" stroke="var(--rule)"/>
        ${windArrow(0, -210, 0, 40, '#2f6fb8', 'andW')}
        <text x="0" y="-182" text-anchor="middle" font-size="12" fill="var(--ko)">angolo morto</text>
        <text x="-150" y="215" font-size="13" fill="var(--stbd)" font-weight="600">mure a dritta</text>
        <text x="150" y="215" text-anchor="end" font-size="13" fill="var(--port)" font-weight="600">mure a sinistra</text>
        ${labels}${boats}
      </svg>
      <div style="display:grid;gap:10px;align-content:start">
        <span class="eyebrow">${Math.abs(sel)}° dal vento · ${sel === 0 ? 'prua al vento' : sel > 0 ? 'mure a sinistra' : 'mure a dritta'}</span>
        <h3 style="font-size:30px">${A.name}</h3>
        <p>${A.text}</p>
        <p><a class="btn small" href="#barca" id="andTo3d">Prova nel 3D con la modalità Vento →</a></p>
      </div></div>`;
    for (const g of $$('.and-b', el)) {
      const pick = () => { sel = +g.dataset.h; draw(); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    }
    $('#andTo3d', el).addEventListener('click', () => {
      try { sessionStorage.setItem('vela-open-wind', String(-sel || 90)); } catch { /* ignora */ }
    });
  };
  draw();
}

export function cime(el) {
  let on = 'tutte';
  const types = [
    ['lunga', 'Cime di lunga', '#2f6fb8'],
    ['traversini', 'Traversini', '#d08a1e'],
    ['spring', 'Spring', 'var(--accent)'],
  ];
  const draw = () => {
    const vis = (k) => on === 'tutte' || on === k;
    const ln = (k, x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${types.find((t) => t[0] === k)[2]}" stroke-width="${on === k ? 4 : 3}" opacity="${vis(k) ? 1 : 0.12}" stroke-linecap="round"/>`;
    // barca parallela alla banchina, prua a destra
    const boat = `<g transform="translate(250,118) rotate(90) scale(4.6)"><path d="M0,-21 C7,-13 8.5,5 6.5,18 L-6.5,18 C-8.5,5 -7,-13 0,-21 Z" fill="var(--surface)" stroke="var(--ink)" stroke-width=".4"/></g>`;
    const bow = [345, 108], stern = [175, 108], mid = [255, 98];
    el.innerHTML = `<div class="seg" role="group" aria-label="Tipo di cima">${[['tutte', 'Tutte'], ...types.map((t) => [t[0], t[1]])].map(([k, v]) => `<button type="button" data-c="${k}" aria-pressed="${on === k}">${v}</button>`).join('')}</div>
      <svg class="svgbox" viewBox="0 0 520 200" role="img" aria-label="Cime d'ormeggio in banchina">
        <rect width="520" height="200" fill="var(--chart-blue)"/>
        <rect width="520" height="62" fill="#b7aa8a"/>
        <text x="12" y="26" font-size="13" fill="#3b3426" font-weight="600">BANCHINA</text>
        ${[60, 175, 255, 345, 460].map((x) => `<circle cx="${x}" cy="58" r="5" fill="#3b3426"/>`).join('')}
        ${boat}
        ${ln('lunga', bow[0], bow[1], 460, 58)}${ln('lunga', stern[0], stern[1], 60, 58)}
        ${ln('traversini', bow[0] - 8, bow[1], bow[0] - 8, 58)}${ln('traversini', stern[0] + 8, stern[1], stern[0] + 8, 58)}
        ${ln('spring', mid[0] + 25, mid[1], 175, 58)}${ln('spring', mid[0] - 25, mid[1], 345, 58)}
        <text x="440" y="175" font-size="12" fill="var(--ink)">prua →</text>
      </svg>
      <p id="cimeTxt"></p>`;
    const txt = {
      tutte: 'Cime di lunga (blu), traversini (arancio) e spring (magenta) lavorano insieme.',
      lunga: '<b>Cime di lunga</b>: dalla prua a terra oltre la prua e dalla poppa a terra oltre la poppa.',
      traversini: '<b>Traversini</b>: perpendicolari o diagonali alla murata, impediscono alla barca di allontanarsi lateralmente.',
      spring: '<b>Spring</b>: incrociati, da prua verso poppa in banchina e da poppa verso prua; bloccano i movimenti avanti e indietro.',
    };
    $('#cimeTxt', el).innerHTML = txt[on];
    for (const b of $$('[data-c]', el)) b.addEventListener('click', () => { on = b.dataset.c; draw(); });
  };
  draw();
}

export function checklist(el) {
  const draw = () => {
    el.innerHTML = `<div class="checklist">${PARTENZA.map((t, i) => `<label><input type="checkbox" id="ck-${i}"><span>${esc(t)}</span></label>`).join('')}</div>
      <p id="ckOut" class="muted" aria-live="polite">0 di ${PARTENZA.length} controlli fatti.</p>
      <div><button type="button" class="btn small" id="ckReset">Ricomincia</button></div>`;
    const upd = () => {
      const n = $$('input', el).filter((i) => i.checked).length;
      $('#ckOut', el).innerHTML = n === PARTENZA.length ? '<b class="ok">Tutto pronto.</b> Ora: accendere il motore, assegnare i compiti e mollare per prima la cima di poppa di sottovento.' : `${n} di ${PARTENZA.length} controlli fatti.`;
    };
    for (const i of $$('input', el)) i.addEventListener('change', upd);
    $('#ckReset', el).addEventListener('click', draw);
  };
  draw();
}

export function faq(el) {
  el.innerHTML = `<div class="faq">${ORALE.filter((q) => q.pdf).map((q) => `<details><summary>${esc(q.q)}</summary><div>${q.a}</div></details>`).join('')}</div>`;
}

void arrowDefs;
