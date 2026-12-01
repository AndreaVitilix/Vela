import { getViewer, PRESETS } from '../three/viewer.js';
import { PARTS, CATEGORIES, QUIZ_PARTS, partName } from '../data/parts.js';
import { ANDATURE, andatura, mure, trim, norm180 } from '../sailing.js';
import { store } from '../store.js';
import { $, $$, esc, norm, shuffle } from '../util.js';

// Stato persistente tra una visita e l'altra della pagina
const S = {
  mode: 'explore',
  selected: null,
  regions: [],
  layers: { scafo: true, interni: true, appendici: true, coperta: true, armo: true, correnti: true, vele: true, fanali: true, markers: false },
  labels: 'main',
  section: 'none',
  sectionPos: 6.3,
  xray: false,
  focus: false,
  water: 'normale',
  explode: 0,
  rig: { rig: 'frazionato', jib: 'fiocco', rake: 1, bend: 0.35, reef: 0, vang: 0.6 },
  twa: 50,
  prop: 'vela',
  autoRotate: false,
  query: '',
};
const RIG_DEFAULT = { rig: 'frazionato', jib: 'fiocco', rake: 1, bend: 0.35, reef: 0, vang: 0.6 };
const JIB_FOR = { fiocco: 'fiocco', genoa: 'genoa', tormentina: 'tormentina', gennaker: 'gennaker', bompresso: 'gennaker', spinnaker: 'spinnaker', tangone: 'spinnaker' };
const VIEW_NAMES = { libera: 'Libera', prua: 'Prua', poppa: 'Poppa', dritta: 'Dritta', sinistra: 'Sinistra', alto: 'Dall\'alto', carena: 'Carena' };
const LAYER_NAMES = { scafo: 'Scafo e coperta', interni: 'Interni', appendici: 'Appendici', coperta: 'Attrezzatura', armo: 'Albero e manovre fisse', correnti: 'Manovre correnti', vele: 'Vele', fanali: 'Fanali' };
const REGION_NAMES = { prua: 'Prua', poppa: 'Poppa', masconi: 'Mascone', giardinetti: 'Giardinetto', dritta: 'Dritta', sinistra: 'Sinistra' };
const JIB_NAMES = { fiocco: 'Fiocco', genoa: 'Genoa', tormentina: 'Tormentina', gennaker: 'Gennaker', spinnaker: 'Spinnaker', none: 'Nessuna' };

