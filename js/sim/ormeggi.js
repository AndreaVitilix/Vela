// Pianificatore delle manovre di ormeggio in funzione del vento.
// Coordinate in metri: banchina lungo y = 0 (nord, in alto), mare verso y positivo (sud).
// x verso est. Prora (h) in gradi bussola: 0 = verso la banchina (nord), 90 = est, 180 = verso il largo.
// Il vento è indicato con la direzione da cui PROVIENE (theta, gradi bussola) e l'intensità in nodi.

const DEG = Math.PI / 180;
export const BOAT = { L: 10.4, B: 3.5 };
const HL = 5.2;
const HB = 1.75;

export const n180 = (a) => { const x = ((a + 180) % 360 + 360) % 360 - 180; return x === -180 ? 180 : x; };
export const n360 = (a) => ((a % 360) + 360) % 360;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dirVec = (h) => ({ x: Math.sin(h * DEG), y: -Math.cos(h * DEG) });
export const angOf = (v) => n360(Math.atan2(v.x, -v.y) / DEG);

// punto locale (lx verso dritta, ly verso poppa) → mondo
export function toWorld(p, lx, ly) {
  const a = p.h * DEG, c = Math.cos(a), s = Math.sin(a);
  return { x: p.x + lx * c - ly * s, y: p.y + lx * s + ly * c };
}

export const CLEATS = {
  bow: [0, -HL], bowP: [-0.75, -4.3], bowS: [0.75, -4.3],
  midP: [-HB, -0.3], midS: [HB, -0.3],
  sternP: [-1.45, 4.85], sternS: [1.45, 4.85],
};

const ROSA = [
  [0, 'Tramontana', 'N'], [45, 'Grecale', 'NE'], [90, 'Levante', 'E'], [135, 'Scirocco', 'SE'],
  [180, 'Mezzogiorno', 'S'], [225, 'Libeccio', 'SO'], [270, 'Ponente', 'O'], [315, 'Maestrale', 'NO'],
];
export function windName(theta) {
  const t = n360(theta);
  const r = ROSA[Math.round(t / 45) % 8];
  return { name: r[1], short: r[2] };
}

export function windOf(theta, kn) {
  const f = dirVec(theta); // punta verso la provenienza
  const k = 0.03 * kn; // m/s di scarroccio a bassa velocità
  return { theta: n360(theta), kn, fx: f.x, fy: f.y, drift: { x: -f.x * k, y: -f.y * k }, ...windName(theta) };
}

// prora necessaria per seguire una traccia con il vento al traverso (angolo di scarroccio)
function crab(track, speed, ahead, w, max = 26) {
  const u = { x: track.x, y: track.y };
  const len = Math.hypot(u.x, u.y) || 1;
  u.x /= len; u.y /= len;
  const vw = { x: u.x * speed - w.drift.x, y: u.y * speed - w.drift.y };
  const want = angOf(ahead ? vw : { x: -vw.x, y: -vw.y });
  const base = angOf(ahead ? u : { x: -u.x, y: -u.y });
  return n360(base + clamp(n180(want - base), -max, max));
}

const fmt = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');

function describeWind(w) {
  if (w.kn < 2) return { label: 'calma di vento', effect: 'nessuna spinta: conta solo l\'effetto evolutivo dell\'elica' };
  const parts = [];
  if (w.fy <= -0.5) parts.push('da terra');
  else if (w.fy >= 0.5) parts.push('dal mare');
  if (Math.abs(w.fx) >= 0.5) parts.push(`lungo la banchina da ${w.fx > 0 ? 'est' : 'ovest'}`);
  if (!parts.length) parts.push(w.fy > 0 ? 'obliquo dal mare' : 'obliquo da terra');
  const eff = [];
  if (w.fy <= -0.35) eff.push('ti allontana dalla banchina');
  if (w.fy >= 0.35) eff.push('ti spinge verso la banchina');
  if (Math.abs(w.fx) >= 0.35) eff.push(`ti fa scarrocciare verso ${w.fx > 0 ? 'ovest' : 'est'}`);
  return { label: parts.join(', '), effect: eff.join(' e ') || 'effetto debole' };
}

function windLine(w) {
  if (w.kn < 2) return 'Calma di vento.';
  const d = describeWind(w);
  return `${w.name} (${w.short}) ${w.kn} nodi, ${d.label}: ${d.effect}.`;
}

// ——— vicini e scena ———
function slotScene(kind) {
  const neighbors = [];
  for (const k of [-4, -3, -2, -1, 1, 2, 3, 4]) neighbors.push({ x: k * 4.6, y: 6.2, h: 180, lines: true });
  return { kind, neighbors, chainY: 33, box: { x0: -25, x1: 25, y0: -5, y1: 36 } };
}
function alongsideScene() {
  return {
    kind: 'fianco',
    neighbors: [{ x: -17.6, y: 2.25, h: 90, alongside: true }, { x: 17.6, y: 2.25, h: 90, alongside: true }],
    chainY: null,
    box: { x0: -30, x1: 30, y0: -5, y1: 27 },
  };
}

