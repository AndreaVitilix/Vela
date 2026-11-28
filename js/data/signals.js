// Segnali sonori, unità speciali, bandiere, scale e tabelle delle dotazioni.

// "." = breve (circa 1 s), "-" = lungo (4–6 s)
export const SOUNDS = [
  { id: 's-dritta', p: '.', name: 'Sto accostando a dritta', group: 'manovra' },
  { id: 's-sinistra', p: '..', name: 'Sto accostando a sinistra', group: 'manovra' },
  { id: 's-indietro', p: '...', name: 'Sto andando indietro (macchine indietro)', group: 'manovra' },
  { id: 's-sorp-dritta', p: '--.', name: 'Intendo sorpassarti sulla tua dritta (canali stretti)', group: 'manovra' },
  { id: 's-sorp-sinistra', p: '--..', name: 'Intendo sorpassarti sulla tua sinistra (canali stretti)', group: 'manovra' },
  { id: 's-consenso', p: '-.-.', name: 'Consenso al sorpasso (lo emette l\'unità sorpassata)', group: 'manovra' },
  { id: 's-dubbio', p: '.....', name: 'Dubbio o negazione (almeno 5 brevi rapidi)', group: 'manovra' },
  { id: 's-curva', p: '-', name: 'Prima di una curva cieca: segnalo la mia presenza', group: 'manovra' },
  { id: 'n-motore', p: '-', name: 'Barca a motore in navigazione con abbrivio', group: 'nebbia' },
  { id: 'n-ferma', p: '--', name: 'Barca a motore ferma, senza abbrivio (macchine ferme ma governabile)', group: 'nebbia' },
  { id: 'n-vela', p: '-..', name: 'Barca a vela, peschereccio, rimorchiatore o unità che governa con difficoltà', group: 'nebbia' },
];

// colori luci: W bianca, R rossa, G verde, Y gialla. Forme: sfera, rombo, cilindro, clessidra, cono
export const VESSELS = [
  { id: 'v-nongoverna', name: 'Nave che non governa', lights: ['R', 'R'], shapes: ['sfera', 'sfera'], desc: 'Bloccata da un\'avaria totale. Di notte due luci rosse circolari in verticale, di giorno due sfere nere.' },
  { id: 'v-manovrabilita', name: 'Manovrabilità limitata', lights: ['R', 'W', 'R'], shapes: ['sfera', 'rombo', 'sfera'], desc: 'Impegnata in lavori complessi (dragaggi, posa cavi, lavori subacquei). Rosso-bianco-rosso; di giorno sfera-rombo-sfera.' },
  { id: 'v-pescaggio', name: 'Condizionata dal pescaggio', lights: ['R', 'R', 'R'], shapes: ['cilindro'], desc: 'Ha priorità nei canali stretti per via dei fondali. Tre luci rosse circolari; di giorno un cilindro nero.' },
  { id: 'v-strascico', name: 'Peschereccio a strascico', lights: ['G', 'W'], shapes: ['clessidra'], desc: 'Verde sopra bianca. Di giorno una clessidra nera (due coni uniti per il vertice).' },
  { id: 'v-pesca', name: 'Peschereccio (altra pesca)', lights: ['R', 'W'], shapes: ['clessidra'], desc: 'Rossa sopra bianca. Di giorno la stessa clessidra nera.' },
  { id: 'v-pilota', name: 'Pilotina in servizio', lights: ['W', 'R'], shapes: ['flagH'], desc: 'Bianca sopra rossa circolari (più le luci di via se in moto). Di giorno la bandiera "Hotel", bianca e rossa.' },
  { id: 'v-fonda', name: 'Nave alla fonda', lights: ['W'], shapes: ['sfera'], desc: 'Luce bianca circolare a prua (una seconda, più bassa, a poppa oltre i 50 m). Di giorno una sfera nera a prua.' },
  { id: 'v-incagliata', name: 'Nave incagliata', lights: ['W', 'R', 'R'], shapes: ['sfera', 'sfera', 'sfera'], desc: 'Le luci di fonda più due rosse circolari in verticale. Di giorno tre sfere nere in verticale.' },
  { id: 'v-rimorchio-corto', name: 'Rimorchiatore, rimorchio fino a 200 m', lights: ['W', 'W'], shapes: [], desc: 'Due luci bianche in verticale in testa d\'albero (oltre a luci di via, di poppa e gialla da rimorchio). Nessun segnale diurno.' },
  { id: 'v-rimorchio-lungo', name: 'Rimorchiatore, rimorchio oltre 200 m', lights: ['W', 'W', 'W'], shapes: ['rombo'], desc: 'Tre luci bianche in verticale in testa d\'albero. Di giorno un rombo nero.' },
];

