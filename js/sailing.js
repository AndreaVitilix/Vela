// Logica velica condivisa: andature, mure, vento apparente e regolazioni indicative.
// Convenzione: TWA (angolo del vento reale) misurato dalla prua, positivo se il vento
// arriva da dritta (mure a dritta), negativo se arriva da sinistra.

export const ANDATURE = [
  { id: 'angolo-morto', name: 'Angolo morto', sub: 'Prua al vento', from: 0, to: 45,
    text: 'La barca non può navigare: le vele sventolano (fileggiano) senza generare portanza e si perde abbrivio. Si attraversa solo durante la virata o per issare e ammainare.' },
  { id: 'bolina-stretta', name: 'Bolina stretta', from: 45, to: 60,
    text: 'Al limite dell\'angolo morto. Regola d\'oro: si orza fino al limite, cazzando le vele finché smettono di fileggiare sul bordo d\'attacco. Stringere troppo fa perdere velocità fino a fermarsi.' },
  { id: 'bolina-larga', name: 'Bolina larga', from: 60, to: 80,
    text: 'Bolina più aperta: si lasca un poco rispetto alla bolina stretta, la barca è più veloce e sbanda un po\' meno.' },
  { id: 'traverso', name: 'Traverso', from: 80, to: 100,
    text: 'Il vento colpisce la barca a 90° rispetto all\'asse longitudinale. È l\'andatura più stabile e veloce per uno sloop.' },
  { id: 'lasco', name: 'Lasco', from: 100, to: 130,
    text: 'Vento dai quarti poppieri. Regola d\'oro: si poggia lascando le scotte fino al punto di rifiuto della vela, poi si cazza quel tanto che basta a gonfiarla.' },
  { id: 'gran-lasco', name: 'Gran lasco', from: 130, to: 160,
    text: 'Se si poggia troppo il fiocco si sgonfia coperto dalla randa: occorre orzare subito per evitare una strambata involontaria. Il vang impedisce al boma di impennarsi.' },
  { id: 'poppa', name: 'Poppa', sub: 'Fil di ruota', from: 160, to: 180.01,
    text: 'Vento a 180°, esattamente da dietro. Le vele si dispongono spesso a farfalla (randa da un lato, fiocco dall\'altro). È l\'andatura con il maggior rischio di strambata accidentale e violenta.' },
];

export const norm180 = (a) => { let x = ((a + 180) % 360 + 360) % 360 - 180; return x === -180 ? 180 : x; };

export function andatura(twa) {
  const a = Math.abs(norm180(twa));
  return ANDATURE.find((x) => a >= x.from && a < x.to) ?? ANDATURE[ANDATURE.length - 1];
}

export function mure(twa) {
  const a = norm180(twa);
  if (Math.abs(a) < 0.5 || Math.abs(a) > 179.5) return null;
  return a > 0 ? 'dritta' : 'sinistra';
}

function interp(table, x) {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    if (x <= table[i][0]) {
      const [x0, y0] = table[i - 1];
      const [x1, y1] = table[i];
      return y0 + (y1 - y0) * ((x - x0) / (x1 - x0));
    }
  }
  return table[table.length - 1][1];
}

// Velocità indicativa (nodi) di uno sloop di 10 m con 12 nodi di vento reale.
export function boatSpeed(twa) {
  return interp([[0, 0], [40, 0], [45, 4.8], [60, 6.0], [90, 7.0], [120, 7.1], [150, 6.2], [180, 5.2]], Math.abs(norm180(twa)));
}

export function apparent(twa, tws = 12, bs = boatSpeed(twa)) {
  const r = (norm180(twa) * Math.PI) / 180;
  const x = tws * Math.cos(r) + bs;
  const z = tws * Math.sin(r);
  return { awa: (Math.atan2(z, x) * 180) / Math.PI, aws: Math.hypot(x, z), bs };
}

// Regolazioni indicative delle vele per un dato vento reale.
export function trim(twa, tws = 12) {
  const t = norm180(twa);
  const at = Math.abs(t);
  const ap = apparent(t, tws);
  const aa = Math.abs(ap.awa);
  const side = t >= 0 ? 1 : -1; // lato da cui arriva il vento
  const lee = -side;
  const inIrons = at < 45;
  const boomMag = inIrons ? 2 : interp([[25, 4], [40, 7], [55, 13], [90, 36], [120, 56], [150, 72], [180, 82]], aa);
  const jibMag = inIrons ? 4 : interp([[25, 7], [40, 9], [55, 12], [90, 24], [120, 36], [150, 46], [180, 50]], aa);
  const heel = inIrons ? 1 : interp([[25, 4], [40, 15], [60, 18], [90, 14], [120, 8], [150, 3], [180, 1]], aa);
  const farfalla = at >= 160;
  return {
    boom: lee * boomMag,
    jib: jibMag,
    jibLee: farfalla ? -lee : lee,
    lee,
    heel: -side * heel, // rotazione attorno all'asse longitudinale (positiva = sbanda a dritta)
    flap: inIrons ? 1 - at / 45 * 0.5 : 0,
    farfalla,
    awa: ap.awa,
    aws: ap.aws,
    bs: ap.bs,
  };
}