// estremi delle cime (mondo) per una posa
export function lineEnds(id, p, plan) {
  const C = CLEATS;
  const w = (c) => toWorld(p, c[0], c[1]);
  const F = plan.final;
  const fw = (c) => toWorld(F, c[0], c[1]); // le bitte sono fisse: calcolate sulla posa finale
  switch (id) {
    // ormeggio di poppa (prua verso il largo)
    case 'poppaP': { const a = w(C.sternP); const b = fw(C.sternP); return { a, b: { x: b.x + Math.sign(b.x - F.x) * 1.4, y: 0 }, kind: 'cima' }; }
    case 'poppaS': { const a = w(C.sternS); const b = fw(C.sternS); return { a, b: { x: b.x + Math.sign(b.x - F.x) * 1.4, y: 0 }, kind: 'cima' }; }
    case 'trappaP': { const a = w(C.bowP); const b = fw(C.bowP); return { a, b: { x: F.x + Math.sign(b.x - F.x) * 1.3, y: plan.scene.chainY }, kind: 'trappa' }; }
    case 'trappaS': { const a = w(C.bowS); const b = fw(C.bowS); return { a, b: { x: F.x + Math.sign(b.x - F.x) * 1.3, y: plan.scene.chainY }, kind: 'trappa' }; }
    // ormeggio di prua (prua verso la banchina)
    case 'pruaP': { const a = w(C.bowP); const b = fw(C.bowP); return { a, b: { x: b.x + Math.sign(b.x - F.x) * 1.3, y: 0 }, kind: 'cima' }; }
    case 'pruaS': { const a = w(C.bowS); const b = fw(C.bowS); return { a, b: { x: b.x + Math.sign(b.x - F.x) * 1.3, y: 0 }, kind: 'cima' }; }
    case 'trappaPoppaP': { const a = w(C.sternP); const b = fw(C.sternP); return { a, b: { x: F.x + Math.sign(b.x - F.x) * 1.3, y: plan.scene.chainY }, kind: 'trappa' }; }
    case 'trappaPoppaS': { const a = w(C.sternS); const b = fw(C.sternS); return { a, b: { x: F.x + Math.sign(b.x - F.x) * 1.3, y: plan.scene.chainY }, kind: 'trappa' }; }
    // all'inglese
    case 'prua': { const s = plan.dockSide; const a = w(C['bow' + s]); const bow = fw(C.bow); return { a, b: { x: bow.x + plan.sx * 3.5, y: 0 }, kind: 'cima' }; }
    case 'poppa': { const s = plan.dockSide; const a = w(C['stern' + s]); const st = fw([0, HL]); return { a, b: { x: st.x - plan.sx * 3.5, y: 0 }, kind: 'cima' }; }
    case 'springPrua': { const s = plan.dockSide; const a = w(C['bow' + s]); return { a, b: { x: F.x - plan.sx * 0.8, y: 0 }, kind: 'cima' }; }
    case 'springPoppa': { const s = plan.dockSide; const a = w(C['stern' + s]); return { a, b: { x: F.x + plan.sx * 0.8, y: 0 }, kind: 'cima' }; }
    default: return null;
  }
}

export const LINE_NAMES = {
  poppaP: 'cima di poppa di sinistra', poppaS: 'cima di poppa di dritta',
  trappaP: 'trappa di sinistra', trappaS: 'trappa di dritta',
  pruaP: 'cima di prua di sinistra', pruaS: 'cima di prua di dritta',
  trappaPoppaP: 'trappa di poppa di sinistra', trappaPoppaS: 'trappa di poppa di dritta',
  prua: 'cima di prua', poppa: 'cima di poppa', springPrua: 'spring di prua', springPoppa: 'spring di poppa',
};