export const FLAGS = [
  { id: 'A', name: 'Alfa (A)', desc: 'Divisa verticalmente in bianco e blu, a coda di rondine. "Ho un subacqueo in immersione: tenetevi lontani e navigate a bassa velocità." Distanza minima di sicurezza: <b>100 metri</b>.' },
  { id: 'B', name: 'Bravo (B)', desc: 'Interamente rossa a coda di rondine. "Sto caricando, scaricando o trasportando merci pericolose o infiammabili." Tenersi a distanza da cisterne e unità in banchina.' },
  { id: 'O', name: 'Oscar (O)', desc: 'Divisa in diagonale in due triangoli, rosso e giallo. <b>"Uomo in mare"</b>: si espone durante la manovra di recupero.' },
  { id: 'N', name: 'November (N)', desc: 'Scacchi bianchi e blu. Esposta sopra la C forma il segnale <b>NC</b>: richiesta di soccorso.' },
  { id: 'C', name: 'Charlie (C)', desc: 'Strisce orizzontali blu, bianco, rosso, bianco, blu. Sotto la N forma il segnale di pericolo <b>NC</b>.' },
  { id: 'H', name: 'Hotel (H)', desc: 'Divisa verticalmente in bianco e rosso. "Ho il pilota a bordo": la espone la pilotina in servizio di giorno.' },
  { id: 'IT', name: 'Bandiera nazionale', desc: 'Lo Stato di iscrizione dell\'unità. Va esposta a poppa sull\'apposita asta dal sorgere al tramonto e, tassativamente, in entrata e uscita dalle acque portuali.' },
];

export const BEAUFORT = [
  { f: 0, name: 'Calma', kn: '< 1', note: 'Specchio d\'acqua liscio come l\'olio.', hl: true },
  { f: 1, name: 'Bava di vento', kn: '1–3', note: 'Increspature senza creste.' },
  { f: 2, name: 'Brezza leggera', kn: '4–6', note: 'Onde piccole, creste che non si rompono.' },
  { f: 3, name: 'Brezza tesa', kn: '7–10', note: 'Le barche a vela iniziano a sbandare e navigano a pieno regime. Prime piccole creste che non frangono.', hl: true },
  { f: 4, name: 'Vento moderato', kn: '11–16', note: 'Limite in cui una barca da crociera naviga al massimo con le vele intere. Numerose "pecorelle" (creste bianche).', hl: true },
  { f: 5, name: 'Vento teso', kn: '17–21', note: '<b>Limite di riduzione</b>: prima mano di terzaroli alla randa e fiocco ridotto per mantenere il controllo.', hl: true },
  { f: 6, name: 'Vento fresco', kn: '22–27', note: 'Onde grandi, creste bianche ovunque, spruzzi.' },
  { f: 7, name: 'Vento forte', kn: '28–33', note: 'Il mare si gonfia e la schiuma si dispone in strisce nella direzione del vento. <b>Scatta l\'emissione degli avvisi di burrasca</b> sul VHF.', hl: true },
  { f: 8, name: 'Burrasca', kn: '34–40', note: 'Le creste si rompono in spruzzi vorticosi. Tassativo mettersi alla cappa o navigare con la tormentina.', hl: true },
  { f: 9, name: 'Burrasca forte', kn: '41–47', note: 'Onde alte, la schiuma riduce la visibilità.' },
  { f: 10, name: 'Tempesta', kn: '48–55', note: 'Onde molto alte con lunghe creste frangenti.' },
  { f: 11, name: 'Tempesta violenta', kn: '56–63', note: 'Onde eccezionalmente alte.' },
  { f: 12, name: 'Uragano', kn: '≥ 64', note: 'Aria piena di schiuma e spruzzi, visibilità quasi nulla.' },
];

