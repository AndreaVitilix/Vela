// Tavole di nomenclatura: disegni della barca con i punti da riconoscere.
// Ogni voce: id, name, x, y (coordinate nel viewBox), side (dove scrivere il nome: r l t b),
// part (id della parte 3D, per descrizione e collegamento) oppure desc.

const f = (v) => (Math.round(v * 10) / 10).toString();
const INK = 'var(--ink)';
const HULL = 'var(--surface)';
const AF = '#a33a3a';
const WIRE = 'var(--muted)';
const SAIL = 'color-mix(in srgb, var(--chart-blue) 55%, var(--surface))';
const WATER = 'var(--chart-blue)';

function quad(p0, c, p2, t) {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]];
}
function quadAtY(p0, c, p2, y) {
  let a = 0, b = 1;
  const up = p2[1] > p0[1];
  for (let i = 0; i < 30; i++) {
    const m = (a + b) / 2;
    const yy = quad(p0, c, p2, m)[1];
    if ((yy < y) === up) a = m; else b = m;
  }
  return quad(p0, c, p2, (a + b) / 2);
}
function shifted(plate, dx, width) {
  const [, , w, h] = plate.viewBox.split(' ').map(Number);
  return {
    viewBox: `0 0 ${width ?? w + dx} ${h}`,
    svg: `<rect x="0" y="0" width="${width ?? w + dx}" height="${h}" fill="var(--surface)"/><g transform="translate(${dx},0)">${plate.svg}</g>`,
    items: plate.items.map((it) => ({ ...it, x: it.x + dx, ...(it.lx != null ? { lx: it.lx + dx } : {}) })),
  };
}
const caption = (x, y, t) => `<text x="${x}" y="${y}" font-size="13" font-weight="600" fill="var(--muted)" letter-spacing="1">${t}</text>`;