export function renderBarca(root, arg) {
  root.innerHTML = `
  <div class="barca">
    <div class="stage" id="stage">
      <div class="stage-top">
        <div class="seg views" role="group" aria-label="Punto di vista">
          ${Object.entries(VIEW_NAMES).map(([k, v]) => `<button type="button" data-view="${k}">${v}</button>`).join('')}
        </div>
      </div>
      <div class="stage-hint">Trascina per ruotare · rotella o pizzico per lo zoom · clicca una parte</div>
      <div class="hud" id="hud" hidden></div>
      <div class="quiz-prompt" id="qprompt" hidden></div>
    </div>
    <aside class="dock" aria-label="Pannello della barca">
      <div class="modes" role="tablist">
        <button role="tab" data-mode="explore">Esplora</button>
        <button role="tab" data-mode="wind">Vento</button>
        <button role="tab" data-mode="night">Notte</button>
        <button role="tab" data-mode="quiz">Quiz</button>
      </div>
      <div class="dock-body" id="dock"></div>
    </aside>
  </div>`;

  // richieste arrivate da altre pagine (es. "Prova nel 3D")
  try {
    const w = sessionStorage.getItem('vela-open-wind');
    if (w !== null) { S.mode = 'wind'; S.twa = +w; sessionStorage.removeItem('vela-open-wind'); }
    const oq = sessionStorage.getItem('vela-open-quiz');
    if (oq) { S.mode = 'quiz'; S.autoList = oq === 'list'; sessionStorage.removeItem('vela-open-quiz'); }
  } catch { /* storage non disponibile */ }

  let viewer;
  try {
    viewer = getViewer();
  } catch (e) {
    $('#stage', root).innerHTML = `<div class="placeholder" style="margin:16px"><strong>La grafica 3D non è disponibile</strong>Il browser non supporta WebGL. Puoi comunque usare Teoria, Manovre e Allenati.</div>`;
    return { destroy() {} };
  }
  const stage = $('#stage', root);
  viewer.mount(stage);
  viewer.autoRotate = false;
  const dock = $('#dock', root);
  const hud = $('#hud', root);
  const qprompt = $('#qprompt', root);
  let quiz = null;

  // applica lo stato salvato al visualizzatore
  viewer.setLayers(S.layers);
  viewer.setLabels(S.labels);
  viewer.setXray(S.xray);
  viewer.setExplode(S.explode);
  viewer.setSection(S.section, S.sectionPos);
  applyWater();

  viewer.on('pick', (hit) => {
    if (S.mode === 'quiz') return quizAnswer(hit);
    if (!hit) return;
    selectPart(hit.partId, { regions: hit.regions, fly: !!hit.fromLabel ? false : false });
  });
  viewer.on('night', (info) => updateNight(info));

  for (const b of $$('[data-view]', root)) b.addEventListener('click', () => viewer.view(b.dataset.view));
  for (const b of $$('[data-mode]', root)) b.addEventListener('click', () => setMode(b.dataset.mode));

  function applyWater() {
    viewer.setWaterOpacity(S.water === 'nascosta' ? 0 : S.water === 'trasparente' ? 0.28 : 0.7);
  }
  function applyRig(extra = {}) {
    const p = { ...S.rig, ...extra };
    if (S.mode === 'wind') {
      viewer.boat.setParams({ rig: p.rig, jib: p.jib, rake: p.rake, bend: p.bend, reef: p.reef, vang: p.vang, mainHoist: 1, jibHoist: 1 });
      viewer.setWind(S.twa);
    } else {
      viewer.setRig({ ...p, mainHoist: 1, jibHoist: 1, boom: p.jib === 'spinnaker' || p.jib === 'gennaker' ? -55 : -6, jibAngle: p.jib === 'spinnaker' || p.jib === 'gennaker' ? 30 : 11, jibLee: -1, lee: -1, flap: 0, awa: -40 });
    }
  }

  // ——— modalità ———
  function setMode(mode) {
    if (quiz && mode !== 'quiz') stopQuiz();
    S.mode = mode;
    for (const b of $$('[data-mode]', root)) b.setAttribute('aria-selected', String(b.dataset.mode === mode));
    viewer.setMode(mode === 'wind' ? 'wind' : mode === 'night' ? 'night' : mode === 'quiz' ? 'quiz' : 'explore');
    viewer.autoRotate = mode === 'night' && S.autoRotate;
    hud.hidden = true;
    qprompt.hidden = true;
    if (mode === 'wind') {
      viewer.heelTarget = 0;
      applyRig();
      renderWind();
    } else {
      viewer.heelTarget = 0;
      applyRig();
      if (mode === 'explore') renderExplore();
      if (mode === 'night') renderNight();
      if (mode === 'quiz') renderQuiz();
    }
  }

  // ——— ESPLORA ———
  function renderExplore() {
    dock.innerHTML = `
      <div id="partCard"></div>
      <details class="panel" open>
        <summary>Indice delle parti</summary>
        <div class="panel-body">
          <label class="sr-only" for="partSearch">Cerca una parte</label>
          <input type="search" id="partSearch" placeholder="Cerca: balumina, vang, sentina…" value="${esc(S.query)}" autocomplete="off">
          <div id="partIndex"></div>
        </div>
      </details>
      <details class="panel" id="pView">
        <summary>Livelli e vista</summary>
        <div class="panel-body">
          <div class="grid2">
            ${Object.entries(LAYER_NAMES).map(([k, v]) => `<label class="check"><input type="checkbox" id="ly-${k}" data-layer="${k}" ${S.layers[k] ? 'checked' : ''}> ${v}</label>`).join('')}
          </div>
          <div class="field"><span class="lab">Etichette</span>
            <div class="seg" data-group="labels">${[['off', 'Nessuna'], ['main', 'Principali'], ['all', 'Tutte']].map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="${S.labels === k}">${v}</button>`).join('')}</div>
          </div>
          <div class="field"><span class="lab">Sezione dello scafo</span>
            <div class="seg" data-group="section">${[['none', 'Nessuna'], ['long', 'Longitudinale'], ['trans', 'Trasversale']].map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="${S.section === k}">${v}</button>`).join('')}</div>
          </div>
          <div class="field" id="secPosF" ${S.section === 'trans' ? '' : 'hidden'}>
            <label for="secPos">Posizione del taglio <output id="secPosO">${S.sectionPos.toFixed(1)} m da poppa</output></label>
            <input type="range" id="secPos" min="0.6" max="9.6" step="0.1" value="${S.sectionPos}">
          </div>
          <div class="field"><span class="lab">Mare</span>
            <div class="seg" data-group="water">${[['normale', 'Normale'], ['trasparente', 'Trasparente'], ['nascosta', 'Nascosto']].map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="${S.water === k}">${v}</button>`).join('')}</div>
          </div>
          <label class="check"><input type="checkbox" id="xray" ${S.xray ? 'checked' : ''}> Raggi X sullo scafo (vedi gli interni)</label>
          <label class="check"><input type="checkbox" id="focus" ${S.focus ? 'checked' : ''}> Isola la parte selezionata</label>
          <div class="field">
            <label for="explode">Vista esplosa <output id="explodeO">${Math.round(S.explode * 100)}%</output></label>
            <input type="range" id="explode" min="0" max="1" step="0.01" value="${S.explode}">
          </div>
        </div>
      </details>
      <details class="panel" id="pRig">
        <summary>Regola l'armo</summary>
        <div class="panel-body">${rigControls()}</div>
      </details>`;
    renderCard();
    renderIndex();
    const search = $('#partSearch', dock);
    search.addEventListener('input', () => { S.query = search.value; renderIndex(); });
    for (const c of $$('[data-layer]', dock)) c.addEventListener('change', () => { S.layers[c.dataset.layer] = c.checked; viewer.setLayers(S.layers); });
    bindSeg('labels', (v) => { S.labels = v; viewer.setLabels(v); });
    bindSeg('section', (v) => { S.section = v; viewer.setSection(v, S.sectionPos); $('#secPosF', dock).hidden = v !== 'trans'; if (v !== 'none') viewer.view(v === 'long' ? 'dritta' : 'prua'); });
    bindSeg('water', (v) => { S.water = v; applyWater(); });
    $('#secPos', dock).addEventListener('input', (e) => { S.sectionPos = +e.target.value; $('#secPosO', dock).textContent = `${S.sectionPos.toFixed(1)} m da poppa`; viewer.setSection(S.section, S.sectionPos); });
    $('#xray', dock).addEventListener('change', (e) => { S.xray = e.target.checked; viewer.setXray(S.xray); });
    $('#focus', dock).addEventListener('change', (e) => { S.focus = e.target.checked; viewer.setFocus(S.focus); });
    $('#explode', dock).addEventListener('input', (e) => { S.explode = +e.target.value; $('#explodeO', dock).textContent = `${Math.round(S.explode * 100)}%`; viewer.setExplode(S.explode); });
    bindRig();
  }

  function rigControls() {
    const r = S.rig;
    return `
      <div class="field"><span class="lab">Armo</span>
        <div class="seg" data-group="rig">${[['frazionato', 'Frazionato 9/10'], ['testa', 'In testa d\'albero']].map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="${r.rig === k}">${v}</button>`).join('')}</div>
      </div>
      <div class="field"><label for="jibSel">Vela di prua</label>
        <select id="jibSel">${Object.entries(JIB_NAMES).map(([k, v]) => `<option value="${k}" ${r.jib === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
      </div>
      <div class="field"><label for="rake">Rake (inclinazione dell'albero) <output id="rakeO">${rakeLabel(r.rake)}</output></label>
        <input type="range" id="rake" min="-2" max="4" step="0.5" value="${r.rake}"></div>
      <div class="field"><label for="bend">Paterazzo <output id="bendO">${bendLabel(r.bend)}</output></label>
        <input type="range" id="bend" min="0" max="1" step="0.05" value="${r.bend}"></div>
      <div class="field"><label for="vang">Vang <output id="vangO">${vangLabel(r.vang)}</output></label>
        <input type="range" id="vang" min="0" max="1" step="0.05" value="${r.vang}"></div>
      <div class="field"><span class="lab">Terzaroli</span>
        <div class="seg" data-group="reef">${[[0, 'Vela intera'], [1, '1ª mano'], [2, '2ª mano']].map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="${r.reef === k}">${v}</button>`).join('')}</div>
      </div>
      <label class="check"><input type="checkbox" id="markers" ${S.layers.markers ? 'checked' : ''}> Mostra Centro Velico e Centro di Deriva</label>
      <div id="balance"></div>
      <div><button type="button" class="btn small" id="rigReset">Ripristina l'armo</button></div>`;
  }
  function rakeLabel(v) { return v > 0 ? `+${v}° appoppato` : v < 0 ? `${v}° appruato` : '0° dritto'; }
  function bendLabel(v) { return v < 0.25 ? 'lascato' : v > 0.7 ? 'cazzato' : 'medio'; }
  function vangLabel(v) { return v < 0.25 ? 'mollato' : v > 0.75 ? 'cazzato' : 'medio'; }

  function bindRig() {
    bindSeg('rig', (v) => { S.rig.rig = v; applyRig(); updateBalance(); });
    bindSeg('reef', (v) => { S.rig.reef = +v; applyRig(); updateBalance(); });
    const jib = $('#jibSel', dock);
    jib?.addEventListener('change', () => { S.rig.jib = jib.value; applyRig(); updateBalance(); });
    for (const [id, key, lab] of [['rake', 'rake', rakeLabel], ['bend', 'bend', bendLabel], ['vang', 'vang', vangLabel]]) {
      const inp = $('#' + id, dock);
      inp?.addEventListener('input', () => { S.rig[key] = +inp.value; $('#' + id + 'O', dock).textContent = lab(+inp.value); applyRig(); updateBalance(); });
    }
    $('#markers', dock)?.addEventListener('change', (e) => { S.layers.markers = e.target.checked; viewer.setLayers(S.layers); updateBalance(); });
    $('#rigReset', dock)?.addEventListener('click', () => {
      S.rig = { ...RIG_DEFAULT };
      applyRig();
      const p = $('#pRig .panel-body', dock);
      if (p) { p.innerHTML = rigControls(); bindRig(); }
    });
    updateBalance();
  }

  function updateBalance() {
    const box = $('#balance', dock);
    if (!box) return;
    if (!S.layers.markers) { box.innerHTML = ''; return; }
    const b = viewer.boat.balance;
    const cls = b.tendency === 'orziera' ? 'stbd' : b.tendency === 'poggiera' ? 'port' : 'neutral';
    const why = b.tendency === 'orziera'
      ? 'Il CV è a poppavia del CD: la prua tende a salire verso il vento. È l\'assetto standard e sicuro.'
      : b.tendency === 'poggiera'
        ? 'Il CV è a proravia del CD: la prua tende ad allontanarsi dal vento. Si corregge riducendo il fiocco o aumentando la randa.'
        : 'CV e CD quasi allineati: la barca è bilanciata.';
    box.innerHTML = `<div class="note"><span class="tag ${cls}">Barca ${b.tendency}</span> <span class="mono">CV–CD ${(b.cd - b.cv >= 0 ? '+' : '') + (b.cd - b.cv).toFixed(2)} m</span><br>${why} <span class="muted">Posizioni indicative.</span></div>`;
  }

  function bindSeg(group, fn) {
    const seg = $(`[data-group="${group}"]`, dock);
    if (!seg) return;
    for (const b of $$('button', seg)) {
      b.addEventListener('click', () => {
        for (const x of $$('button', seg)) x.setAttribute('aria-pressed', String(x === b));
        fn(b.dataset.v);
      });
    }
  }

  function renderIndex() {
    const box = $('#partIndex', dock);
    if (!box) return;
    const q = norm(S.query.trim());
    const html = CATEGORIES.map((c) => {
      const items = Object.entries(PARTS).filter(([id, p]) => p.cat === c.id && (!q || norm(p.name + ' ' + (p.alias ?? '') + ' ' + p.desc).includes(q)));
      if (!items.length) return '';
      return `<div class="index-cat"><h4>${c.name}</h4>${items.map(([id, p]) => `<button type="button" class="index-item" data-part="${id}" ${S.selected === id ? 'aria-current="true"' : ''}><span>${esc(p.name)}</span>${store.partSeen(id) ? '<i class="seen" title="Già vista"></i>' : ''}</button>`).join('')}</div>`;
    }).join('');
    box.innerHTML = html || '<p class="no-results">Nessuna parte trovata.</p>';
    for (const b of $$('[data-part]', box)) b.addEventListener('click', () => selectPart(b.dataset.part, { fly: true }));
  }

  function ensureVisible(id) {
    const meta = PARTS[id];
    if (!meta) return;
    let rigChanged = false;
    if (JIB_FOR[id] && S.rig.jib !== JIB_FOR[id]) { S.rig.jib = JIB_FOR[id]; rigChanged = true; }
    if (rigChanged) {
      applyRig();
      const sel = $('#jibSel', dock);
      if (sel) sel.value = S.rig.jib;
    }
    if (meta.marker && !S.layers.markers) { S.layers.markers = true; const m = $('#markers', dock); if (m) m.checked = true; }
    const layer = viewer.boat.layerOfPart(id);
    if (layer && layer !== 'overlay' && S.layers[layer] === false) { S.layers[layer] = true; const c = $(`#ly-${layer}`, dock); if (c) c.checked = true; }
    viewer.setLayers(S.layers);
    if (meta.cat === 'interni' && S.section === 'none' && !S.xray) {
      S.section = 'long';
      viewer.setSection('long', S.sectionPos);
      const seg = $('[data-group="section"]', dock);
      if (seg) for (const x of $$('button', seg)) x.setAttribute('aria-pressed', String(x.dataset.v === 'long'));
    }
    if ((meta.cat === 'appendici' || id === 'opera-viva' || id === 'linea-galleggiamento') && S.water === 'normale') {
      S.water = 'trasparente';
      applyWater();
      const seg = $('[data-group="water"]', dock);
      if (seg) for (const x of $$('button', seg)) x.setAttribute('aria-pressed', String(x.dataset.v === 'trasparente'));
    }
    updateBalance();
  }

  function selectPart(id, { regions = [], fly = false } = {}) {
    if (!id || !PARTS[id]) {
      S.selected = null;
      S.regions = [];
      viewer.select([], { focus: S.focus });
    } else {
      S.selected = id;
      S.regions = regions;
      ensureVisible(id);
      viewer.select([id], { fly, focus: S.focus });
      store.seePart(id);
      try { history.replaceState(null, '', '#parte-' + id); } catch { /* ignora */ }
    }
    if (S.mode === 'explore') { renderCard(); renderIndex(); }
  }

  function renderCard() {
    const box = $('#partCard', dock);
    if (!box) return;
    const id = S.selected;
    const p = id && PARTS[id];
    if (!p) {
      const total = Object.keys(PARTS).length;
      box.innerHTML = `<div class="placeholder"><strong>Clicca una parte della barca</strong>
        Oppure sceglila dall'indice qui sotto. Per ogni parte trovi la spiegazione e cosa sapere all'esame. Usa i punti di vista in alto per guardare la barca da prua, da poppa o da sotto la linea di galleggiamento.
        <span class="mono">Parti esplorate: ${store.partsSeen()} / ${total}</span></div>`;
      return;
    }
    const cat = CATEGORIES.find((c) => c.id === p.cat)?.name ?? '';
    const regs = (S.regions || []).filter((r) => PARTS[r]);
    box.innerHTML = `<article class="part-card">
      <span class="eyebrow">${esc(cat)}</span>
      <h2>${esc(p.name)}</h2>
      ${p.alias ? `<div class="alias">detto anche: ${esc(p.alias)}</div>` : ''}
      <p class="desc">${p.desc}</p>
      ${p.exam ? `<div class="exam"><span class="eyebrow">All'esame</span>${p.exam}</div>` : ''}
      ${regs.length ? `<div class="field"><span class="lab">Hai cliccato in questa zona</span><div class="chips">${regs.map((r) => `<button type="button" class="chip" data-go="${r}">${REGION_NAMES[r] ?? partName(r)}</button>`).join('')}</div></div>` : ''}
      ${p.related?.length ? `<div class="field"><span class="lab">Parti collegate</span><div class="chips">${p.related.map((r) => `<button type="button" class="chip" data-go="${r}">${esc(partName(r))}</button>`).join('')}</div></div>` : ''}
      <div class="actions">
        <button type="button" class="btn small" id="flyBtn">Centra la vista</button>
        <button type="button" class="btn small" id="isoBtn" aria-pressed="${S.focus}">${S.focus ? 'Mostra tutto' : 'Isola la parte'}</button>
        ${p.theory ? `<a class="btn small ghost" href="#teoria-${p.theory}">Leggi la teoria →</a>` : ''}
        <button type="button" class="btn small ghost" id="clearBtn">Deseleziona</button>
      </div>
    </article>`;
    for (const b of $$('[data-go]', box)) b.addEventListener('click', () => selectPart(b.dataset.go, { fly: true }));
    $('#flyBtn', box).addEventListener('click', () => viewer.flyToPart(id));
    $('#isoBtn', box).addEventListener('click', () => { S.focus = !S.focus; viewer.setFocus(S.focus); const f = $('#focus', dock); if (f) f.checked = S.focus; renderCard(); });
    $('#clearBtn', box).addEventListener('click', () => { selectPart(null); try { history.replaceState(null, '', '#barca'); } catch { /* ignora */ } });
  }

  // ——— VENTO ———
  function renderWind() {
    dock.innerHTML = `
      <div class="readout" id="wRead"></div>
      <svg class="wind-dial" id="dial" viewBox="-130 -130 260 260" role="slider" tabindex="0" aria-label="Direzione del vento rispetto alla prua" aria-valuemin="-180" aria-valuemax="180"></svg>
      <div class="field">
        <label for="twa">Vento reale rispetto alla prua <output id="twaO"></output></label>
        <input type="range" id="twa" min="-180" max="180" step="1" value="${S.twa}">
      </div>
      <div class="chips" id="quickW">
        ${[[50, 'Bolina'], [90, 'Traverso'], [115, 'Lasco'], [145, 'Gran lasco'], [175, 'Poppa'], [20, 'Prua al vento']].map(([a, n]) => `<button type="button" class="chip" data-twa="${a}">${n}</button>`).join('')}
      </div>
      <div class="chips">
        <button type="button" class="btn small" id="tack">Cambia mure (vira / stramba)</button>
        <button type="button" class="btn small" id="orza">Orza 10°</button>
        <button type="button" class="btn small" id="poggia">Poggia 10°</button>
      </div>
      <div class="exam"><span class="eyebrow">Regola d'oro</span>Se si stringe il vento (<b>si orza</b>) si devono <b>cazzare</b> le scotte; se ci si allontana dal vento (<b>si poggia</b>) si devono <b>lascare</b>.</div>
      <p id="wText"></p>
      <label class="check"><input type="checkbox" id="markersW" ${S.layers.markers ? 'checked' : ''}> Mostra Centro Velico e Centro di Deriva</label>
      <details class="panel"><summary>Vela di prua e armo</summary><div class="panel-body">${rigControls()}</div></details>
      <p class="muted" style="font-size:13px">La freccia blu è il vento reale (12 nodi), quella magenta il vento apparente. Velocità e angoli sono indicativi per uno sloop di 10 m.</p>`;
    drawDial();
    const inp = $('#twa', dock);
    inp.addEventListener('input', () => setTwa(+inp.value));
    for (const b of $$('[data-twa]', dock)) b.addEventListener('click', () => setTwa(Math.sign(S.twa || 1) * +b.dataset.twa));
    $('#tack', dock).addEventListener('click', () => setTwa(-S.twa));
    $('#orza', dock).addEventListener('click', () => setTwa(S.twa - Math.sign(S.twa || 1) * 10));
    $('#poggia', dock).addEventListener('click', () => setTwa(S.twa + Math.sign(S.twa || 1) * 10));
    $('#markersW', dock).addEventListener('change', (e) => { S.layers.markers = e.target.checked; viewer.setLayers(S.layers); });
    bindRig();
    const dial = $('#dial', dock);
    const fromEvent = (e) => {
      const r = dial.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      return Math.round(Math.atan2(x, -y) * 180 / Math.PI);
    };
    let drag = false;
    dial.addEventListener('pointerdown', (e) => { drag = true; dial.setPointerCapture(e.pointerId); setTwa(fromEvent(e)); });
    dial.addEventListener('pointermove', (e) => { if (drag) setTwa(fromEvent(e)); });
    dial.addEventListener('pointerup', () => { drag = false; });
    dial.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setTwa(S.twa - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setTwa(S.twa + 5); e.preventDefault(); }
    });
    setTwa(S.twa);
  }

  function setTwa(a) {
    S.twa = norm180(a);
    const tr = viewer.setWind(S.twa);
    const and = andatura(S.twa);
    const m = mure(S.twa);
    const inp = $('#twa', dock);
    if (inp && +inp.value !== S.twa) inp.value = S.twa;
    const side = S.twa > 0 ? 'da dritta' : S.twa < 0 ? 'da sinistra' : 'da prua';
    $('#twaO', dock).textContent = `${Math.abs(S.twa)}° ${side}`;
    const tag = m ? `<span class="tag ${m === 'dritta' ? 'stbd' : 'port'}">Mure a ${m}</span>` : '<span class="tag neutral">Vento in asse</span>';
    $('#wRead', dock).innerHTML = `
      <span class="eyebrow">Andatura</span>
      <div class="big">${and.name}</div>
      <div>${tag} ${and.sub ? `<span class="sub">${and.sub}</span>` : ''}</div>
      <dl class="kv" style="margin-top:8px">
        <dt>Vento reale</dt><dd>12 kn · ${Math.abs(Math.round(S.twa))}°</dd>
        <dt>Vento apparente</dt><dd>${tr.aws.toFixed(1)} kn · ${Math.abs(Math.round(tr.awa))}°</dd>
        <dt>Velocità barca</dt><dd>${tr.bs.toFixed(1)} kn</dd>
        <dt>Boma fuori asse</dt><dd>${Math.abs(Math.round(tr.boom))}°</dd>
        <dt>Sbandamento</dt><dd>${Math.abs(Math.round(tr.heel))}° ${tr.heel > 0 ? 'a dritta' : tr.heel < 0 ? 'a sinistra' : ''}</dd>
      </dl>`;
    $('#wText', dock).innerHTML = and.text + (tr.farfalla ? ' <b>Qui le vele sono a farfalla.</b>' : '');
    hud.hidden = false;
    hud.innerHTML = `<span class="eyebrow">Andatura</span><h3>${and.name}</h3><div class="row"><span>Mure</span><span>${m ?? '—'}</span></div><div class="row"><span>Vento apparente</span><span>${Math.abs(Math.round(tr.awa))}°</span></div>`;
    drawDial();
    updateBalance();
  }

  function drawDial() {
    const dial = $('#dial', dock);
    if (!dial) return;
    const R = 110;
    const sector = (a0, a1, r0, r1, fill) => {
      const p = (a, r) => [Math.sin(a * Math.PI / 180) * r, -Math.cos(a * Math.PI / 180) * r];
      const [x0, y0] = p(a0, r1), [x1, y1] = p(a1, r1), [x2, y2] = p(a1, r0), [x3, y3] = p(a0, r0);
      const large = a1 - a0 > 180 ? 1 : 0;
      return `<path d="M${x0},${y0} A${r1},${r1} 0 ${large} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${large} 0 ${x3},${y3} Z" fill="${fill}"/>`;
    };
    const cols = { 'angolo-morto': 'color-mix(in srgb, var(--ko) 30%, transparent)', 'bolina-stretta': 'color-mix(in srgb, var(--accent) 22%, transparent)', 'bolina-larga': 'color-mix(in srgb, var(--accent) 14%, transparent)', traverso: 'color-mix(in srgb, var(--stbd) 22%, transparent)', lasco: 'color-mix(in srgb, var(--stbd) 14%, transparent)', 'gran-lasco': 'color-mix(in srgb, var(--focus) 16%, transparent)', poppa: 'color-mix(in srgb, var(--focus) 26%, transparent)' };
    let s = `<circle r="${R}" fill="var(--surface-2)" stroke="var(--rule)"/>`;
    for (const a of ANDATURE) {
      s += sector(a.from, Math.min(180, a.to), 70, R, cols[a.id]);
      s += sector(-Math.min(180, a.to), -a.from, 70, R, cols[a.id]);
    }
    for (let d = 0; d < 360; d += 30) {
      const a = d * Math.PI / 180;
      s += `<line x1="${Math.sin(a) * (R - 6)}" y1="${-Math.cos(a) * (R - 6)}" x2="${Math.sin(a) * R}" y2="${-Math.cos(a) * R}" stroke="var(--muted)" stroke-width="1"/>`;
    }
    s += `<text x="0" y="${-R + 22}" text-anchor="middle" font-size="11" fill="var(--muted)">prua</text>`;
    s += `<text x="${R - 26}" y="4" text-anchor="middle" font-size="11" fill="var(--stbd)">dritta</text>`;
    s += `<text x="${-R + 28}" y="4" text-anchor="middle" font-size="11" fill="var(--port)">sinistra</text>`;
    // barca
    s += `<path d="M0,-46 C14,-30 16,10 12,40 L-12,40 C-16,10 -14,-30 0,-46 Z" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.5"/>`;
    const tr = trim(S.twa);
    const boomA = tr.boom * Math.PI / 180;
    s += `<line x1="0" y1="-8" x2="${Math.sin(boomA) * 40}" y2="${-8 + Math.cos(boomA) * 40}" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>`;
    s += `<circle cx="0" cy="-8" r="3.5" fill="var(--ink)"/>`;
    // freccia del vento
    const a = S.twa * Math.PI / 180;
    const x1 = Math.sin(a) * (R + 2), y1 = -Math.cos(a) * (R + 2);
    const x2 = Math.sin(a) * 58, y2 = -Math.cos(a) * 58;
    s += `<defs><marker id="wh" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#2f6fb8"/></marker></defs>`;
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2f6fb8" stroke-width="5" marker-end="url(#wh)"/>`;
    s += `<circle cx="${x1}" cy="${y1}" r="9" fill="#2f6fb8"/>`;
    dial.innerHTML = s;
    dial.setAttribute('aria-valuenow', String(S.twa));
  }

  // ——— NOTTE ———
  function renderNight() {
    dock.innerHTML = `
      <div class="field"><span class="lab">La barca naviga</span>
        <div class="seg" data-group="prop">${[['vela', 'A vela'], ['motore', 'A motore'], ['fonda', 'Alla fonda']].map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="${S.prop === k}">${v}</button>`).join('')}</div>
      </div>
      <label class="check"><input type="checkbox" id="spin" ${S.autoRotate ? 'checked' : ''}> Gira attorno alla barca</label>
      <div class="readout"><span class="eyebrow">Da qui vedi</span><div id="nSee"></div></div>
      <p id="nWhat"></p>
      <div class="tablewrap"><table class="data">
        <thead><tr><th>Fanale</th><th>Colore</th><th class="num">Settore</th></tr></thead>
        <tbody>
          <tr><td>Testa d'albero</td><td>Bianco</td><td class="num">225°</td></tr>
          <tr><td>Via di dritta</td><td>Verde</td><td class="num">112,5°</td></tr>
          <tr><td>Via di sinistra</td><td>Rosso</td><td class="num">112,5°</td></tr>
          <tr><td>Di poppa</td><td>Bianco</td><td class="num">135°</td></tr>
          <tr><td>Fonda</td><td>Bianco</td><td class="num">360°</td></tr>
        </tbody></table></div>
      <div class="exam"><span class="eyebrow">All'esame</span>Barca a vela: solo i due fanali di via laterali e il fanale di poppa. Barca a motore: in più il fanale di testa d'albero (225°).</div>
      <p class="muted" style="font-size:13px">Ruota la vista o usa i pulsanti in alto (Prua, Poppa, Dritta, Sinistra) e osserva quali luci restano visibili.</p>`;
    bindSeg('prop', (v) => { S.prop = v; viewer.setNight(true, v); });
    $('#spin', dock).addEventListener('change', (e) => { S.autoRotate = e.target.checked; viewer.autoRotate = S.autoRotate; });
    viewer.setNight(true, S.prop);
    viewer.lastNightKey = null;
    if (viewer.camera.position.y > 20) viewer.view('libera');
  }

  function updateNight({ on, bearing }) {
    const see = $('#nSee', dock), what = $('#nWhat', dock);
    if (!see) return;
    const items = [];
    if (on.masthead) items.push(['#fff', 'Bianca di testa d\'albero']);
    if (on.green) items.push(['#22c55e', 'Verde (fianco di dritta)']);
    if (on.red) items.push(['#ef4444', 'Rossa (fianco di sinistra)']);
    if (on.stern) items.push(['#fff', 'Bianca di poppa']);
    if (on.anchor) items.push(['#fff', 'Bianca circolare di fonda']);
    see.innerHTML = `<ul class="clean lights-list">${items.map(([c, t]) => `<li><span class="dot" style="background:${c};box-shadow:0 0 0 1px var(--rule)"></span>${t}</li>`).join('')}</ul>`;
    let txt = '';
    const b = Math.round(bearing);
    if (on.anchor) txt = 'Una sola luce bianca visibile da ogni direzione: la barca è all\'ancora.';
    else if (on.red && on.green) txt = 'Vedi rosso e verde insieme: la barca ti mostra la prua e viene <b>verso di te</b>.';
    else if (on.green) txt = 'Vedi solo il verde: stai guardando il fianco di <b>dritta</b>. La barca si muove da sinistra verso destra rispetto a te.';
    else if (on.red) txt = 'Vedi solo il rosso: stai guardando il fianco di <b>sinistra</b>. La barca si muove da destra verso sinistra rispetto a te.';
    else if (on.stern) txt = 'Vedi solo la luce bianca di poppa: la barca <b>si allontana</b> da te.';
    if (on.masthead) txt += ' La bianca di testa d\'albero indica che naviga <b>a motore</b>.';
    if (what) what.innerHTML = `${txt} <span class="muted mono">(sei a ${Math.abs(b)}° ${b >= 0 ? 'a dritta' : 'a sinistra'} della prua)</span>`;
  }

  // ——— QUIZ: trova la parte ———
  function renderQuiz() {
    const best = store.quizzes().filter((q) => q.kind === 'parti').reduce((m, q) => Math.max(m, q.score), 0);
    dock.innerHTML = `
      <div class="readout"><span class="eyebrow">Quiz</span><div class="big">Trova la parte</div></div>
      <p><b>Una alla volta</b>: ti diciamo il nome di una parte e la clicchi sulla barca, dieci domande.</p>
      <p><b>Etichetta tutta la barca</b>: hai accanto l'elenco di tutte le parti; scegli un nome e clicca la parte giusta. Le etichette restano sulla barca man mano che le trovi.</p>
      <p class="muted" style="font-size:14px">Ruota la vista quando serve: alcune parti sono sotto la linea di galleggiamento o in testa d'albero.</p>
      <div class="chips"><button type="button" class="btn primary" id="qStart">Una alla volta</button><button type="button" class="btn" id="qList">Etichetta tutta la barca</button></div>
      <div id="qState"></div>
      ${best ? `<p class="muted mono">Miglior risultato (una alla volta): ${best}/10</p>` : ''}
      <p><a href="#quiz-nomenclatura">Nomenclatura a tavole, sui disegni →</a></p>`;
    $('#qStart', dock).addEventListener('click', startQuiz);
    $('#qList', dock).addEventListener('click', startList);
    if (S.autoList) { S.autoList = false; startList(); }
  }

  function prepareQuiz() {
    S.rig = { ...RIG_DEFAULT };
    S.layers = { scafo: true, interni: true, appendici: true, coperta: true, armo: true, correnti: true, vele: true, fanali: true, markers: false };
    viewer.setLayers(S.layers);
    viewer.setSection('none');
    S.section = 'none';
    viewer.setXray(false);
    S.xray = false;
    viewer.setExplode(0);
    S.explode = 0;
    S.water = 'trasparente';
    applyWater();
    applyRig();
    viewer.select([], { focus: false });
    viewer.view('libera');
  }

  // ——— Etichetta tutta la barca: elenco dei nomi accanto alla barca ———
  function startList() {
    prepareQuiz();
    const pool = QUIZ_PARTS.filter((id) => viewer.boat.hasPart(id));
    quiz = { mode: 'list', pool, found: new Map(), sel: null, wrong: {} };
    viewer.quizReveal = [];
    qprompt.hidden = false;
    qprompt.className = 'quiz-prompt';
    qprompt.innerHTML = '<span class="eyebrow">Etichetta la barca</span><strong>Scegli un nome dall\'elenco</strong>';
    renderList();
  }

  function renderList(msg = '', cls = '') {
    if (!quiz || quiz.mode !== 'list') return;
    const n = quiz.pool.length, f = quiz.found.size;
    const first = [...quiz.found.values()].filter(Boolean).length;
    const groups = CATEGORIES.map((c) => [c, quiz.pool.filter((id) => PARTS[id].cat === c.id)]).filter(([, ids]) => ids.length);
    dock.innerHTML = `
      <div class="readout"><span class="eyebrow">Etichetta la barca 3D</span><div class="big">${f} / ${n}</div></div>
      <div class="bar"><i style="width:${Math.round((f / n) * 100)}%"></i></div>
      <p class="muted mono" style="font-size:13px">${first} al primo colpo</p>
      <div class="tav-feedback ${cls}" id="qListFb" aria-live="polite">${msg || 'Scegli un nome, poi clicca la parte sulla barca.'}</div>
      ${groups.map(([c, ids]) => `<div class="index-cat"><h4>${c.name}</h4><ul class="tav-names">${ids.map((id) => {
        const done = quiz.found.has(id);
        return `<li><button type="button" class="tav-name ${done ? (quiz.found.get(id) ? 'done' : 'done retry') : ''}" data-q="${id}" aria-pressed="${quiz.sel === id}" ${done ? 'disabled' : ''}>${done ? '✓ ' : ''}${esc(PARTS[id].name)}${quiz.wrong[id] && !done ? ` <span class="mono ko">×${quiz.wrong[id]}</span>` : ''}</button></li>`;
      }).join('')}</ul></div>`).join('')}
      <div class="chips"><button type="button" class="btn small" id="qListRestart">Ricomincia</button><button type="button" class="btn small ghost" id="qListStop">Termina</button></div>`;
    for (const b of $$('[data-q]', dock)) b.addEventListener('click', () => {
      quiz.sel = quiz.sel === b.dataset.q ? null : b.dataset.q;
      qprompt.className = 'quiz-prompt';
      qprompt.innerHTML = quiz.sel ? `<span class="eyebrow">Clicca sulla barca</span><strong>${esc(PARTS[quiz.sel].name)}</strong>` : '<span class="eyebrow">Etichetta la barca</span><strong>Scegli un nome dall\'elenco</strong>';
      renderList(quiz.sel && quiz.wrong[quiz.sel] >= 2 ? `Dov'è <b>${esc(PARTS[quiz.sel].name)}</b>? <button type="button" class="btn small" id="qShow">Mostrami dov'è</button>` : '');
    });
    $('#qShow', dock)?.addEventListener('click', () => {
      if (!quiz.sel) return;
      quiz.wrong[quiz.sel] = Math.max(2, quiz.wrong[quiz.sel] ?? 0);
      viewer.select([quiz.sel], { focus: false, fly: true });
      setTimeout(() => { if (quiz?.mode === 'list') viewer.select([], { focus: false }); }, 2600);
    });
    $('#qListRestart', dock).addEventListener('click', startList);
    $('#qListStop', dock).addEventListener('click', () => { stopQuiz(); renderQuiz(); });
  }

  function listAnswer(hit) {
    if (!hit) return;
    const hitName = PARTS[hit.partId]?.name ?? hit.partId;
    if (!quiz.sel) {
      renderList(`Hai cliccato <b>${esc(hitName)}</b>. Per l'esercizio scegli prima un nome dall'elenco.`);
      return;
    }
    const target = quiz.sel;
    const ok = hit.partId === target || (hit.regions || []).includes(target);
    if (ok) {
      const first = !quiz.wrong[target];
      quiz.found.set(target, first);
      store.answer('parte:' + target, first);
      viewer.quizReveal = [...quiz.found.keys()];
      viewer.select([], { focus: false });
      quiz.sel = null;
      qprompt.className = 'quiz-prompt ok';
      qprompt.innerHTML = `<span class="eyebrow">Esatto</span><strong>${esc(PARTS[target].name)}</strong>`;
      if (quiz.found.size === quiz.pool.length) {
        const nFirst = [...quiz.found.values()].filter(Boolean).length;
        store.logQuiz('parti-lista', nFirst, quiz.pool.length);
        const missed = [...quiz.found.entries()].filter(([, v]) => !v).map(([id]) => PARTS[id].name);
        renderList(`<b>Barca completata: ${nFirst} su ${quiz.pool.length} al primo colpo.</b> ${missed.length ? 'Da ripassare: ' + missed.map(esc).join(', ') + '.' : 'Perfetto.'}`, 'ok');
      } else renderList(`✓ <b>${esc(PARTS[target].name)}</b> — ${PARTS[target].desc}`, 'ok');
    } else {
      quiz.wrong[target] = (quiz.wrong[target] ?? 0) + 1;
      qprompt.className = 'quiz-prompt ko';
      qprompt.innerHTML = `<span class="eyebrow">No: hai cliccato ${esc(hitName)}</span><strong>${esc(PARTS[target].name)}</strong>`;
      renderList(`Quella è <b>${esc(hitName)}</b>, non ${esc(PARTS[target].name)}. Riprova.${quiz.wrong[target] >= 2 ? ' <button type="button" class="btn small" id="qShow">Mostrami dov\'è</button>' : ''}`, 'ko');
    }
  }

  function startQuiz() {
    prepareQuiz();
    const pool = QUIZ_PARTS.filter((id) => viewer.boat.hasPart(id));
    quiz = { list: shuffle(pool).slice(0, 10), i: 0, score: 0, locked: false };
    nextQuestion();
  }
  function stopQuiz() {
    quiz = null;
    viewer.quizReveal = null;
    qprompt.hidden = true;
    viewer.select([], {});
  }
  function nextQuestion() {
    viewer.quizReveal = null;
    viewer.select([], { focus: false });
    if (quiz.i >= quiz.list.length) {
      store.logQuiz('parti', quiz.score, quiz.list.length);
      qprompt.className = 'quiz-prompt';
      qprompt.innerHTML = `<span class="eyebrow">Risultato</span><strong>${quiz.score} / ${quiz.list.length}</strong>`;
      $('#qState', dock).innerHTML = `<p>${quiz.score >= 8 ? 'Ottimo, conosci bene la barca.' : quiz.score >= 5 ? 'Buon lavoro: ripassa le parti sbagliate nella modalità Esplora.' : 'Ripassa con la modalità Esplora e riprova.'}</p><div class="chips"><button type="button" class="btn primary" id="qAgain">Ricomincia</button></div>`;
      $('#qAgain', dock).addEventListener('click', startQuiz);
      quiz = null;
      return;
    }
    const id = quiz.list[quiz.i];
    quiz.locked = false;
    qprompt.hidden = false;
    qprompt.className = 'quiz-prompt';
    qprompt.innerHTML = `<span class="eyebrow">Domanda ${quiz.i + 1} di ${quiz.list.length} · clicca</span><strong>${esc(PARTS[id].name)}</strong>`;
    $('#qState', dock).innerHTML = `<dl class="kv"><dt>Punteggio</dt><dd>${quiz.score} / ${quiz.i}</dd></dl>
      <div class="chips"><button type="button" class="btn small" id="qSkip">Non lo so, mostramela</button><button type="button" class="btn small ghost" id="qStop">Termina</button></div>`;
    $('#qSkip', dock).addEventListener('click', () => quizAnswer({ partId: '__skip__' }));
    $('#qStop', dock).addEventListener('click', () => { stopQuiz(); renderQuiz(); });
  }
  function quizAnswer(hit) {
    if (quiz?.mode === 'list') return listAnswer(hit);
    if (!quiz || quiz.locked || !hit) return;
    const target = quiz.list[quiz.i];
    let got = hit.partId;
    // le zone dello scafo contano come risposte valide
    const ok = got === target || (hit.regions || []).includes(target);
    quiz.locked = true;
    store.answer('parte:' + target, ok);
    if (ok) quiz.score++;
    viewer.select([target], { focus: false, fly: !ok });
    viewer.quizReveal = [target];
    qprompt.className = 'quiz-prompt ' + (ok ? 'ok' : 'ko');
    qprompt.innerHTML = ok
      ? `<span class="eyebrow">Esatto</span><strong>${esc(PARTS[target].name)}</strong>`
      : `<span class="eyebrow">${got === '__skip__' ? 'Eccola' : 'Hai cliccato: ' + esc(PARTS[got]?.name ?? got)}</span><strong>${esc(PARTS[target].name)}</strong>`;
    setTimeout(() => { if (quiz) { quiz.i++; nextQuestion(); } }, ok ? 1100 : 2300);
  }

  // avvio
  setMode(S.mode);
  if (arg && PARTS[arg]) {
    if (S.mode !== 'explore') setMode('explore');
    selectPart(arg, { fly: true });
  } else if (S.selected && S.mode === 'explore') {
    viewer.select([S.selected], { focus: S.focus });
  }

  return {
    update(a) {
      if (a && PARTS[a]) {
        if (S.mode !== 'explore') setMode('explore');
        selectPart(a, { fly: true });
      }
    },
    destroy() {
      if (quiz) stopQuiz();
      viewer.autoRotate = false;
      viewer.setMode('explore');
      viewer.unmount();
    },
  };
}

export { PRESETS };