export const DOUGLAS = [
  { s: 0, name: 'Calmo', h: '0', note: 'Mare liscio.', hl: true },
  { s: 1, name: 'Quasi calmo', h: '0–0,10', note: 'Increspature.' },
  { s: 2, name: 'Poco mosso', h: '0,10–0,50', note: 'Onde piccole e corte.', hl: true },
  { s: 3, name: 'Mosso', h: '0,50–1,25', note: 'Le onde iniziano ad allungarsi. Limite per ormeggi confortevoli in rade aperte.', hl: true },
  { s: 4, name: 'Molto mosso', h: '1,25–2,50', note: 'Onde lunghe e ben formate. In costiera con barche medio-piccole serve attenzione e meno velocità per evitare colpi strutturali.', hl: true },
  { s: 5, name: 'Agitato', h: '2,50–4,00', note: 'Onde alte che coprono l\'orizzonte nei cavi. Limite di sicurezza per il diporto standard.', hl: true },
  { s: 6, name: 'Molto agitato', h: '4–6', note: '' },
  { s: 7, name: 'Grosso', h: '6–9', note: '' },
  { s: 8, name: 'Molto grosso', h: '9–14', note: '' },
  { s: 9, name: 'Tempestoso', h: '> 14', note: '' },
];

export const CARTE = [
  { tipo: 'Generali', scala: 'oltre 1:1.000.000', uso: 'Grandi traversate oceaniche.' },
  { tipo: 'Carte di atterraggio', scala: 'da 1:100.000 a 1:1.000.000', uso: 'Navigazione costiera estesa e d\'altura (carta didattica 5D).' },
  { tipo: 'Carte costiere', scala: 'da 1:50.000 a 1:100.000', uso: 'Navigazione vicino alla costa e passaggi critici.' },
  { tipo: 'Piani nautici', scala: 'meno di 1:20.000', uso: 'Ingresso in porti, rade e ancoraggi.' },
];