// ——— TAVOLA 1: scafo e zone ———
function tavolaScafo() {
  const hull = 'M70,112 Q320,122 560,96 L548,150 Q530,172 495,178 Q330,196 170,180 Q110,170 80,154 Z';
  const top = 'M80,382 C200,366 300,366 362,372 C470,382 532,410 562,440 C532,470 470,498 362,508 C300,514 200,514 80,498 Z';
  const svg = `
    <rect x="-60" y="150" width="760" height="150" fill="${WATER}" opacity=".55"/>
    ${caption(-44, 26, 'VISTA DI FIANCO (LATO DI DRITTA)')}
    <defs><clipPath id="tvSottoAcqua"><rect x="0" y="150" width="640" height="200"/></clipPath></defs>
    <path d="${hull}" fill="${HULL}" stroke="${INK}" stroke-width="1.8"/>
    <path d="${hull}" fill="${AF}" clip-path="url(#tvSottoAcqua)"/>
    <path d="${hull}" fill="none" stroke="${INK}" stroke-width="1.8"/>
    <path d="M250,113 L262,95 L405,91 L420,107 Z" fill="${HULL}" stroke="${INK}" stroke-width="1.5"/>
    <rect x="290" y="99" width="22" height="5" rx="2" fill="${INK}" opacity=".7"/><rect x="330" y="98" width="40" height="5" rx="2" fill="${INK}" opacity=".7"/>
    <line x1="250" y1="117" x2="250" y2="187" stroke="${INK}" stroke-dasharray="4 4" opacity=".7"/>
    <line x1="430" y1="108" x2="430" y2="172" stroke="${INK}" stroke-dasharray="4 4" opacity=".7"/>
    <line x1="252" y1="162" x2="428" y2="162" stroke="${INK}" stroke-dasharray="6 3" opacity=".7"/>
    <path d="M290,164 L380,164 L374,186 Q335,192 296,188 Z" fill="#2f6fb8" opacity=".35"/>
    <line x1="80" y1="150" x2="548" y2="150" stroke="#2f6fb8" stroke-width="3"/>
    <path d="M300,190 L362,187 L352,262 L318,264 Z" fill="#30353b" stroke="${INK}"/>
    <ellipse cx="334" cy="268" rx="44" ry="10" fill="#22262b"/>
    <path d="M126,176 L150,178 L146,246 L130,244 Z" fill="#30353b" stroke="${INK}"/>
    <line x1="138" y1="140" x2="138" y2="178" stroke="${INK}" stroke-width="2"/>
    <path d="M228,186 L240,187 L238,201 L230,201 Z" fill="#30353b"/>
    <ellipse cx="225" cy="199" rx="3" ry="8" fill="#c9a227"/>
    ${caption(-44, 316, 'VISTA DALL\'ALTO (PRUA A DESTRA)')}
    <path d="${top}" fill="${HULL}" stroke="${INK}" stroke-width="1.8"/>
    <line x1="80" y1="440" x2="562" y2="440" stroke="${INK}" stroke-dasharray="3 5" opacity=".5"/>
    <line x1="290" y1="350" x2="290" y2="532" stroke="var(--accent)" stroke-dasharray="6 4" stroke-width="1.5"/>
    <path d="M290,532 l-6,-10 h12 Z M290,350 l-6,10 h12 Z" fill="var(--accent)"/>
    <rect x="250" y="410" width="160" height="60" rx="14" fill="none" stroke="${INK}" opacity=".6"/>
    <rect x="100" y="412" width="110" height="56" rx="6" fill="none" stroke="${INK}" opacity=".6"/>
    <circle cx="330" cy="440" r="5" fill="${INK}"/>
    <text x="596" y="444" font-size="12" fill="var(--muted)" text-anchor="middle">PRUA →</text>`;
  const items = [
    { id: 'prua', name: 'Prua', x: 560, y: 98, side: 'r', part: 'prua' },
    { id: 'dritto', name: 'Dritto di prua', x: 551, y: 128, side: 'r', desc: 'Il profilo verticale (o inclinato) della prua che taglia l\'acqua, dalla coperta alla chiglia.' },
    { id: 'poppa', name: 'Poppa', x: 73, y: 132, side: 'l', part: 'poppa' },
    { id: 'morta', name: 'Opera morta', x: 190, y: 127, lx: 150, ly: 80, a: 'middle', part: 'opera-morta' },
    { id: 'viva', name: 'Opera viva (carena)', x: 190, y: 170, lx: 110, ly: 206, a: 'end', part: 'opera-viva' },
    { id: 'gall', name: 'Linea di galleggiamento', x: 500, y: 150, lx: 540, ly: 192, a: 'start', part: 'linea-galleggiamento' },
    { id: 'coperta', name: 'Coperta', x: 482, y: 101, side: 't', part: 'coperta' },
    { id: 'tuga', name: 'Tuga', x: 340, y: 93, side: 't', part: 'tuga' },
    { id: 'deriva', name: 'Pinna di deriva', x: 334, y: 226, lx: 440, ly: 252, a: 'start', part: 'deriva' },
    { id: 'bulbo', name: 'Bulbo', x: 378, y: 269, side: 'r', part: 'bulbo' },
    { id: 'timone', name: 'Pala del timone', x: 138, y: 214, lx: 118, ly: 252, a: 'end', part: 'timone-pala' },
    { id: 'elica', name: 'Elica', x: 225, y: 199, side: 'b', part: 'elica' },
    { id: 'paratie', name: 'Paratia stagna', x: 430, y: 124, side: 'l', part: 'paratie' },
    { id: 'sentina', name: 'Sentina', x: 335, y: 177, lx: 440, ly: 229, a: 'start', part: 'sentina' },
    { id: 'pagliolo', name: 'Paglioli', x: 405, y: 162, lx: 440, ly: 206, a: 'start', part: 'pagliolo' },
    { id: 'mascDx', name: 'Mascone di dritta', x: 455, y: 488, side: 'b', part: 'masconi' },
    { id: 'mascSx', name: 'Mascone di sinistra', x: 455, y: 392, side: 't', part: 'masconi' },
    { id: 'giarDx', name: 'Giardinetto di dritta', x: 140, y: 500, lx: 120, ly: 540, a: 'middle', part: 'giardinetti' },
    { id: 'giarSx', name: 'Giardinetto di sinistra', x: 140, y: 380, lx: 120, ly: 350, a: 'middle', part: 'giardinetti' },
    { id: 'trav', name: 'Traverso', x: 290, y: 545, side: 'r', part: 'traverso' },
    { id: 'dritta', name: 'Lato di dritta', x: 225, y: 511, lx: 225, ly: 566, a: 'middle', part: 'dritta' },
    { id: 'sinistra', name: 'Lato di sinistra', x: 225, y: 369, lx: 300, ly: 343, a: 'middle', part: 'sinistra' },
  ];
  return shifted({ viewBox: '0 0 640 600', svg, items }, 60, 760);
}