// ——— ORMEGGIO DI POPPA ———
function planPoppa(w) {
  const F = { x: 0, y: 6.2, h: 180 };
  const sec = w.kn < 2 ? 'calma' : w.fy <= -0.5 ? 'terra' : w.fy >= 0.7 ? 'mare' : 'traverso';
  const ws = w.fx >= 0 ? 1 : -1; // +1: la componente lungo banchina arriva da est
  const crossK = Math.abs(w.fx) * w.kn / 15;
  const aim = sec === 'calma' ? 0 : ws * clamp(1.3 * crossK, 0, 1.8);
  // barca ormeggiata con la prua a sud: la dritta è a ovest
  const sideOfWorld = (sx) => (sx > 0 ? 'P' : 'S'); // lato della barca rivolto verso est (+1) o ovest (-1)
  const sop = sideOfWorld(ws), sot = sideOfWorld(-ws);
  const sopName = sop === 'P' ? 'sinistra' : 'dritta', sotName = sot === 'P' ? 'sinistra' : 'dritta';
  const north = { x: 0, y: -1 };
  // In retromarcia la prua scade sottovento da sola (più superficie al vento, meno presa sull'acqua):
  // con vento al traverso o dal mare si entra con la prua tenuta un po' sopravento e si lascia che il vento la allinei.
  const holdUp = (sec === 'traverso' || sec === 'mare') && crossK > 0.12;
  const hold = holdUp ? Math.round(clamp(5 + 14 * crossK, 6, 20)) : 0;
  const hIn = holdUp ? n360(180 - ws * hold) : crab(north, 0.75, false, w, 22);
  const hDeep = holdUp ? n360(180 - ws * Math.min(3, hold * 0.2)) : n360(180 + clamp(n180(hIn - 180) * 0.25, -4, 4));

  const P = {};
  let sx = 1;
  if (sec === 'traverso' || sec === 'calma') {
    sx = sec === 'calma' ? 1 : ws;
    const hW = sec === 'calma' ? 90 : clamp(n360(w.theta), sx > 0 ? 55 : 225, sx > 0 ? 135 : 305);
    P.attesa = { x: sx * 7.5 + aim, y: 19.5, h: hW };
    P.partenza = { x: P.attesa.x - sx * 17, y: 20.5, h: sx > 0 ? 90 : 270 };
  } else if (sec === 'mare') {
    const hW = clamp(n360(w.theta), 140, 220);
    P.attesa = { x: aim, y: 24, h: hW };
    P.partenza = { x: -16, y: 18, h: 90 };
  } else {
    P.attesa = { x: aim, y: 22.5, h: 180 };
    P.partenza = { x: -16, y: 18, h: 90 };
  }
  P.ingresso = holdUp
    ? { x: ws * (4.9 * Math.sin(hold * DEG) + 0.5 + 0.5 * crossK), y: 18.6, h: hIn } // poppa sul lato di sopravento del posto
    : { x: aim * 0.6, y: 18.6, h: hIn };
  P.dentro = { x: holdUp ? ws * 0.3 : aim * 0.1, y: 10.2, h: hDeep };
  if (sec === 'traverso' || sec === 'calma') {
    // a metà rotazione la barca è arretrata lungo il proprio asse rispetto all'ingresso
    const hMid = n360(P.attesa.h + n180(180 - P.attesa.h) / 2);
    const back = dirVec(hMid);
    P.rotazione = { x: P.ingresso.x + back.x * 3.2, y: P.ingresso.y + back.y * 3.2, h: hMid };
  }

  // effetto evolutivo (elica destrorsa: in retromarcia la poppa va a sinistra della barca)
  let evol;
  if (sec === 'traverso' || sec === 'calma') {
    const helpsTurn = sx > 0; // prora a est: la sinistra è verso la banchina
    evol = helpsTurn
      ? 'In retromarcia la poppa va verso sinistra, cioè verso la banchina: ti aiuta a far ruotare la poppa nel posto.'
      : 'In retromarcia la poppa va verso sinistra, cioè verso il largo: ti ostacola nella rotazione, serve più timone e più spazio.';
    if (sec === 'calma') evol += ' Per questo, senza vento, conviene arrivare da ovest con la prua verso est.';
  } else {
    evol = 'Nella retromarcia finale (prua a sud) la poppa tende ad andare verso est.';
  }
  if (sec !== 'calma' && Math.abs(w.fx) > 0.2) {
    evol += ws > 0 ? ' Qui il vento spinge verso ovest: l\'effetto evolutivo ti aiuta a tenere la poppa sopravento.' : ' Qui il vento spinge già verso est: l\'effetto evolutivo si somma allo scarroccio, correggi con il timone.';
  }

  const phases = [];
  phases.push({
    key: 'partenza', title: 'Preparazione', pose: P.partenza, motion: 'stay', eng: 'avanti', fenders: 'both', crew: ['bow', 'stern'],
    text: `Parabordi su <b>entrambi i lati</b>, cime di poppa pronte a dritta e a sinistra, il mezzo marinaio a prua per recuperare la sagola della trappa. ${windLine(w)}`,
  });
  const attesaText = {
    traverso: `Si risale la corsia con la <b>prua al vento</b> e ci si ferma con la poppa appena oltre il posto, dal lato di sopravento: con la prua al vento la barca resta ferma e governabile.`,
    calma: 'Si passa lentamente davanti al posto e ci si ferma con la poppa appena oltre il posto.',
    mare: 'Ci si porta davanti al posto con la <b>prua al vento</b>, verso il largo: la barca è già quasi allineata al posto e il vento la tiene ferma.',
    terra: 'Ci si porta davanti al posto già allineati, con la <b>poppa al vento</b>: in retromarcia la poppa tende a risalire il vento, quindi la barca è stabile. Non aspettare troppo: il vento ti allontana.',
  }[sec];
  phases.push({ key: 'attesa', title: 'Posizione di attesa', pose: P.attesa, motion: 'ahead', eng: 'folle', speed: 1.3, fenders: 'both', crew: ['bow', 'stern'], text: attesaText });
  if (P.rotazione) {
    phases.push({
      key: 'rotazione', title: 'La poppa ruota verso il posto', pose: P.rotazione, motion: 'astern', eng: 'indietro', speed: 0.8, fenders: 'both', crew: ['bow', 'stern'],
      text: `Retromarcia e timone verso il posto: la <b>poppa si porta trasversalmente</b> verso la banchina mentre la prua scade sottovento.${holdUp ? ` Non lasciarla scadere oltre l'asse del posto: fermala quando è ancora girata di circa <b>${hold}° verso il vento</b>.` : ''} ${evol}`,
    });
  }
  const retroText = {
    traverso: holdUp
      ? `Si entra in retromarcia con la <b>prua tenuta circa ${hold}° sopravento</b> rispetto all'asse del posto e la poppa che entra dal lato di sopravento. In retromarcia la prua tende a scadere da sola: si anticipa e si lascia che sia il vento ad allinearla mentre la poppa entra tra le barche. Il timoniere guarda indietro, nella direzione di marcia. Se la prua scade troppo presto, un breve colpo di <b>marcia avanti con il timone verso sopravento</b> la riporta su, poi di nuovo retromarcia.`
      : 'Si entra in retromarcia, dritti e lenti: il vento lungo la banchina è debole. Il timoniere guarda indietro, nella direzione di marcia.',
    calma: 'Si entra in retromarcia, dritti e lenti. Il timoniere guarda indietro, nella direzione di marcia.',
    mare: `Retromarcia lenta${holdUp ? `, con la <b>prua tenuta circa ${hold}° sopravento</b>: scadrà da sola e si allineerà entrando` : ', dritti nel posto'}. Il vento ti spinge verso la banchina, quindi abbrivio minimo e marcia avanti pronta. ${evol}`,
    terra: `Retromarcia decisa: si risale il vento con la poppa e la barca rallenta da sola appena metti in folle.${Math.abs(aim) > 0.3 ? ` Mira ${fmt(Math.abs(aim))} m sopravento.` : ''} ${evol}`,
  }[sec];
  phases.push({ key: 'retro', title: 'Retromarcia nel posto', pose: P.ingresso, motion: 'astern', eng: 'indietro', speed: 0.8, fenders: 'both', crew: ['bow', 'stern'], text: retroText });
  phases.push({ key: 'entrata', title: 'Dentro il posto, in folle', pose: P.dentro, motion: 'astern', lin: true, eng: 'folle', speed: 0.6, fenders: 'both', crew: ['bow', 'stern'], text: holdUp ? 'Tra le barche vicine si mette in <b>folle</b> e si scivola indietro con l\'abbrivio: la prua <b>finisce di scadere</b> e la barca si allinea al posto. Tieni d\'occhio la prua: deve arrivare in asse, non superarlo.' : 'Tra le barche vicine si mette in <b>folle</b> e si scivola indietro con l\'abbrivio, controllando la rotazione della prua.' });
  phases.push({ key: 'stop', title: 'Colpo di marcia avanti', pose: F, motion: 'astern', eng: 'avanti', speed: 0.45, fenders: 'both', crew: ['bow', 'stern'], text: 'Un colpo di <b>marcia avanti</b> ferma la barca a circa 1 m dalla banchina.' });

  let order;
  let cimeText;
  if (sec === 'mare') {
    order = [['poppa' + sop], ['trappa' + sop, 'trappa' + sot], ['poppa' + sot]];
    cimeText = [`Il vento spinge verso la banchina: si dà la <b>cima di poppa di ${sopName}</b> e si passa subito alle trappe.`, 'Le <b>trappe</b> si recuperano a prua e si mettono in forza: tengono la poppa lontana dalla banchina.', `Per ultima la <b>cima di poppa di ${sotName}</b>.`];
  } else if (sec === 'terra') {
    order = [['poppa' + sop, 'poppa' + sot], ['trappa' + sop, 'trappa' + sot]];
    cimeText = ['Il vento allontana la barca: si danno <b>subito le due cime di poppa</b>.', 'Poi si recuperano le <b>trappe</b> a prua e si mettono in forza.'];
  } else {
    order = [['poppa' + sop], ['trappa' + sop], ['trappa' + sot], ['poppa' + sot]];
    cimeText = sec === 'calma'
      ? ['Si dà per prima una <b>cima di poppa</b>.', 'Si recupera la prima <b>trappa</b>…', '…poi la seconda.', 'Infine l\'altra cima di poppa.']
      : [`Si assicura per prima la <b>cima di poppa di sopravento</b> (lato di ${sopName}), così il vento non traversa la barca.`, `Poi la <b>trappa di sopravento</b> (${sopName})…`, `…la <b>trappa di sottovento</b> (${sotName})…`, `…e per ultima la <b>cima di poppa di sottovento</b> (${sotName}).`];
  }
  const acc = [];
  order.forEach((ids, i) => {
    acc.push(...ids);
    phases.push({ key: i === 0 ? 'cime1' : 'cime' + (i + 1), title: i === 0 ? 'Prima cima' : 'Cime e trappe', pose: F, motion: 'stay', eng: 'folle', fenders: 'both', crew: ['bow', 'stern'], lines: [...acc], text: cimeText[i] });
  });
  phases.push({ key: 'fine', title: 'Ormeggio finito', pose: F, motion: 'stay', eng: 'spento', fenders: 'both', crew: [], lines: [...acc], text: 'Si regolano le cime: poppa a circa 1 m dalla banchina, trappe in forza, parabordi all\'altezza giusta. Solo ora si spegne il motore.' });

  const summary = [
    ['Vento', windLine(w)],
    ['Posizione di attesa', sec === 'terra' ? 'davanti al posto, allineati, con la poppa al vento' : sec === 'calma' ? 'parallela alla banchina, poppa appena oltre il posto' : 'prua al vento, poppa appena sopravento al posto'],
    ['Ingresso', holdUp ? `prua circa ${hold}° sopravento rispetto al posto e poppa dal lato di sopravento: il vento fa scadere la prua e la allinea` : Math.abs(aim) > 0.3 ? `mira ${fmt(Math.abs(aim))} m sopravento (verso ${ws > 0 ? 'est' : 'ovest'})` : 'al centro del posto'],
    ['Prima cima', LINE_NAMES[order[0][0]] + (sec === 'traverso' ? ' (sopravento)' : '')],
    ['Effetto evolutivo', evol],
  ];
  // errore tipico: entrare già allineati, la prua scade e la barca si mette di traverso sulla barca sottovento
  const ghost = !holdUp || w.kn < 4 ? null : {
    from: { x: (P.rotazione ?? P.attesa).x, y: (P.rotazione ?? P.attesa).y },
    to: { x: -ws * (1.2 + 1.4 * crossK), y: 14.6, h: n360(180 + ws * clamp(22 + 22 * crossK, 25, 45)) },
    label: 'entrando già allineato la prua scade',
  };
  return { type: 'poppa', w, sec, final: F, phases, summary, ghost, scene: slotScene('poppa'), aim, ws };
}