export const DIST = ['Senza limite', 'Entro 50 mn', 'Entro 12 mn', 'Entro 6 mn', 'Entro 3 mn', 'Entro 1 mn', 'Acque interne'];
// valori: 1 = obbligatorio, numero > 1 o stringa = quantità, 0 = non richiesto
export const DOTAZIONI = [
  { n: 'Zattera di salvataggio (per tutte le persone a bordo)', v: [1, 1, 0, 0, 0, 0, 0] },
  { n: 'Zattera di salvataggio costiera (per tutte le persone a bordo)', v: [0, 0, 1, 0, 0, 0, 0] },
  { n: 'Giubbotti di salvataggio almeno categoria 150 N (per tutti)', v: [1, 1, 1, 0, 0, 0, 0] },
  { n: 'Giubbotti di salvataggio almeno categoria 100 N (per tutti)', v: [0, 0, 0, 1, 1, 1, 1] },
  { n: 'Luce ad attivazione automatica sui giubbotti', v: [1, 1, 1, 0, 0, 0, 0] },
  { n: 'Salvagente anulare con cima', v: [1, 1, 1, 1, 1, 0, 1] },
  { n: 'Boetta luminosa per salvagente', v: [1, 1, 1, 1, 0, 0, 1] },
  { n: 'Boetta fumogena', v: [2, 2, 2, 2, 1, 0, 0] },
  { n: 'Fuochi a mano a luce rossa', v: [3, 2, 2, 2, 2, 0, 0] },
  { n: 'Razzi a paracadute a luce rossa', v: [3, 2, 2, 2, 0, 0, 0] },
  { n: 'Bussola e tabelle di deviazione', v: [1, 1, 1, 0, 0, 0, 0] },
  { n: 'Orologio', v: [1, 1, 1, 0, 0, 0, 0] },
  { n: 'Barometro', v: [1, 1, 0, 0, 0, 0, 0] },
  { n: 'Binocolo', v: [1, 1, 0, 0, 0, 0, 0] },
  { n: 'Scandaglio elettronico o manuale fino a 20 m', v: [1, 1, 0, 0, 0, 0, 0] },
  { n: 'Tabella dei segnali visivi diurni e notturni (Colreg)', v: [1, 1, 1, 0, 0, 0, 0] },
  { n: 'Carte nautiche della zona di navigazione', v: [1, 1, 0, 0, 0, 0, 0] },
  { n: 'Strumenti da carteggio', v: [1, 1, 0, 0, 0, 0, 0] },
  { n: 'Cassetta di pronto soccorso', v: [1, 1, 0, 0, 0, 0, 0] },
  { n: 'Fanali regolamentari (Colreg)', v: [1, 1, 1, 1, 1, 0, 0] },
  { n: 'Pallone nero di fonda (unità oltre 7 m)', v: [1, 1, 1, 1, 1, 1, 0] },
  { n: 'Fischio e campana (unità oltre 12 m)', v: [1, 1, 1, 1, 1, 0, 0] },
  { n: 'Strumento di radioposizionamento (GPS)', v: [1, 1, 0, 0, 0, 0, 0] },
  { n: 'Apparato VHF', v: [1, 1, 1, 0, 0, 0, 0] },
  { n: 'EPIRB 406 MHz e 121,5 MHz', v: [1, 0, 0, 0, 0, 0, 0] },
  { n: 'Riflettore radar', v: [1, 1, 0, 0, 0, 0, 0] },
  { n: 'Pompa o altro attrezzo di esaurimento della sentina', v: [1, 1, 1, 1, 1, 1, 0] },
];
export const DOTAZIONI_VELA = 'Sulle barche a vela sono obbligatorie anche le <b>imbragature di sicurezza</b> con cima di sicurezza (life line ombelicale): <b>due</b> oltre le 12 miglia, <b>una</b> entro le 12 miglia, nessuna entro le 6 miglia.';

export const RACC_DIST = ['Senza limite', 'Entro 50 mn', 'Entro 12 mn', 'Entro 6 mn'];
export const RACCOMANDATE = [
  { n: 'Ancora', v: [2, 1, 1, 1] },
  { n: 'Cima idonea per il traino dell\'unità', v: [1, 1, 1, 1] },
  { n: 'Cime d\'ormeggio', v: [4, 4, 3, 2] },
  { n: 'Parabordi', v: [1, 1, 1, 1] },
  { n: 'Mezzo marinaio', v: [1, 1, 1, 0] },
  { n: 'Secchio', v: [1, 1, 1, 0] },
  { n: 'Torcia stagna', v: [1, 1, 1, 0] },
  { n: 'Coltello galleggiante', v: [1, 1, 1, 0] },
  { n: 'Coni di legno tenero per le prese a mare', v: [1, 1, 0, 0] },
  { n: 'Attrezzi e parti di ricambio', v: [1, 1, 0, 0] },
  { n: 'Tabella di stivaggio dell\'equipaggiamento di sicurezza', v: [1, 1, 1, 0] },
  { n: 'Salvagente anulare aggiuntivo o sistema di recupero "uomo a mare"', v: [1, 1, 1, 0] },
  { n: 'Bussola magnetica aggiuntiva (se a bordo c\'è una bussola elettronica)', v: [1, 0, 0, 0] },
  { n: 'VHF aggiuntivo, anche portatile', v: [1, 0, 0, 0] },
  { n: 'Sistema di allarme o localizzazione dell\'uomo in mare', v: [1, 0, 0, 0] },
  { n: 'Barche a vela: antenna VHF di riserva', v: [1, 0, 0, 0] },
  { n: 'Barche a vela: cesoie', v: [1, 0, 0, 0] },
  { n: 'Barche a vela: ebanzigo per albero', v: [1, 0, 0, 0] },
  { n: 'Barche a vela: set per riparazione vele', v: [1, 0, 0, 0] },
  { n: 'Barche a vela: ancora galleggiante', v: [1, 0, 0, 0] },
];