// ——— TAVOLA 2: albero e manovre fisse ———
function tavolaArmo() {
  const svg = `
    <rect x="0" y="0" width="760" height="720" fill="var(--surface)"/>
    <rect x="0" y="640" width="760" height="80" fill="${WATER}" opacity=".55"/>
    ${caption(16, 26, 'VISTA DI FIANCO')}
    ${caption(520, 26, 'VISTA DA PRUA')}
    <path d="M40,604 Q250,614 450,596 L440,640 Q420,660 380,664 Q250,676 110,664 Q70,656 48,640 Z" fill="${HULL}" stroke="${INK}" stroke-width="1.8"/>
    <path d="M240,670 L282,668 L276,704 L250,704 Z" fill="#30353b"/>
    <path d="M198,606 L210,590 L320,588 L332,602 Z" fill="${HULL}" stroke="${INK}" stroke-width="1.4"/>
    <line x1="44" y1="604" x2="260" y2="72" stroke="${WIRE}" stroke-width="2"/>
    <line x1="446" y1="598" x2="264" y2="120" stroke="${WIRE}" stroke-width="2"/>
    <path d="M250,604 L247,420 L251,260 L262,124" fill="none" stroke="${WIRE}" stroke-width="1.3" opacity=".7"/>
    <line x1="255" y1="604" x2="262" y2="424" stroke="${WIRE}" stroke-width="1.3" opacity=".7"/>
    <line x1="262" y1="420" x2="247" y2="418" stroke="${INK}" stroke-width="3"/>
    <line x1="262" y1="260" x2="251" y2="258" stroke="${INK}" stroke-width="3"/>
    <line x1="262" y1="590" x2="262" y2="70" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <rect x="256" y="64" width="12" height="12" fill="${INK}"/>
    <line x1="258" y1="66" x2="258" y2="28" stroke="${INK}" stroke-width="1.5"/>
    <line x1="266" y1="64" x2="286" y2="58" stroke="${INK}" stroke-width="1.5"/><path d="M286,58 l-8,-4 l1,8 Z" fill="${INK}"/>
    <path d="M272,322 l7,8 l-7,8 l-7,-8 Z" fill="#c7cfd6" stroke="${INK}"/>
    <rect x="266" y="285" width="8" height="8" fill="#fff" stroke="${INK}"/>
    <line x1="258" y1="522" x2="86" y2="526" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <rect x="254" y="516" width="12" height="12" fill="${INK}"/>
    <circle cx="86" cy="526" r="4" fill="${INK}"/>
    <rect x="246" y="600" width="8" height="10" fill="${INK}"/>
    <path d="M535,598 L705,598 L700,640 Q690,662 640,668 L600,668 Q550,662 540,640 Z" fill="${HULL}" stroke="${INK}" stroke-width="1.8"/>
    <path d="M612,668 L628,668 L626,708 L614,708 Z" fill="#30353b"/>
    <path d="M540,598 L560,420 L578,260 L617,124 M700,598 L680,420 L662,260 L623,124" fill="none" stroke="${WIRE}" stroke-width="2"/>
    <path d="M548,598 L617,426 M692,598 L623,426" fill="none" stroke="${WIRE}" stroke-width="2"/>
    <line x1="560" y1="420" x2="680" y2="420" stroke="${INK}" stroke-width="3.5"/>
    <line x1="578" y1="260" x2="662" y2="260" stroke="${INK}" stroke-width="3.5"/>
    <line x1="620" y1="592" x2="620" y2="70" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <rect x="536" y="592" width="8" height="12" fill="${INK}"/><rect x="696" y="592" width="8" height="12" fill="${INK}"/>
    <rect x="544" y="592" width="7" height="10" fill="${INK}"/><rect x="689" y="592" width="7" height="10" fill="${INK}"/>`;
  const items = [
    { id: 'testa', name: 'Testa d\'albero', x: 268, y: 82, side: 'r', part: 'testa-albero' },
    { id: 'windex', name: 'Windex (segnavento)', x: 288, y: 54, side: 'r', part: 'windex' },
    { id: 'vhf', name: 'Antenna VHF', x: 258, y: 30, side: 'r', part: 'antenna-vhf' },
    { id: 'albero', name: 'Albero', x: 262, y: 470, side: 'r', part: 'albero' },
    { id: 'strallo', name: 'Strallo di prua', x: 368, y: 392, side: 'r', part: 'strallo' },
    { id: 'pater', name: 'Paterazzo', x: 150, y: 340, side: 'l', part: 'paterazzo' },
    { id: 'radar', name: 'Riflettore radar', x: 279, y: 330, side: 'r', part: 'riflettore-radar' },
    { id: 'steaming', name: 'Fanale di testa d\'albero', x: 276, y: 289, side: 'r', part: 'fanale-testa-albero' },
    { id: 'boma', name: 'Boma', x: 170, y: 524, side: 'b', part: 'boma' },
    { id: 'trozza', name: 'Trozza', x: 260, y: 522, side: 'r', part: 'trozza' },
    { id: 'varea', name: 'Varea', x: 86, y: 526, side: 'b', part: 'varea' },
    { id: 'crocette', name: 'Crocette', x: 650, y: 420, side: 'r', part: 'crocette' },
    { id: 'alte', name: 'Sartie alte (V1/D3)', x: 569, y: 340, side: 'l', part: 'sartie-alte' },
    { id: 'basse', name: 'Sartie basse (D1)', x: 583, y: 510, side: 'l', part: 'sartie-basse' },
    { id: 'lande', name: 'Lande', x: 700, y: 598, side: 'r', part: 'lande' },
  ];
  return { viewBox: '0 0 760 720', svg, items };
}

