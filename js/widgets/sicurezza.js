import { FLAGS, DIST, DOTAZIONI, DOTAZIONI_VELA, RACC_DIST, RACCOMANDATE, ESTINTORI, FIRE_CLASSES } from '../data/signals.js';
import { $, $$, esc } from '../util.js';
import { flagSvg } from './draw.js';

const SCRIPTS = {
  mayday: {
    name: 'MAYDAY', sub: 'Soccorso: pericolo grave e imminente',
    fields: [['nome', 'Nome della barca', 'Aurora'], ['mmsi', 'MMSI (9 cifre)', '247123456'], ['pos', 'Posizione', '43°32\' N 010°14\' E'], ['natura', 'Natura del pericolo', 'Fire on board'], ['pob', 'Persone a bordo', '4']],
    build: (f) => [
      ['kw', 'MAYDAY, MAYDAY, MAYDAY'],
      ['', `<span class="kw">This is</span> ${f.nome}, ${f.nome}, ${f.nome}, <span class="kw">MMSI</span> ${f.mmsi}`],
      ['', `<span class="kw">MAYDAY</span> ${f.nome}`],
      ['', `<span class="kw">Position</span> ${f.pos}`],
      ['', `<span class="kw">Nature of distress:</span> ${f.natura}`],
      ['kw', 'Immediate assistance required'],
      ['', `${f.pob} <span class="kw">persons on board</span>`],
      ['kw', 'Over'],
    ],
    note: 'Prima della chiamata in fonia: tasto rosso <b>DSC Distress</b> premuto per 5 secondi (invia MMSI e posizione GPS).',
  },
  panpan: {
    name: 'PAN PAN', sub: 'Urgenza: nessun pericolo immediato per la vita',
    fields: [['nome', 'Nome della barca', 'Aurora'], ['mmsi', 'MMSI', '247123456'], ['pos', 'Posizione', '2 miglia a sud di Capo Mele'], ['natura', 'Natura dell\'urgenza', 'Engine failure, drifting, weather calm'], ['req', 'Richiesta', 'Requesting assistance']],
    build: (f) => [
      ['kw', 'PAN PAN, PAN PAN, PAN PAN'],
      ['', '<span class="kw">All stations, all stations, all stations</span> (oppure il nome di una stazione)'],
      ['', `<span class="kw">This is</span> ${f.nome}, ${f.nome}, ${f.nome}, <span class="kw">MMSI</span> ${f.mmsi}`],
      ['', `<span class="kw">Position</span> ${f.pos}`],
      ['', `<span class="kw">Nature of urgency:</span> ${f.natura}`],
      ['', `${f.req}`],
      ['kw', 'Over'],
    ],
    note: 'Esempi: avaria totale al motore in mare aperto con meteo calmo, avaria al timone lontano da ostacoli, consulenza medica (C.I.R.M.: "requesting medical advice").',
  },
  securite: {
    name: 'SÉCURITÉ', sub: 'Sicurezza: avvisi alla navigazione',
    fields: [['nome', 'Nome della barca', 'Aurora'], ['ch', 'Canale di lavoro', '06']],
    build: (f) => [
      ['kw', 'SÉCURITÉ, SÉCURITÉ, SÉCURITÉ'],
      ['kw', 'All stations, all stations, all stations'],
      ['', `<span class="kw">This is</span> ${f.nome}, ${f.nome}, ${f.nome}`],
      ['', `<span class="kw">Navigational warning follows on channel</span> ${f.ch}`],
      ['kw', 'Out'],
    ],
    note: 'Poi ci si sposta sul canale di lavoro, si ripete l\'introduzione, si legge il messaggio (es. container alla deriva, faro spento, burrasca imminente) e si chiude con "Out".',
  },
};

export function vhf(el) {
  let tab = 'mayday';
  const vals = {};
  const draw = () => {
    const s = SCRIPTS[tab];
    for (const [k, , def] of s.fields) if (vals[k] === undefined) vals[k] = def;
    el.innerHTML = `<div class="seg" role="tablist">${Object.entries(SCRIPTS).map(([k, v]) => `<button type="button" role="tab" data-t="${k}" aria-pressed="${k === tab}">${v.name}</button>`).join('')}</div>
      <p class="muted">${s.sub}</p>
      <div class="two">
        <div style="display:grid;gap:8px">${s.fields.map(([k, lab]) => `<div class="field"><label for="vf-${k}">${lab}</label><input type="text" id="vf-${k}" data-k="${k}" value="${esc(vals[k])}"></div>`).join('')}</div>
        <div style="display:grid;gap:10px;align-content:start"><div class="radio-script" id="vScript" aria-live="polite"></div><p style="font-size:14px">${s.note}</p></div>
      </div>`;
    const render = () => {
      const f = Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, esc(v || '…')]));
      $('#vScript', el).innerHTML = s.build(f).map(([c, t]) => (c === 'kw' ? `<span class="kw">${t}</span>` : t)).join('\n');
    };
    for (const inp of $$('[data-k]', el)) inp.addEventListener('input', () => { vals[inp.dataset.k] = inp.value; render(); });
    for (const b of $$('[data-t]', el)) b.addEventListener('click', () => { tab = b.dataset.t; draw(); });
    render();
  };
  draw();
}