// ——— ORMEGGIO DI PRUA ———
function planPrua(w) {
  const F = { x: 0, y: 6.4, h: 0 };
  const sec = w.kn < 2 ? 'calma' : w.fy <= -0.5 ? 'terra' : w.fy >= 0.7 ? 'mare' : 'traverso';
  const ws = w.fx >= 0 ? 1 : -1;
  const crossK = Math.abs(w.fx) * w.kn / 15;
  const aim = sec === 'calma' ? 0 : ws * clamp(1.3 * crossK, 0, 1.8);
  // prua a nord: la dritta è a est
  const sop = ws > 0 ? 'S' : 'P', sot = ws > 0 ? 'P' : 'S';
  const sopName = sop === 'S' ? 'dritta' : 'sinistra', sotName = sot === 'S' ? 'dritta' : 'sinistra';
  const north = { x: 0, y: -1 };
  const hIn = crab(north, 0.9, true, w, 22);
  const hDeep = n360(clamp(n180(hIn) * 0.25, -4, 4));
  const P = {};
  let sx = 1;
  if (sec === 'traverso' || sec === 'calma') {
    sx = sec === 'calma' ? 1 : ws;
    const hW = sec === 'calma' ? 90 : clamp(n360(w.theta), sx > 0 ? 55 : 225, sx > 0 ? 135 : 305);
    P.attesa = { x: -sx * 7.5 + aim, y: 24, h: hW };
    P.partenza = { x: P.attesa.x - sx * 13, y: 25, h: sx > 0 ? 90 : 270 };
  } else {
    P.attesa = { x: aim, y: sec === 'mare' ? 27.5 : 26.5, h: 0 };
    P.partenza = { x: -15, y: sec === 'mare' ? 33.5 : 32.5, h: 90 };
  }
  P.ingresso = { x: aim * 0.6, y: 18.8, h: hIn };
  P.dentro = { x: aim * 0.1, y: 10.6, h: hDeep };
  let evol = 'Il colpo di retromarcia per fermarti sposta la poppa verso ovest (a sinistra della barca).';
  if (sec !== 'calma' && Math.abs(w.fx) > 0.2) evol += ws > 0 ? ' Il vento spinge già verso ovest: correggi con il timone.' : ' Il vento spinge verso est: qui l\'effetto evolutivo ti aiuta.';

  const phases = [];
  phases.push({ key: 'partenza', title: 'Preparazione', pose: P.partenza, motion: 'stay', eng: 'avanti', fenders: 'both', crew: ['bow', 'stern'], text: `Parabordi su entrambi i lati, cime di prua pronte, un uomo a prua con l'infaticabile che farà da "occhio" per le distanze. ${windLine(w)}` });
  const attesaText = {
    traverso: 'Si risale la corsia con la <b>prua al vento</b> fino a trovarsi sottovento al posto, a circa una lunghezza: da qui si accosta verso la banchina.',
    calma: 'Si risale la corsia lentamente fino a trovarsi a circa una lunghezza dal posto.',
    terra: 'Ci si allinea davanti al posto con la <b>prua al vento</b>: è la situazione ideale, il vento frena la barca durante l\'ingresso.',
    mare: 'Ci si allinea davanti al posto con il <b>vento in poppa</b>: tieni la posizione con brevi colpi di retromarcia, il vento tenderà a spingerti dentro.',
  }[sec];
  phases.push({ key: 'attesa', title: 'Posizione di attesa', pose: P.attesa, motion: 'ahead', eng: sec === 'mare' ? 'indietro' : 'folle', speed: 1.3, fenders: 'both', crew: ['bow', 'stern'], text: attesaText });
  phases.push({
    key: 'retro', title: sec === 'traverso' || sec === 'calma' ? 'Accostata verso il posto' : 'Ingresso nel posto', pose: P.ingresso, motion: 'ahead', eng: 'avanti', speed: 1.0, fenders: 'both', crew: ['bow', 'stern'],
    text: sec === 'traverso'
      ? `Si accosta verso il posto mirando <b>${fmt(Math.abs(aim))} m sopravento</b>: la prua resta un po' girata verso il vento per compensare lo scarroccio verso ${ws > 0 ? 'ovest' : 'est'}.`
      : sec === 'mare' ? 'Si entra al minimo: il vento in poppa aumenta l\'abbrivio, quindi velocità quasi nulla.' : 'Si entra al minimo, dritti nel posto.',
  });
  phases.push({ key: 'entrata', title: 'Dentro il posto, in folle', pose: P.dentro, motion: 'ahead', lin: true, eng: 'folle', speed: 0.7, fenders: 'both', crew: ['bow', 'stern'], text: 'In folle si scivola avanti con l\'abbrivio; l\'uomo a prua comunica le distanze residue dalla banchina.' });
  phases.push({ key: 'stop', title: 'Colpo di retromarcia', pose: F, motion: 'ahead', eng: 'indietro', speed: 0.45, fenders: 'both', crew: ['bow', 'stern'], text: `Un colpo di <b>retromarcia</b> ferma la prua a circa 1 m dalla banchina. ${evol}` });
  let order, cimeText;
  if (sec === 'mare') {
    order = [['prua' + sop], ['trappaPoppa' + sop, 'trappaPoppa' + sot], ['prua' + sot]];
    cimeText = [`Si dà una <b>cima di prua</b> (lato di ${sopName}) e si passa subito alle trappe.`, 'Le <b>trappe</b> si portano a poppa e si mettono in forza: tengono la prua lontana dalla banchina contro il vento.', 'Infine l\'altra cima di prua.'];
  } else if (sec === 'terra') {
    order = [['prua' + sop, 'prua' + sot], ['trappaPoppa' + sop, 'trappaPoppa' + sot]];
    cimeText = ['Il vento ti spinge fuori dal posto: si danno <b>subito le due cime di prua</b>.', 'Poi si portano a poppa le <b>trappe</b> e si mettono in forza.'];
  } else {
    order = [['prua' + sop], ['trappaPoppa' + sop], ['trappaPoppa' + sot], ['prua' + sot]];
    cimeText = sec === 'calma'
      ? ['Si dà per prima una <b>cima di prua</b>.', 'Si porta a poppa la prima <b>trappa</b>…', '…poi la seconda.', 'Infine l\'altra cima di prua.']
      : [`Per prima la <b>cima di prua di sopravento</b> (lato di ${sopName}).`, `Poi la <b>trappa di sopravento</b>, portata a poppa (${sopName})…`, `…la <b>trappa di sottovento</b> (${sotName})…`, `…e per ultima la <b>cima di prua di sottovento</b> (${sotName}).`];
  }
  const acc = [];
  order.forEach((ids, i) => {
    acc.push(...ids);
    phases.push({ key: i === 0 ? 'cime1' : 'cime' + (i + 1), title: i === 0 ? 'Prima cima' : 'Cime e trappe', pose: F, motion: 'stay', eng: 'folle', fenders: 'both', crew: ['bow', 'stern'], lines: [...acc], text: cimeText[i] });
  });
  phases.push({ key: 'fine', title: 'Ormeggio finito', pose: F, motion: 'stay', eng: 'spento', fenders: 'both', crew: [], lines: [...acc], text: 'Si regolano le cime: prua a circa 1 m dalla banchina, trappe in forza. Solo ora si spegne il motore.' });
  const summary = [
    ['Vento', windLine(w)],
    ['Posizione di attesa', sec === 'terra' ? 'allineati davanti al posto, prua al vento' : sec === 'mare' ? 'allineati davanti al posto, vento in poppa' : 'prua al vento, sottovento al posto'],
    ['Ingresso', Math.abs(aim) > 0.3 ? `mira ${fmt(Math.abs(aim))} m sopravento (verso ${ws > 0 ? 'est' : 'ovest'})` : 'al centro del posto'],
    ['Prima cima', LINE_NAMES[order[0][0]] + (sec === 'traverso' ? ' (sopravento)' : '')],
    ['Effetto evolutivo', evol],
  ];
  const ghost = sec === 'calma' || w.kn < 4 || Math.abs(w.fx) < 0.25 ? null : ghostFrom(P.attesa, P.dentro, 1.0, w, true);
  return { type: 'prua', w, sec, final: F, phases, summary, ghost, scene: slotScene('prua'), aim, ws };
}