// ——— TAVOLA 3: manovre correnti ———
function tavolaCorrenti() {
  const head = [328, 86], leechC = [222, 300], clew = [132, 536];
  const main = `M${head} Q${leechC} ${clew} L324,532 Z`;
  const reef = quadAtY(head, leechC, clew, 470);
  const am = quadAtY([326, 76], [178, 250], [122, 544], 300);
  const svg = `
    <rect x="0" y="0" width="640" height="720" fill="var(--surface)"/>
    <rect x="-60" y="650" width="700" height="70" fill="${WATER}" opacity=".55"/>
    ${caption(-44, 26, 'VISTA DI FIANCO')}
    <path d="M60,614 Q300,624 530,604 L518,650 Q495,672 450,676 Q300,688 140,676 Q90,666 66,650 Z" fill="${HULL}" stroke="${INK}" stroke-width="1.8"/>
    <path d="M240,614 L252,598 L380,596 L394,610 Z" fill="${HULL}" stroke="${INK}" stroke-width="1.4"/>
    <path d="M110,612 L110,600 L215,600 L215,612" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".6"/>
    <line x1="64" y1="612" x2="326" y2="74" stroke="${WIRE}" stroke-width="1.6"/>
    <line x1="524" y1="606" x2="334" y2="128" stroke="${WIRE}" stroke-width="1.6"/>
    <path d="${main}" fill="${SAIL}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M520,604 L346,146 Q362,380 380,578 Z" fill="${SAIL}" stroke="${INK}" stroke-width="1.6"/>
    <line x1="330" y1="600" x2="330" y2="72" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <line x1="326" y1="540" x2="122" y2="546" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M326,84 L330,72 L322,74 L322,596 L270,602" fill="none" stroke="#2a63b8" stroke-width="2.2"/>
    <path d="M346,146 L336,128 L337,596 L300,604" fill="none" stroke="#c0392b" stroke-width="2.2"/>
    <path d="M326,76 Q178,250 122,544" fill="none" stroke="#6c5ca8" stroke-width="2" stroke-dasharray="7 4"/>
    <path d="M324,330 L250,450 L210,543 M250,450 L290,541" fill="none" stroke="#9aa3aa" stroke-width="1.5"/>
    <path d="M${f(reef[0])},${f(reef[1])} L130,543" fill="none" stroke="#b5446e" stroke-width="2.2"/>
    <circle cx="${f(reef[0])}" cy="${f(reef[1])}" r="3.5" fill="none" stroke="${INK}"/>
    <line x1="326" y1="598" x2="284" y2="547" stroke="#30373d" stroke-width="5"/>
    <path d="M142,549 L150,600 M146,549 L154,600 M150,549 L158,600" stroke="#2f7d5b" stroke-width="1.6"/>
    <line x1="122" y1="602" x2="182" y2="602" stroke="#55616b" stroke-width="5"/>
    <rect x="144" y="597" width="14" height="9" fill="#2d3439"/>
    <path d="M380,578 L300,608 L204,600" fill="none" stroke="#d08a1e" stroke-width="2.2"/>
    <rect x="296" y="604" width="9" height="6" fill="#2d3439"/>
    <rect x="196" y="590" width="16" height="12" rx="3" fill="#8d959c" stroke="${INK}"/>`;
  const items = [
    { id: 'drRanda', name: 'Drizza della randa', x: 322, y: 210, side: 'l', part: 'drizza-randa' },
    { id: 'drFiocco', name: 'Drizza del fiocco', x: 337, y: 300, side: 'r', part: 'drizza-fiocco' },
    { id: 'scRanda', name: 'Scotta della randa', x: 150, y: 574, side: 'l', part: 'scotta-randa' },
    { id: 'trasto', name: 'Trasto della randa', x: 176, y: 602, side: 'b', part: 'trasto' },
    { id: 'scFiocco', name: 'Scotta del fiocco', x: 344, y: 591, side: 'b', part: 'scotte-fiocco' },
    { id: 'winch', name: 'Winch', x: 204, y: 594, side: 't', part: 'winch' },
    { id: 'amant', name: 'Amantiglio', x: am[0], y: am[1], side: 'l', part: 'amantiglio' },
    { id: 'vang', name: 'Vang', x: 300, y: 565, side: 'r', part: 'vang' },
    { id: 'borosa', name: 'Borosa', x: 140, y: 508, side: 'l', part: 'borose' },
    { id: 'lazy', name: 'Lazy jack (pigri)', x: 271, y: 416, side: 'r', part: 'lazy-jack' },
  ];
  return shifted({ viewBox: '0 0 640 720', svg, items }, 60, 700);
}