export function incendi(el) {
  el.innerHTML = `<div class="knots">${FIRE_CLASSES.map((c) => `<div class="knot"><span class="kind">Classe ${c.c}</span><h3>${c.name}</h3><p class="muted" style="font-size:14px">${c.ex}</p><p class="use">${c.how}</p></div>`).join('')}</div>
    <div class="field"><span class="lab">Riconoscere gli estintori a colpo d'occhio</span>
    <div class="tablewrap"><table class="data"><thead><tr><th>Tipo</th><th>Manichetta</th><th class="num">Manometro</th><th>Forma e dettagli</th></tr></thead><tbody>
    ${ESTINTORI.map((e) => `<tr><td><b>${e.tipo}</b></td><td>${e.man}</td><td class="num">${e.mano}</td><td>${e.forma}</td></tr>`).join('')}
    </tbody></table></div></div>
    <div class="exam"><span class="eyebrow">Domanda d'esame</span>Incendio in cucina sul piano a induzione: lo spegni con l'estintore a <b>CO₂</b> (è elettrico); con il raffreddamento il vetro del piano può rompersi.</div>`;
}

export function bandiere(el) {
  el.innerHTML = `<div class="flag-grid">${FLAGS.map((f) => `<div class="flag">${flagSvg(f.id)}<b>${f.name}</b><span>${f.desc}</span></div>`).join('')}</div>
    <div class="field"><span class="lab">Segnale di pericolo NC</span><div style="display:flex;flex-direction:column;gap:2px;width:110px">${flagSvg('N')}${flagSvg('C')}</div></div>`;
}

function cell(v) {
  if (!v) return '';
  return v === 1 ? '✓' : `✓ ×${v}`;
}

export function dotazioni(el) {
  let d = 2;
  el.innerHTML = `<div class="seg" role="group" aria-label="Distanza dalla costa">${DIST.map((x, i) => `<button type="button" data-d="${i}" aria-pressed="${i === d}">${x}</button>`).join('')}</div>
    <div id="dotList"></div>
    <div class="note">${DOTAZIONI_VELA}</div>
    <details class="panel"><summary>Tabella completa</summary><div class="panel-body"><div class="tablewrap"><table class="data"><thead><tr><th>Dotazione</th>${DIST.map((x) => `<th class="num">${x.replace('Entro ', '')}</th>`).join('')}</tr></thead><tbody>
      ${DOTAZIONI.map((r) => `<tr><td>${esc(r.n)}</td>${r.v.map((v) => `<td class="num">${cell(v)}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div></div></details>`;
  const draw = () => {
    const items = DOTAZIONI.filter((r) => r.v[d]);
    $('#dotList', el).innerHTML = `<p><b>${items.length} dotazioni obbligatorie</b> ${d === 0 ? 'senza limiti dalla costa' : d === 6 ? 'in acque interne' : DIST[d].toLowerCase().replace('mn', 'miglia')}:</p>
      <ul class="clean" style="display:grid;gap:4px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${items.map((r) => `<li style="display:flex;gap:8px;align-items:baseline"><span class="ok" aria-hidden="true">✓</span><span>${esc(r.n)}${r.v[d] > 1 ? ` <b class="mono">×${r.v[d]}</b>` : ''}</span></li>`).join('')}</ul>`;
  };
  for (const b of $$('[data-d]', el)) b.addEventListener('click', () => { d = +b.dataset.d; for (const x of $$('[data-d]', el)) x.setAttribute('aria-pressed', String(x === b)); draw(); });
  draw();
}

export function raccomandate(el) {
  el.innerHTML = `<div class="tablewrap"><table class="data"><thead><tr><th>Dotazione raccomandata</th>${RACC_DIST.map((x) => `<th class="num">${x.replace('Entro ', '')}</th>`).join('')}</tr></thead><tbody>
    ${RACCOMANDATE.map((r) => `<tr><td>${esc(r.n)}</td>${r.v.map((v) => `<td class="num">${cell(v)}</td>`).join('')}</tr>`).join('')}
  </tbody></table></div>`;
}