// ——— ORMEGGIO ALL'INGLESE ———
function planInglese(w) {
  const sec = w.kn < 2 ? 'calma' : w.fy >= 0.5 ? 'mare' : w.fy <= -0.5 ? 'terra' : 'parallelo';
  const hF = sec === 'calma' || Math.abs(w.fx) < 0.26 ? 90 : w.fx > 0 ? 90 : 270;
  const sx = hF === 90 ? 1 : -1;
  const dockSide = hF === 90 ? 'P' : 'S';
  const sideName = dockSide === 'P' ? 'sinistra' : 'dritta';
  const yF = 2.25;
  const F = { x: 0, y: yF, h: hF };
  const alpha = sec === 'mare' ? 15 : sec === 'terra' ? 40 : 28;
  let S;
  if (sec === 'mare') S = { x: 0, y: yF + 3.2, h: hF };
  else if (sec === 'terra') S = { x: sx * 0.8, y: yF + 1.7, h: n360(hF - sx * 14) };
  else S = { x: 0, y: yF + 0.45, h: hF };
  const hA0 = n360(hF - sx * alpha);
  const E = { x: S.x - sx * 5.2, y: S.y + 5.2 * Math.tan(alpha * DEG) * 0.6 };
  const track = dirVec(hA0);
  const hA = crab(track, 1.2, true, w, 24);
  E.h = hA;
  const P1 = { x: E.x - track.x * 13, y: E.y - track.y * 13, h: hA };
  const P0 = { x: P1.x - sx * 7, y: P1.y + 4, h: hF };
  const evol = dockSide === 'P'
    ? 'Con elica destrorsa il colpo di retromarcia finale porta la poppa a sinistra, cioè verso la banchina: ti aiuta.'
    : 'Con elica destrorsa il colpo di retromarcia finale porta la poppa a sinistra, cioè lontano dalla banchina: anticipa e correggi con il timone.';
  const why = sec === 'calma' || Math.abs(w.fx) < 0.26
    ? 'Con vento assente o perpendicolare alla banchina si preferisce il <b>lato sinistro in banchina</b>: ' + evol.charAt(0).toLowerCase() + evol.slice(1)
    : `Si ormeggia con la <b>prua al vento</b> (verso ${sx > 0 ? 'est' : 'ovest'}): il vento di prua frena la barca e la rende governabile a bassa velocità. Quindi il lato in banchina è la <b>${sideName}</b>.`;

  const phases = [];
  phases.push({ key: 'partenza', title: `Pronti all'ormeggio all'inglese a ${sideName}`, pose: P0, motion: 'stay', eng: 'avanti', fenders: 'dock', crew: ['bow', 'stern'], text: `${why} Parabordi sul lato di ${sideName}, cime di prua e di poppa passate fuori dalle draglie e sotto i pulpiti, un uomo a prua con l'infaticabile. ${windLine(w)}` });
  phases.push({ key: 'attesa', title: 'Accostata verso la banchina', pose: P1, motion: 'ahead', eng: 'avanti', speed: 1.3, fenders: 'dock', crew: ['bow', 'stern'], text: `Si accosta verso il punto d'arresto con un angolo di circa <b>${alpha}°</b> rispetto alla banchina${sec === 'mare' ? ' (angolo stretto: il vento ti porterà verso la banchina)' : sec === 'terra' ? ' (angolo deciso: il vento ti allontana, la prua deve arrivare vicina)' : ''}.` });
  const crabDeg = Math.round(Math.abs(n180(hA - hA0)));
  phases.push({
    key: 'retro', title: `Avvicinamento a ${alpha}°`, pose: E, motion: 'ahead', eng: 'avanti', speed: 1.2, fenders: 'dock', crew: ['bow', 'stern'],
    text: `Marcia avanti al minimo per mantenere il governo.${crabDeg >= 3 ? ` Il vento fa scarrocciare: la prua resta girata di circa <b>${crabDeg}°</b> verso il vento rispetto alla rotta.` : ''}`,
  });
  phases.push({
    key: 'stop', title: 'Allineamento e colpo di retromarcia', pose: S, motion: 'ahead', eng: 'indietro', speed: 0.7, fenders: 'dock', crew: ['bow', 'stern'],
    text: sec === 'mare'
      ? 'A una lunghezza dal punto d\'arresto si allinea lo scafo e con un colpo di retromarcia ci si ferma <b>paralleli, a circa 3 m dalla banchina</b>.'
      : sec === 'terra'
        ? 'Ci si ferma con la <b>prua vicina alla banchina</b> e la poppa ancora un po\' fuori: l\'uomo a prua passa subito lo spring.'
        : `A una lunghezza dal punto d'arresto si gira il timone per allineare lo scafo e si dà un <b>colpo di retromarcia</b>. ${evol}`,
  });
  let order, cimeText;
  if (sec === 'mare') {
    phases.push({ key: 'entrata', title: 'Il vento accosta la barca', pose: F, motion: 'drift', eng: 'folle', speed: 0.35, fenders: 'dock', crew: ['bow', 'stern'], text: 'Motore in folle: si lascia che sia il <b>vento</b> a portare la barca di fianco sulla banchina, appoggiata sui parabordi. Nessuna spinta del motore verso la banchina.' });
    order = [['prua', 'poppa'], ['springPrua', 'springPoppa']];
    cimeText = ['Appena la barca appoggia si danno <b>cima di prua e cima di poppa</b>.', 'Poi gli <b>spring</b>, che impediscono i movimenti avanti e indietro.'];
  } else if (sec === 'terra') {
    phases.push({ key: 'entrata', title: 'Spring di prua e la poppa accosta', pose: F, motion: 'pivot', eng: 'avanti', speed: 0.3, fenders: 'dock', crew: ['bow', 'stern'], lines: ['springPrua'], text: 'Con lo <b>spring di prua</b> dato, marcia avanti al minimo e timone verso il largo: lo spring trattiene la barca e la <b>poppa si accosta</b> alla banchina (effetto perno).' });
    order = [['poppa'], ['prua'], ['springPoppa']];
    cimeText = ['Con la poppa in banchina si dà la <b>cima di poppa</b>.', 'Poi la <b>cima di prua</b>.', 'Infine lo <b>spring di poppa</b>; solo ora si toglie la marcia.'];
  } else {
    phases.push({ key: 'entrata', title: 'Barca ferma e parallela', pose: F, motion: 'drift', eng: 'folle', speed: 0.3, fenders: 'dock', crew: ['bow', 'stern'], text: 'La barca è ferma, parallela, a pochi decimetri dalla banchina.' });
    if (sec === 'parallelo') {
      order = [['prua'], ['poppa'], ['springPrua', 'springPoppa']];
      cimeText = ['Il vento arriva di prua: si dà per prima la <b>cima di prua</b> (l\'estremità di sopravento).', 'Poi la <b>cima di poppa</b>.', 'Infine gli <b>spring</b>.'];
    } else {
      order = [['prua', 'poppa'], ['springPrua', 'springPoppa']];
      cimeText = ['Si danno <b>cima di prua e cima di poppa</b>.', 'Poi gli <b>spring</b>.'];
    }
  }
  const accI = new Set(sec === 'terra' ? ['springPrua'] : []);
  order.forEach((ids, i) => {
    ids.forEach((x) => accI.add(x));
    phases.push({ key: i === 0 ? 'cime1' : 'cime' + (i + 1), title: i === 0 ? (sec === 'terra' ? 'Cima di poppa' : 'Prima cima') : 'Cime e spring', pose: F, motion: 'stay', eng: sec === 'terra' && i < order.length - 1 ? 'avanti' : 'folle', fenders: 'dock', crew: ['bow', 'stern'], lines: [...accI], text: cimeText[i] });
  });
  const all = phases[phases.length - 1].lines;
  phases.push({ key: 'fine', title: 'Ormeggio finito', pose: F, motion: 'stay', eng: 'spento', fenders: 'dock', crew: [], lines: [...all], text: 'Tutte le cime in forza e parabordi all\'altezza giusta: si spegne il motore.' });
  const summary = [
    ['Vento', windLine(w)],
    ['Lato in banchina', `${sideName} (prua verso ${sx > 0 ? 'est' : 'ovest'})`],
    ['Avvicinamento', `circa ${alpha}° rispetto alla banchina${sec === 'mare' ? ', poi ci si lascia scarrocciare' : sec === 'terra' ? ', prua vicina e spring di prua' : ''}`],
    ['Prima cima', sec === 'terra' ? 'spring di prua' : sec === 'parallelo' ? 'cima di prua (sopravento)' : 'prua e poppa insieme'],
    ['Effetto evolutivo', evol],
  ];
  const ghost = sec === 'calma' || w.kn < 4 || Math.abs(n180(hA - hA0)) < 3 ? null : ghostFrom({ ...P1, h: hA0 }, E, 1.2, w, true, hA0);
  return { type: 'inglese', w, sec, final: F, phases, summary, ghost, scene: alongsideScene(), sx, dockSide };
}