export const ESTINTORI = [
  { tipo: 'Polvere', man: 'Ugello piccolo e dritto', mano: 'Sì', forma: 'Saldature visibili sul corpo' },
  { tipo: 'CO₂', man: 'Grosso cono nero', mano: 'No', forma: 'Corpo liscio senza saldature, pesante' },
  { tipo: 'Schiuma', man: 'Ugello cicciotto con prese d\'aria', mano: 'Sì', forma: 'Spesso con icone o bande verdi/blu' },
];

export const FIRE_CLASSES = [
  { c: 'A', name: 'Solidi', ex: 'Legno, carta, tessuti', how: 'Estintore a <b>polvere</b>: raffreddamento e soffocamento.' },
  { c: 'B', name: 'Liquidi', ex: 'Idrocarburi, oli, vernici, gasolio', how: '<b>Schiuma</b> o <b>polvere</b> per separare il liquido dall\'ossigeno.' },
  { c: 'C', name: 'Gas', ex: 'Propano, metano, GPL', how: 'Chiudere subito la <b>valvola della bombola</b>, poi estintore a <b>polvere</b>.' },
  { c: 'E', name: 'Elettrico', ex: 'Quadri, alternatori, cablaggi', how: 'Tassativo <b>CO₂</b> o polvere dielettrica: niente folgorazione e circuiti salvi.' },
];

export const PARTENZA = [
  'Cavo della corrente di banchina staccato',
  'Scaletta bagno sollevata e fissata',
  'Giubbotti di salvataggio indossati da tutti',
  'Nessuna cima in acqua (rischio elica)',
  'Portolano consultato per i limiti di velocità',
  'Ordinanze marittime locali verificate (in bacheca o online)',
  'Briefing all\'equipaggio: uso del VHF, dotazioni di sicurezza, assegnazione dei compiti',
];

export const ROSA = [
  { a: 0, name: 'Tramontana', dir: 'Nord', short: 'N', text: '' },
  { a: 45, name: 'Grecale', dir: 'Nord-Est', short: 'NE', text: '' },
  { a: 90, name: 'Levante', dir: 'Est', short: 'E', text: '' },
  { a: 135, name: 'Scirocco', dir: 'Sud-Est', short: 'SE', text: '' },
  { a: 180, name: 'Mezzogiorno', dir: 'Sud', short: 'S', text: '' },
  { a: 225, name: 'Libeccio', dir: 'Sud-Ovest', short: 'SO', text: '' },
  { a: 270, name: 'Ponente', dir: 'Ovest', short: 'O', text: '' },
  { a: 315, name: 'Maestrale', dir: 'Nord-Ovest', short: 'NO', text: '' },
];

export const GERARCHIA = [
  { n: 'Nave che non governa', d: 'Unità bloccata da un\'avaria totale.' },
  { n: 'Nave con manovrabilità limitata', d: 'Impegnata in lavori complessi: dragaggi, posa cavi, lavori subacquei.' },
  { n: 'Nave condizionata dal proprio pescaggio', d: 'Ha priorità solo nei canali stretti, per via dei fondali.' },
  { n: 'Nave intenta a pescare', d: 'I suoi movimenti sono ostacolati da reti o strascichi.' },
  { n: 'Nave a vela', d: 'Solo a vela (a motore conta come propulsione meccanica).' },
  { n: 'Nave a propulsione meccanica', d: '' },
  { n: 'Idrovolanti e aliscafi', d: '' },
];