// ——— TAVOLA 4: anatomia delle vele ———
function tavolaVele() {
  const head = [298, 54], leechC = [190, 262], clew = [78, 516];
  const luffX = 296;
  const main = `M${head} Q${leechC} ${clew} L${luffX},512 Z`;
  const L = (y) => quadAtY(head, leechC, clew, y);
  let seams = '';
  for (let y = 90; y < 505; y += 28) {
    const p = L(y);
    seams += `<line x1="${f(p[0])}" y1="${y}" x2="${luffX}" y2="${y}" stroke="${INK}" stroke-width=".8" opacity=".3"/>`;
  }
  let battens = '';
  for (const y of [140, 220, 300, 380]) {
    const p = L(y);
    battens += `<line x1="${f(p[0] + 3)}" y1="${y}" x2="${luffX - 6}" y2="${y + 1}" stroke="${INK}" stroke-width="3" opacity=".75"/>`;
  }
  const r1 = L(455), r2 = L(410);
  const reefs = `<line x1="${f(r1[0])}" y1="455" x2="${luffX}" y2="455" stroke="var(--accent)" stroke-dasharray="2 5" stroke-width="2.4"/>
    <line x1="${f(r2[0])}" y1="410" x2="${luffX}" y2="410" stroke="var(--accent)" stroke-dasharray="2 5" stroke-width="2.4" opacity=".6"/>
    <circle cx="${luffX - 3}" cy="455" r="4.5" fill="var(--surface)" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="${f(r1[0] + 4)}" cy="455" r="4.5" fill="var(--surface)" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="${luffX - 3}" cy="410" r="4" fill="var(--surface)" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="${f(r2[0] + 4)}" cy="410" r="4" fill="var(--surface)" stroke="${INK}" stroke-width="1.5"/>`;
  const jhead = [312, 112], jC = [352, 340], jclew = [382, 560];
  const jl = quad(jhead, jC, jclew, 0.5);
  const svg = `
    ${caption(-44, 26, 'RANDA E FIOCCO')}
    <line x1="40" y1="598" x2="620" y2="598" stroke="${INK}" stroke-width="2"/>
    <line x1="602" y1="592" x2="304" y2="98" stroke="${WIRE}" stroke-width="1.6"/>
    <path d="${main}" fill="${SAIL}" stroke="${INK}" stroke-width="1.8"/>
    ${seams}${battens}${reefs}
    <path d="M294,54 L302,54 L302,74 L294,72 Z" fill="${INK}" opacity=".6"/>
    <path d="M594,586 L${jhead} Q${jC} ${jclew} Z" fill="${SAIL}" stroke="${INK}" stroke-width="1.8"/>
    <line x1="300" y1="600" x2="300" y2="40" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <line x1="298" y1="520" x2="70" y2="526" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  const bal = L(232), stec = L(300), fer = L(342);
  const fInf = [312 + ((262 - 112) / (586 - 112)) * (594 - 312), 262];
  const items = [
    { id: 'rPenna', name: 'Randa – angolo di penna', x: 298, y: 56, side: 'l', part: 'angolo-penna' },
    { id: 'rMura', name: 'Randa – angolo di mura', x: 296, y: 511, lx: 311, ly: 500, a: 'start', part: 'angolo-mura' },
    { id: 'rScotta', name: 'Randa – angolo di scotta', x: 80, y: 515, lx: 20, ly: 554, a: 'start', part: 'angolo-scotta' },
    { id: 'rInfer', name: 'Randa – inferitura', x: 298, y: 190, side: 'r', part: 'inferitura' },
    { id: 'rBase', name: 'Randa – base', x: 190, y: 514, lx: 250, ly: 554, a: 'middle', part: 'base' },
    { id: 'rBal', name: 'Randa – balumina', x: bal[0] - 2, y: 232, side: 'l', part: 'balumina' },
    { id: 'stecche', name: 'Stecca', x: (stec[0] + luffX) / 2, y: 300, side: 'l', part: 'stecche' },
    { id: 'ferzi', name: 'Ferzo (cucitura tra i ferzi)', x: (fer[0] + luffX) / 2, y: 342, side: 'l', part: 'ferzi' },
    { id: 'mano', name: 'Mano di terzaroli', x: (r1[0] + luffX) / 2, y: 455, side: 't', part: 'terzaroli' },
    { id: 'brMura', name: 'Brancarella di mura', x: luffX - 3, y: 455, side: 'r', part: 'terzaroli', desc: 'L\'occhiello sull\'inferitura della mano di terzaroli: nella riduzione si aggancia al corno di trozza e diventa il nuovo angolo di mura.' },
    { id: 'brBal', name: 'Brancarella di balumina', x: r1[0] + 4, y: 455, lx: 14, ly: 490, a: 'start', part: 'borose', desc: 'L\'occhiello sulla balumina della mano di terzaroli: ci passa la borosa, che lo porta sul boma e ne fa il nuovo angolo di scotta.' },
    { id: 'fPenna', name: 'Fiocco – angolo di penna', x: jhead[0], y: jhead[1], side: 'r', part: 'angolo-penna' },
    { id: 'fMura', name: 'Fiocco – angolo di mura', x: 592, y: 585, lx: 592, ly: 640, a: 'middle', part: 'angolo-mura' },
    { id: 'fScotta', name: 'Fiocco – angolo di scotta', x: jclew[0], y: jclew[1], side: 'b', part: 'angolo-scotta' },
    { id: 'fInfer', name: 'Fiocco – inferitura', x: fInf[0], y: fInf[1], side: 'r', part: 'inferitura' },
    { id: 'fBase', name: 'Fiocco – base', x: 488, y: 573, lx: 488, ly: 620, a: 'middle', part: 'base' },
    { id: 'fBal', name: 'Fiocco – balumina', x: jl[0], y: jl[1], side: 'r', part: 'balumina' },
  ];
  return shifted({ viewBox: '0 0 640 660', svg, items }, 60, 760);
}

// ——— TAVOLA 5: coperta e fanali (pianta, prua in alto) ———
function tavolaCoperta(colored = false) {
  const deck = 'M320,40 C400,120 470,250 470,400 C470,560 452,660 446,720 L194,720 C188,660 170,560 170,400 C170,250 240,120 320,40 Z';
  const edgeX = (y, side) => {
    // bordo approssimato del ponte (per candelieri e lande)
    const t = Math.min(1, Math.max(0, (y - 40) / 360));
    const w = y < 400 ? 150 * Math.sin(t * Math.PI / 2) ** 0.8 : 150 - (y - 400) * 0.075;
    return 320 + side * w;
  };
  let stanch = '', lifeL = 'M262,150', lifeR = 'M378,150';
  for (const y of [230, 330, 430, 530, 630]) {
    const xl = edgeX(y, -1) + 9, xr = edgeX(y, 1) - 9;
    stanch += `<circle cx="${f(xl)}" cy="${y}" r="4" fill="${INK}"/><circle cx="${f(xr)}" cy="${y}" r="4" fill="${INK}"/>`;
    lifeL += ` L${f(xl)},${y}`;
    lifeR += ` L${f(xr)},${y}`;
  }
  lifeL += ' L198,650';
  lifeR += ' L442,650';
  const cleat = (x, y, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot})"><rect x="-11" y="-2.5" width="22" height="5" rx="2" fill="${INK}"/><rect x="-4" y="-4" width="8" height="8" fill="${INK}"/></g>`;
  const red = colored ? '#e53935' : '#9aa3aa', green = colored ? '#1fa64a' : '#9aa3aa';
  const svg = `
    <rect x="0" y="0" width="640" height="760" fill="${WATER}" opacity=".45"/>
    ${caption(16, 26, 'PIANTA DELLA COPERTA (PRUA IN ALTO)')}
    <path d="${deck}" fill="${HULL}" stroke="${INK}" stroke-width="2"/>
    <rect x="310" y="24" width="20" height="26" rx="3" fill="#8f979e" stroke="${INK}"/>
    <path d="M314,22 l6,-10 l6,10 Z" fill="${INK}"/>
    ${cleat(300, 102)}${cleat(340, 102)}
    <path d="M262,150 C270,100 300,62 320,56 C340,62 370,100 378,150" fill="none" stroke="${INK}" stroke-width="4"/>
    <rect x="263" y="122" width="13" height="10" fill="${red}" stroke="${INK}"/>
    <rect x="364" y="122" width="13" height="10" fill="${green}" stroke="${INK}"/>
    <path d="${lifeL}" fill="none" stroke="${WIRE}" stroke-width="1.6"/><path d="${lifeR}" fill="none" stroke="${WIRE}" stroke-width="1.6"/>
    ${stanch}
    <rect x="${f(edgeX(380, -1) + 4)}" y="372" width="8" height="16" fill="${INK}"/><rect x="${f(edgeX(380, 1) - 12)}" y="372" width="8" height="16" fill="${INK}"/>
    ${cleat(f(edgeX(450, -1) + 14), 450, 90)}${cleat(f(edgeX(450, 1) - 14), 450, 90)}
    <path d="M240,540 L240,300 Q320,236 400,300 L400,540 Z" fill="var(--surface-2)" stroke="${INK}" stroke-width="1.6"/>
    <rect x="296" y="398" width="48" height="44" rx="4" fill="var(--surface)" stroke="${INK}"/>
    <line x1="296" y1="420" x2="344" y2="420" stroke="${INK}" opacity=".4"/>
    <circle cx="320" cy="330" r="11" fill="#b9c0c6" stroke="${INK}" stroke-width="2"/>
    <rect x="294" y="516" width="52" height="24" fill="#33404a"/>
    <circle cx="268" cy="512" r="9" fill="#8d959c" stroke="${INK}"/><circle cx="372" cy="512" r="9" fill="#8d959c" stroke="${INK}"/>
    <line x1="206" y1="420" x2="206" y2="520" stroke="#55616b" stroke-width="5"/><line x1="434" y1="420" x2="434" y2="520" stroke="#55616b" stroke-width="5"/>
    <rect x="200" y="462" width="12" height="10" fill="#2d3439"/><rect x="428" y="462" width="12" height="10" fill="#2d3439"/>
    <rect x="232" y="546" width="176" height="160" rx="6" fill="var(--surface-2)" stroke="${INK}" stroke-width="1.6"/>
    <rect x="238" y="560" width="36" height="96" rx="3" fill="none" stroke="${INK}" opacity=".5"/><rect x="366" y="560" width="36" height="96" rx="3" fill="none" stroke="${INK}" opacity=".5"/>
    <circle cx="214" cy="582" r="12" fill="#8d959c" stroke="${INK}"/><circle cx="426" cy="582" r="12" fill="#8d959c" stroke="${INK}"/>
    <line x1="248" y1="600" x2="392" y2="600" stroke="#55616b" stroke-width="5"/><rect x="330" y="594" width="16" height="12" fill="#2d3439"/>
    <circle cx="320" cy="666" r="30" fill="none" stroke="${INK}" stroke-width="3"/>
    <path d="M320,636 V696 M290,666 H350 M299,645 L341,687 M341,645 L299,687" stroke="${INK}" stroke-width="1.2"/>
    <path d="M198,640 L194,712 L446,712 L442,640" fill="none" stroke="${INK}" stroke-width="4"/>
    <rect x="314" y="708" width="12" height="9" fill="${colored ? '#fff' : '#9aa3aa'}" stroke="${INK}"/>
    ${cleat(208, 700)}${cleat(432, 700)}`;
  const items = [
    { id: 'musone', name: 'Musone e ancora', x: 320, y: 36, side: 'r', part: 'ancora' },
    { id: 'pulpito', name: 'Pulpito di prua', x: 283, y: 92, side: 'l', part: 'pulpito' },
    { id: 'bittePrua', name: 'Bitte d\'ormeggio di prua', x: 342, y: 102, side: 'r', part: 'bitte' },
    { id: 'fanSx', name: 'Fanale di via di sinistra (rosso)', x: 269, y: 127, side: 'l', part: 'fanali-via' },
    { id: 'fanDx', name: 'Fanale di via di dritta (verde)', x: 371, y: 127, side: 'r', part: 'fanali-via' },
    { id: 'draglie', name: 'Draglie', x: 232, y: 192, side: 'l', part: 'draglie' },
    { id: 'candelieri', name: 'Candeliere', x: edgeX(330, -1) + 9, y: 330, side: 'l', part: 'candelieri' },
    { id: 'lande', name: 'Lande', x: edgeX(380, 1) - 8, y: 380, side: 'r', part: 'lande' },
    { id: 'albero', name: 'Piede d\'albero', x: 320, y: 330, side: 'r', part: 'albero' },
    { id: 'tuga', name: 'Tuga', x: 262, y: 470, side: 'r', part: 'tuga' },
    { id: 'osteriggio', name: 'Osteriggio (passauomo)', x: 320, y: 410, side: 'r', desc: 'Il boccaporto apribile sulla tuga o in coperta che dà luce e aria agli interni. In navigazione con mare formato va tenuto chiuso.' },
    { id: 'spring', name: 'Gallocce degli spring', x: edgeX(450, -1) + 14, y: 450, side: 'l', part: 'bitte' },
    { id: 'rotaie', name: 'Rotaia e carrello del genoa', x: 434, y: 467, side: 'r', part: 'rotaie-genoa' },
    { id: 'winchDr', name: 'Winch delle drizze (sulla tuga)', x: 372, y: 512, side: 'r', part: 'winch' },
    { id: 'tambuccio', name: 'Tambuccio', x: 320, y: 528, side: 'b', desc: 'L\'ingresso sottocoperta, con il portello scorrevole, sulla parete poppiera della tuga verso il pozzetto.' },
    { id: 'winchSc', name: 'Winch delle scotte (primari)', x: 214, y: 582, side: 'l', part: 'winch' },
    { id: 'trasto', name: 'Trasto della randa', x: 300, y: 600, side: 't', part: 'trasto' },
    { id: 'pozzetto', name: 'Pozzetto', x: 386, y: 640, side: 'r', part: 'pozzetto' },
    { id: 'ruota', name: 'Ruota del timone', x: 320, y: 666, side: 'l', part: 'ruota-timone' },
    { id: 'pulpitino', name: 'Pulpito di poppa', x: 445, y: 698, side: 'r', part: 'pulpitino' },
    { id: 'bittePoppa', name: 'Bitte d\'ormeggio di poppa', x: 208, y: 700, side: 'l', part: 'bitte' },
    { id: 'fanPoppa', name: 'Fanale di poppa', x: 320, y: 714, side: 'b', part: 'fanale-poppa' },
  ];
  return { viewBox: '0 0 640 760', svg, items };
}

export const TAVOLE = [
  { id: 'scafo', title: 'Scafo e zone', intro: 'Opera viva e morta, prua e poppa, appendici, interni, masconi, giardinetti, traverso, dritta e sinistra.', build: tavolaScafo },
  { id: 'armo', title: 'Albero e manovre fisse', intro: 'Albero, strallo, paterazzo, sartie, crocette, lande, boma, trozza, varea e gli strumenti in testa d\'albero.', build: tavolaArmo },
  { id: 'correnti', title: 'Manovre correnti', intro: 'Drizze, scotte, amantiglio, vang, borosa, lazy jack, trasto e winch.', build: tavolaCorrenti },
  { id: 'vele', title: 'Anatomia delle vele', intro: 'Angoli e lati di randa e fiocco, stecche, ferzi, mani di terzaroli e brancarelle.', build: tavolaVele },
  { id: 'coperta', title: 'Coperta e fanali', intro: 'Pulpiti, draglie, candelieri, bitte, winch, trasto, tuga, pozzetto, timone e fanali.', build: tavolaCoperta },
];