// percorso di chi punta dritto al bersaglio senza correggere lo scarroccio
function ghostFrom(a, b, speed, w, ahead, hFixed) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const t = d / speed;
  const end = { x: b.x + w.drift.x * t, y: b.y + w.drift.y * t };
  const tr = { x: b.x - a.x, y: b.y - a.y };
  const h = hFixed ?? (ahead ? angOf(tr) : angOf({ x: -tr.x, y: -tr.y }));
  return { from: { x: a.x, y: a.y }, to: { ...end, h }, label: 'senza correggere lo scarroccio' };
}

export function planOf(type, theta, kn) {
  const w = windOf(theta, kn);
  const p = type === 'poppa' ? planPoppa(w) : type === 'prua' ? planPrua(w) : planInglese(w);
  return p;
}

export const TYPES = {
  inglese: { name: 'All\'inglese', long: 'Ormeggio all\'inglese', sub: 'di fianco alla banchina' },
  poppa: { name: 'Di poppa', long: 'Ormeggio di poppa', sub: 'in retromarcia tra le trappe' },
  prua: { name: 'Di prua', long: 'Ormeggio di prua', sub: 'di punta, prua in banchina' },
};

// ——— interpolazione del moto ———
export function phaseStart(plan, k) {
  return k <= 0 ? plan.phases[0].pose : plan.phases[k - 1].pose;
}

export function interp(a, b, t, motion, lin = false) {
  const dh = n180(b.h - a.h);
  const e = t * t * (3 - 2 * t);
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  if (lin) {
    // traiettoria dritta: la prora si raddrizza subito (dentro il posto si entra dritti)
    // la barca si allinea (prora e posizione laterale) prima di infilarsi tra le altre barche
    const eh = Math.min(1, e * 3);
    return { x: a.x + (b.x - a.x) * eh, y: a.y + (b.y - a.y) * e, h: n360(a.h + dh * eh) };
  }
  if ((motion === 'ahead' || motion === 'astern') && d > 0.4) {
    const sgn = motion === 'astern' ? -1 : 1;
    let ta = dirVec(a.h), tb = dirVec(b.h);
    ta = { x: ta.x * sgn, y: ta.y * sgn };
    tb = { x: tb.x * sgn, y: tb.y * sgn };
    const v = { x: b.x - a.x, y: b.y - a.y };
    if (ta.x * v.x + ta.y * v.y < 0) ta = { x: -ta.x, y: -ta.y };
    if (tb.x * v.x + tb.y * v.y < 0) tb = { x: -tb.x, y: -tb.y };
    const k = d * 0.38;
    const c1 = { x: a.x + ta.x * k, y: a.y + ta.y * k };
    const c2 = { x: b.x - tb.x * k, y: b.y - tb.y * k };
    const u = 1 - e;
    return {
      x: u * u * u * a.x + 3 * u * u * e * c1.x + 3 * u * e * e * c2.x + e * e * e * b.x,
      y: u * u * u * a.y + 3 * u * u * e * c1.y + 3 * u * e * e * c2.y + e * e * e * b.y,
      h: n360(a.h + dh * e),
    };
  }
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, h: n360(a.h + dh * e) };
}

export function poseAt(plan, k, t) {
  const ph = plan.phases[k];
  return interp(phaseStart(plan, k), ph.pose, t, ph.motion, ph.lin);
}

export function phaseDuration(plan, k) {
  const ph = plan.phases[k];
  if (ph.motion === 'stay') return k === 0 ? 0.8 : 2.4;
  const a = phaseStart(plan, k), b = ph.pose;
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const rot = Math.abs(n180(b.h - a.h));
  return Math.max(1.6, d / (ph.speed || 1) * 0.55, rot / 22);
}

// rettangolo dello scafo (per i controlli di collisione)
export function hullCorners(p, mx = 1.6, my = 5.0) {
  return [[-mx, -my], [mx, -my], [mx, my], [-mx, my]].map(([x, y]) => toWorld(p, x, y));
}
