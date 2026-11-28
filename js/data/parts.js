// Registro delle parti della barca: nomi, categorie e spiegazioni.
// Gli id corrispondono ai mesh creati in js/three/boat.js.

export const CATEGORIES = [
  { id: 'scafo', name: 'Scafo' },
  { id: 'appendici', name: 'Appendici' },
  { id: 'interni', name: 'Interni' },
  { id: 'coperta', name: 'Coperta e attrezzatura' },
  { id: 'armo', name: 'Albero e manovre fisse' },
  { id: 'correnti', name: 'Manovre correnti' },
  { id: 'vele', name: 'Vele' },
  { id: 'anatomia', name: 'Anatomia della vela' },
  { id: 'fanali', name: 'Fanali di navigazione' },
];

export const PARTS = {
  // ——— SCAFO ———
  'opera-viva': {
    name: 'Opera viva', alias: 'Carena', cat: 'scafo', label: true,
    desc: 'La parte dello scafo <b>immersa</b>, sotto la linea di galleggiamento. È verniciata con antivegetativa per impedire la crescita di alghe e organismi. Pinna di deriva, bulbo e pala del timone sono le sue appendici.',
    exam: 'Opera viva = carena = parte immersa. È su di essa che agisce la resistenza idrodinamica che determina il Centro di Deriva.',
    related: ['opera-morta', 'linea-galleggiamento', 'deriva', 'centro-deriva'], theory: 'velista-scafo',
  },
  'opera-morta': {
    name: 'Opera morta', alias: 'Murate', cat: 'scafo', label: true,
    desc: 'La parte <b>emersa</b> dello scafo, dalla linea di galleggiamento fino alla coperta. Le fiancate dell\'opera morta si chiamano <b>murate</b>.',
    exam: 'Opera morta = parte emersa, sopra la linea di galleggiamento.',
    related: ['opera-viva', 'linea-galleggiamento', 'coperta'], theory: 'velista-scafo',
  },
  'linea-galleggiamento': {
    name: 'Linea di galleggiamento', cat: 'scafo',
    desc: 'Il confine tra opera viva e opera morta: la linea in cui la superficie dell\'acqua incontra lo scafo con la barca dritta e a carico normale. Spesso è evidenziata da una fascia colorata.',
    related: ['opera-viva', 'opera-morta'], theory: 'velista-scafo',
  },
  'prua': {
    name: 'Prua', alias: 'Prora', cat: 'scafo', label: true,
    desc: 'L\'estremità anteriore della barca. Ciò che sta verso prua si dice <b>a proravia</b>. Il profilo che taglia l\'acqua è il dritto di prua.',
    related: ['poppa', 'masconi', 'pulpito'],
  },
  'poppa': {
    name: 'Poppa', alias: 'Specchio di poppa', cat: 'scafo', label: true,
    desc: 'L\'estremità posteriore. Nelle barche moderne termina con lo <b>specchio di poppa</b>, piatto e largo. Ciò che sta verso poppa si dice <b>a poppavia</b>.',
    related: ['prua', 'giardinetti', 'pulpitino'],
  },
  'masconi': {
    name: 'Masconi', cat: 'scafo',
    desc: 'I settori <b>prodieri</b>, destro e sinistro, compresi tra la prua e il traverso. Si parla di mascone di dritta e mascone di sinistra.',
    exam: 'Masconi = da prua al traverso. Nell\'ormeggio all\'inglese l\'uomo a prua con il parabordo volante protegge il mascone.',
    related: ['giardinetti', 'traverso', 'prua'], theory: 'velista-scafo',
  },
  'giardinetti': {
    name: 'Giardinetti', cat: 'scafo',
    desc: 'I settori <b>poppieri</b>, destro e sinistro, compresi tra il traverso e la poppa.',
    exam: 'Giardinetti = dal traverso alla poppa.',
    related: ['masconi', 'traverso', 'poppa'], theory: 'velista-scafo',
  },
  'traverso': {
    name: 'Traverso', cat: 'scafo',
    desc: 'La direzione a 90° rispetto all\'asse longitudinale, all\'altezza della larghezza massima. Separa i masconi dai giardinetti. Un oggetto "al traverso" si trova a 90° dalla prua; l\'andatura di traverso ha il vento a 90°.',
    related: ['masconi', 'giardinetti'],
  },
  'dritta': {
    name: 'Dritta', alias: 'Lato destro', cat: 'scafo',
    desc: 'Il lato <b>destro</b> della barca guardando verso prua. Il suo colore convenzionale è il <b>verde</b>, come il fanale di via di dritta.',
    exam: 'Mure a dritta: il vento arriva dal lato di dritta. Tra due barche a vela con mure diverse, chi ha mure a dritta ha la precedenza.',
    related: ['sinistra', 'fanali-via'],
  },
  'sinistra': {
    name: 'Sinistra', alias: 'Lato sinistro', cat: 'scafo',
    desc: 'Il lato <b>sinistro</b> guardando verso prua. Il suo colore convenzionale è il <b>rosso</b>, come il fanale di via di sinistra.',
    exam: 'Mure a sinistra: il vento arriva dal lato di sinistra. Con mure diverse, chi naviga mure a sinistra deve dare la precedenza.',
    related: ['dritta', 'fanali-via'],
  },

  // ——— APPENDICI ———
  'deriva': {
    name: 'Pinna di deriva', alias: 'Chiglia', cat: 'appendici', label: true,
    desc: 'La lama verticale fissata sotto lo scafo. Si oppone allo <b>scarroccio</b>, lo spostamento laterale causato dal vento, e permette di risalire il vento.',
    exam: 'Con opera viva e pala del timone forma la superficie su cui agisce la resistenza idrodinamica: il suo punto di applicazione è il Centro di Deriva (CD).',
    related: ['bulbo', 'centro-deriva', 'opera-viva'], theory: 'velista-cv-cd',
  },
  'bulbo': {
    name: 'Bulbo', alias: 'Zavorra', cat: 'appendici',
    desc: 'La zavorra in piombo o ghisa all\'estremità inferiore della deriva. Abbassa il baricentro e crea il momento raddrizzante che contrasta lo sbandamento.',
    related: ['deriva'],
  },
  'timone-pala': {
    name: 'Pala del timone', cat: 'appendici', label: true,
    desc: 'La superficie immersa che, ruotando, devia il flusso d\'acqua e fa girare la barca. È comandata dalla ruota (o dalla barra) tramite l\'asse del timone. Funziona solo se la barca ha <b>abbrivio</b>.',
    exam: 'Alla cappa il timone va messo tutto all\'orza e bloccato.',
    related: ['ruota-timone', 'centro-deriva'], theory: 'velista-cv-cd',
  },
  'elica': {
    name: 'Elica', cat: 'appendici',
    desc: 'Spinge la barca a motore, qui montata su un piede (saildrive). Per l\'<b>effetto evolutivo</b>, con un\'elica destrorsa in retromarcia la poppa tende a scadere verso sinistra.',
    exam: 'L\'effetto evolutivo dell\'elica va sfruttato o compensato col timone nelle manovre in porto.',
    related: ['timone-pala'], theory: 'conduzione-elica',
  },

  // ——— INTERNI ———
  'paratie': {
    name: 'Paratie stagne', cat: 'interni',
    desc: 'Pareti trasversali che dividono verticalmente lo scafo in <b>compartimenti isolati</b> per la sicurezza: se un compartimento si allaga, gli altri restano asciutti. La paratia più a prua è quella di collisione.',
    related: ['sentina', 'pagliolo'], theory: 'velista-scafo',
  },
  'sentina': {
    name: 'Sentina', cat: 'interni',
    desc: 'Il punto interno <b>più basso</b> della barca, sotto i paglioli, dove si raccolgono i liquidi. Va controllata prima di uscire.',
    exam: 'La pompa o un altro attrezzo di esaurimento della sentina è dotazione obbligatoria fino a 1 miglio dalla costa e oltre.',
    related: ['pagliolo', 'paratie'], theory: 'velista-scafo',
  },
  'pagliolo': {
    name: 'Paglioli', cat: 'interni',
    desc: 'Il pavimento interno, fatto di pannelli amovibili. Sollevandoli si accede alla sentina.',
    related: ['sentina'],
  },

  // ——— COPERTA ———
  'coperta': {
    name: 'Coperta', alias: 'Ponte', cat: 'coperta',
    desc: 'Il piano superiore che chiude lo scafo, rivestito di antisdrucciolo. Si cammina in coperta tenendosi alle draglie e alle maniglie della tuga.',
    related: ['tuga', 'pozzetto', 'draglie'],
  },
  'tuga': {
    name: 'Tuga', cat: 'coperta',
    desc: 'La sovrastruttura rialzata sopra la coperta che dà altezza agli interni. Sul suo tetto ci sono rinvii e winch delle drizze; a poppa c\'è il tambuccio, l\'ingresso sottocoperta.',
    related: ['coperta', 'pozzetto'],
  },
  'pozzetto': {
    name: 'Pozzetto', cat: 'coperta',
    desc: 'L\'area incassata a poppa da cui si governa e si regolano le vele. Ospita ruota del timone, winch e trasto della randa. È autosvuotante: l\'acqua esce dagli ombrinali.',
    related: ['ruota-timone', 'winch', 'trasto'],
  },
  'ruota-timone': {
    name: 'Ruota del timone', alias: 'Timoneria', cat: 'coperta',
    desc: 'Comanda la pala del timone. Sulle barche più piccole al suo posto c\'è la barra.',
    exam: 'Nel passaggio del timone si comunicano quattro dati: prora bussola, andatura, mure e presenza di acque libere.',
    related: ['timone-pala', 'pozzetto'], theory: 'conduzione-vele',
  },
  'winch': {
    name: 'Winch', alias: 'Verricelli', cat: 'coperta',
    desc: 'Tamburi a cricchetto che moltiplicano la forza per cazzare scotte e drizze. La cima si avvolge in senso orario con 3–4 giri e si mette in forza con la maniglia.',
    exam: 'In virata si libera la scotta dal winch di sottovento e si prepara la nuova scotta sul winch di sopravento.',
    related: ['scotte-fiocco', 'drizza-randa'], theory: 'manovra-virata',
  },
  'trasto': {
    name: 'Trasto della randa', alias: 'Rotaia con carrello', cat: 'coperta',
    desc: 'Rotaia disposta trasversalmente in pozzetto su cui scorre un carrello collegato alla scotta della randa. Regola l\'<b>angolo di incidenza</b> della randa senza cambiarne forma e tensione di balumina.',
    exam: 'Bolina con vento leggero: carrello sopravento (boma al centro, balumina aperta). Vento forte e troppo sbandamento: carrello sottovento.',
    related: ['scotta-randa', 'boma', 'vang'], theory: 'velista-boma',
  },
  'rotaie-genoa': {
    name: 'Rotaie e carrelli del fiocco', alias: 'Passascotte', cat: 'coperta',
    desc: 'Rotaie longitudinali in coperta con carrelli su cui passa la scotta della vela di prua. Spostando il carrello avanti o indietro si cambia l\'angolo di tiro della scotta e quindi la forma del fiocco.',
    related: ['scotte-fiocco', 'fiocco', 'genoa'],
  },
  'pulpito': {
    name: 'Pulpito di prua', cat: 'coperta',
    desc: 'Parapetto in tubo d\'acciaio a prua: regge le draglie e i fanali di via laterali.',
    related: ['draglie', 'fanali-via'],
  },
  'pulpitino': {
    name: 'Pulpito di poppa', alias: 'Pulpitino', cat: 'coperta',
    desc: 'Parapetto tubolare a poppa: chiude le draglie e regge il fanale di poppa.',
    related: ['draglie', 'fanale-poppa'],
  },
  'candelieri': {
    name: 'Candelieri', cat: 'coperta',
    desc: 'Paletti verticali lungo il bordo della coperta che sostengono le draglie.',
    related: ['draglie'],
  },
  'draglie': {
    name: 'Draglie', cat: 'coperta',
    desc: 'Cavi tesi tra pulpito e pulpitino e sorretti dai candelieri: impediscono di cadere in mare.',
    exam: 'I parabordi si legano alle draglie con il nodo parlato. Nell\'ormeggio le cime si passano all\'esterno delle draglie e sotto i pulpiti.',
    related: ['candelieri', 'pulpito'], theory: 'nodi-parlato',
  },
  'bitte': {
    name: 'Bitte e gallocce', cat: 'coperta',
    desc: 'Punti di attacco per le cime d\'ormeggio, a prua, a centro barca (per gli spring) e a poppa.',
    exam: 'Per dare volta a una bitta: un giro morto, incroci a "otto" sui corni e una chiave di volta ribaltata (mezzo collo).',
    related: ['ancora'], theory: 'nodi-bitta',
  },
  'ancora': {
    name: 'Ancora e musone', cat: 'coperta',
    desc: 'L\'ancora alloggiata sul musone, il rullo di prua, spesso con salpa-ancora elettrico.',
    exam: 'Alla fonda di giorno si espone il pallone nero a prua; di notte una luce bianca circolare a prua.',
    related: ['luce-fonda', 'bitte'], theory: 'colreg-speciali',
  },
  'lande': {
    name: 'Lande', cat: 'coperta',
    desc: 'Piastre d\'acciaio fissate allo scafo su cui si attestano sartie e paterazzo: scaricano lo sforzo dell\'albero sulla struttura.',
    related: ['sartie-alte', 'sartie-basse', 'paterazzo'],
  },

  // ——— ARMO E MANOVRE FISSE ———
  'albero': {
    name: 'Albero', cat: 'armo', label: true,
    desc: 'Il palo verticale che sostiene le vele: nello <b>sloop</b> ce n\'è uno solo, con randa e vela di prua. Le manovre fisse lo inclinano (rake) e lo flettono, cambiando il grasso delle vele.',
    exam: 'Rake positivo (albero appoppato): il CV arretra, barca più orziera. Rake negativo (appruato): CV avanti, barca più neutra o poggiera.',
    related: ['crocette', 'strallo', 'paterazzo', 'sartie-alte'], theory: 'velista-fisse',
  },
  'testa-albero': {
    name: 'Testa d\'albero', cat: 'armo',
    desc: 'La sommità dell\'albero: qui arrivano paterazzo, drizze, amantiglio e, nell\'armo in testa, lo strallo. Ospita windex, antenna VHF e luce di fonda.',
    related: ['paterazzo', 'windex', 'antenna-vhf'],
  },
  'crocette': {
    name: 'Crocette', cat: 'armo',
    desc: 'Bracci distanziatori che spingono le sartie verso l\'esterno, aumentando l\'angolo del cavo rispetto all\'albero e riducendo la compressione. Qui sono <b>acquartierate</b>: rivolte verso poppa di 15°–25°.',
    exam: 'Crocette comuni: perpendicolari all\'asse, sostengono solo lateralmente. Acquartierate: spingono l\'albero anche in avanti, creano un pre-bend e tengono teso lo strallo anche senza agire sul paterazzo.',
    related: ['sartie-alte', 'albero'], theory: 'velista-fisse',
  },
  'strallo': {
    name: 'Strallo di prua', cat: 'armo', label: true,
    desc: 'La manovra fissa anteriore che sostiene l\'albero verso prua; su di essa è inferita la vela di prua.',
    exam: 'Strallo lasco (molta catenaria): fiocco grasso e potente ma si stringe meno il vento. Strallo teso a ferro: fiocco piatto, massime prestazioni di bolina stretta.',
    related: ['paterazzo', 'fiocco', 'albero'], theory: 'velista-fisse',
  },
  'paterazzo': {
    name: 'Paterazzo', cat: 'armo', label: true,
    desc: 'Il cavo che collega la testa d\'albero alla poppa. È la manovra fissa regolabile più dinamica (paranco o pistone idraulico). Prova il cursore "Paterazzo" per vedere l\'effetto.',
    exam: 'Cazzare il paterazzo: albero flesso al centro, randa smagrita, strallo teso, fiocco piatto: per il vento forte. Lascare: albero dritto, vele più grasse: per vento leggero e onda.',
    related: ['strallo', 'albero', 'lande'], theory: 'velista-fisse',
  },
  'sartie-alte': {
    name: 'Sartie alte', alias: 'V1 / D3', cat: 'armo',
    desc: 'Cavi laterali in acciaio che partono dalle lande e, passando sulle crocette, arrivano fino in testa d\'albero o all\'ultima crocetta. Controllano la stabilità laterale della parte superiore dell\'albero.',
    related: ['sartie-basse', 'crocette', 'lande'], theory: 'velista-fisse',
  },
  'sartie-basse': {
    name: 'Sartie basse', alias: 'D1', cat: 'armo',
    desc: 'Si attestano sul primo ordine di crocette o subito sotto. Controllano la sezione inferiore dell\'albero e la sua curvatura centrale (pancia).',
    exam: 'Cazzando le sartie basse si contrasta l\'eccessiva flessione in avanti dell\'albero quando si cazza il paterazzo.',
    related: ['sartie-alte', 'crocette', 'lande'], theory: 'velista-fisse',
  },
  'boma': {
    name: 'Boma', cat: 'armo', label: true,
    desc: 'L\'asta orizzontale incernierata all\'albero su cui è tesa la base della randa. In strambata passa violentemente da un lato all\'altro: va controllato portando la randa al centro.',
    related: ['trozza', 'varea', 'vang', 'amantiglio'], theory: 'velista-boma',
  },
  'varea': {
    name: 'Varea', cat: 'armo',
    desc: 'L\'estremità posteriore del boma. Qui arriva l\'amantiglio e da qui escono le borose.',
    related: ['boma', 'amantiglio', 'borose'], theory: 'velista-boma',
  },
  'trozza': {
    name: 'Trozza', cat: 'armo',
    desc: 'Lo snodo che collega il boma all\'albero. Sul <b>corno di trozza</b> si aggancia la brancarella di mura durante la presa dei terzaroli.',
    related: ['boma', 'terzaroli'], theory: 'manovra-terzaroli',
  },
  'riflettore-radar': {
    name: 'Riflettore radar', cat: 'armo',
    desc: 'Rende la barca ben visibile ai radar delle navi, che lo rilevano in banda X (9 GHz).',
    exam: 'È dotazione obbligatoria senza limiti dalla costa ed entro 50 miglia.',
    related: ['albero'], theory: 'carteggio-radar',
  },
  'windex': {
    name: 'Windex', alias: 'Segnavento', cat: 'armo',
    desc: 'Segnavento in testa d\'albero: indica il <b>vento apparente</b>, quello su cui si regolano le vele. Nella modalità Vento ruota insieme al vento.',
    related: ['testa-albero'], theory: 'meteo-tipologie',
  },
  'antenna-vhf': {
    name: 'Antenna VHF', cat: 'armo',
    desc: 'Antenna dell\'apparato VHF: canale 16 per emergenze e chiamate, canale 68 per il Meteomar. In testa d\'albero ha la massima portata.',
    exam: 'Tra le dotazioni raccomandate per le barche a vela c\'è un\'antenna VHF di riserva, utile in caso di disalberamento.',
    related: ['testa-albero'], theory: 'sicurezza-vhf',
  },

  // ——— MANOVRE CORRENTI ———
  'drizza-randa': {
    name: 'Drizza della randa', cat: 'correnti',
    desc: 'Cima che issa e ammaina la randa, agganciata all\'angolo di penna. Sale in testa d\'albero e scende fino ai winch sulla tuga.',
    exam: 'Nei terzaroli si lasca in modo controllato fino a portare la brancarella di mura al corno di trozza, poi si cazza a ferro.',
    related: ['angolo-penna', 'randa'], theory: 'velista-correnti',
  },
  'drizza-fiocco': {
    name: 'Drizza del fiocco', cat: 'correnti',
    desc: 'Cima che issa la vela di prua lungo lo strallo, agganciata al suo angolo di penna.',
    related: ['strallo', 'fiocco'], theory: 'velista-correnti',
  },
  'scotta-randa': {
    name: 'Scotta della randa', cat: 'correnti',
    desc: 'Regola l\'apertura della randa rispetto al vento. È sempre assistita da un <b>paranco</b> che moltiplica la forza del timoniere. Da sola tira il boma in basso e verso il centro: per separare le due azioni ci sono vang e trasto.',
    exam: 'Se si orza si cazzano le scotte; se si poggia si lascano.',
    related: ['trasto', 'vang', 'boma'], theory: 'velista-correnti',
  },
  'scotte-fiocco': {
    name: 'Scotte del fiocco', cat: 'correnti',
    desc: 'Due scotte, una per lato, legate all\'angolo di scotta con la gassa d\'amante. Lavora quella di <b>sottovento</b>; quella di sopravento resta lasca.',
    exam: 'In virata: "Molla il fiocco! Cazza il fiocco!" quando la prua attraversa il letto del vento.',
    related: ['winch', 'rotaie-genoa', 'angolo-scotta'], theory: 'manovra-virata',
  },
  'amantiglio': {
    name: 'Amantiglio', cat: 'correnti',
    desc: 'Cima che collega la testa d\'albero alla varea del boma. Sostiene il peso del boma quando la randa è ammainata o durante la presa dei terzaroli, così non cade in pozzetto.',
    exam: 'Terzaroli: si cazza l\'amantiglio a segno prima di lascare la drizza e si lasca dopo aver cazzato la borosa.',
    related: ['boma', 'varea', 'terzaroli'], theory: 'velista-boma',
  },
  'vang': {
    name: 'Vang', alias: 'Ritenuta del boma', cat: 'correnti', label: true,
    desc: 'Paranco o pistone rigido tra la base dell\'albero e il boma: lo trattiene verso il basso. Regola il <b>profilo verticale (svergolamento)</b> della randa.',
    exam: 'Nelle andature portanti impedisce al boma di impennarsi. Cazzando il vang si tende la balumina e la randa si appiattisce. Nei terzaroli è la prima cosa da mollare.',
    related: ['boma', 'scotta-randa', 'balumina'], theory: 'velista-boma',
  },
  'borose': {
    name: 'Borose', cat: 'correnti',
    desc: 'Cime circuitate dentro il boma che passano nelle brancarelle di balumina della randa: creano un nuovo angolo di scotta più basso e arretrato quando si riduce la vela.',
    exam: 'Riducono la superficie velica quando il vento è troppo forte: meno sbandamento, migliore governo, meno potenza.',
    related: ['terzaroli', 'boma', 'amantiglio'], theory: 'velista-boma',
  },
  'lazy-jack': {
    name: 'Lazy jack', alias: 'Pigri', cat: 'correnti',
    desc: 'Cimette a ventaglio tra albero e boma che raccolgono la randa quando si ammaina. Con le stecche full batten tengono la vela ordinata sul boma.',
    exam: 'Issando la randa bisogna controllare che le stecche non si incastrino nei pigri.',
    related: ['stecche', 'boma'], theory: 'conduzione-vele',
  },

  // ——— VELE ———
  'randa': {
    name: 'Randa', cat: 'vele', label: true,
    desc: 'La vela principale, <b>inferita all\'albero</b> e tesa inferiormente dal boma. Si regola con scotta, trasto, vang, cunningham e drizza; si riduce con i terzaroli.',
    related: ['albero', 'boma', 'terzaroli', 'stecche'], theory: 'velista-scafo',
  },
  'fiocco': {
    name: 'Fiocco', cat: 'vele', label: true,
    desc: 'La vela di prua inferita sullo strallo che <b>non supera l\'albero</b>.',
    related: ['genoa', 'strallo', 'scotte-fiocco'], theory: 'velista-scafo',
  },
  'genoa': {
    name: 'Genoa', cat: 'vele', label: true,
    desc: 'Vela di prua grande che <b>si sovrappone parzialmente all\'albero</b>. Nell\'armo in testa d\'albero è di solito molto grande e genera molta potenza.',
    related: ['fiocco', 'strallo'], theory: 'velista-scafo',
  },
  'tormentina': {
    name: 'Tormentina', cat: 'vele', label: true,
    desc: 'Piccolo fiocco in tessuto pesante e a colori accesi, usato in condizioni di tempesta per mantenere equilibrio e governo della barca.',
    exam: 'Con vento da burrasca (forza 8) è tassativo mettersi alla cappa o navigare con la tormentina.',
    related: ['fiocco'], theory: 'velista-speciali',
  },
  'gennaker': {
    name: 'Gennaker', cat: 'vele', label: true,
    desc: 'Vela asimmetrica, a metà tra genoa e spinnaker. Non richiede il tangone: si mura a prua, spesso su un bompresso. Ideale per lasco e gran lasco.',
    related: ['bompresso', 'spinnaker'], theory: 'velista-speciali',
  },
  'spinnaker': {
    name: 'Spinnaker', cat: 'vele', label: true,
    desc: 'Vela simmetrica, leggera e molto panciuta, sostenuta da un\'asta orizzontale, il tangone. Si usa nelle andature portanti fino al fil di ruota.',
    related: ['tangone', 'gennaker'], theory: 'velista-speciali',
  },
  'tangone': {
    name: 'Tangone', cat: 'vele',
    desc: 'L\'asta orizzontale che tiene fuori l\'angolo di mura dello spinnaker, sul lato di sopravento.',
    related: ['spinnaker'], theory: 'velista-speciali',
  },
  'bompresso': {
    name: 'Bompresso', cat: 'vele',
    desc: 'Asta sporgente oltre la prua su cui si mura il gennaker.',
    related: ['gennaker'], theory: 'velista-speciali',
  },

  // ——— ANATOMIA DELLA VELA ———
  'angolo-penna': {
    name: 'Angolo di penna', alias: 'Angolo di capo', cat: 'anatomia', label: true,
    desc: 'L\'angolo in <b>alto</b>: qui si aggancia la drizza per issare la vela.',
    related: ['angolo-mura', 'angolo-scotta', 'drizza-randa'], theory: 'velista-anatomia',
  },
  'angolo-mura': {
    name: 'Angolo di mura', cat: 'anatomia',
    desc: 'L\'angolo in basso <b>a prua</b>: il punto di fissaggio strutturale e fisso alla barca (strallo) o all\'albero (trozza).',
    related: ['angolo-penna', 'angolo-scotta', 'trozza'], theory: 'velista-anatomia',
  },
  'angolo-scotta': {
    name: 'Angolo di scotta', cat: 'anatomia', label: true,
    desc: 'L\'angolo in basso <b>a poppa</b>: il punto mobile su cui agiscono le scotte per regolare l\'apertura della vela.',
    related: ['angolo-penna', 'angolo-mura', 'scotte-fiocco'], theory: 'velista-anatomia',
  },
  'inferitura': {
    name: 'Inferitura', cat: 'anatomia',
    desc: 'Il lato <b>anteriore</b> della vela, dove entra il vento. Nella randa è inferita nella canaletta dell\'albero, nel fiocco sullo strallo.',
    related: ['base', 'balumina'], theory: 'velista-anatomia',
  },
  'base': {
    name: 'Base', cat: 'anatomia',
    desc: 'Il lato <b>inferiore</b> della vela, tra angolo di mura e angolo di scotta. Nella randa è tesa lungo il boma.',
    related: ['inferitura', 'balumina'], theory: 'velista-anatomia',
  },
  'balumina': {
    name: 'Balumina', cat: 'anatomia', label: true,
    desc: 'Il lato <b>posteriore</b> della vela, da cui esce il vento. La sua tensione si regola con vang e scotta.',
    exam: 'Cazzando il vang si tende la balumina; con il paterazzo cazzato la balumina si apre e scarica il vento forte.',
    related: ['inferitura', 'base', 'vang', 'stecche'], theory: 'velista-anatomia',
  },
  'stecche': {
    name: 'Stecche', cat: 'anatomia',
    desc: 'Elementi rigidi in vetroresina o carbonio infilati in tasche orizzontali sulla balumina. Sostengono il profilo allargato (allunamento) e migliorano l\'efficienza. Qui sono <b>full batten</b>, lunghe dalla balumina all\'albero.',
    exam: 'Le full batten sono ideali in crociera perché, abbinate al lazy jack, facilitano un\'ammainata ordinata sul boma.',
    related: ['balumina', 'lazy-jack'], theory: 'velista-correnti',
  },
  'terzaroli': {
    name: 'Mani di terzaroli', alias: 'Brancarelle', cat: 'anatomia',
    desc: 'Le file di rinforzi orizzontali che permettono di ridurre la randa. A ogni mano corrispondono due <b>brancarelle</b> (occhielli): una all\'inferitura (di mura) e una alla balumina, dove passa la borosa.',
    exam: 'Con vento forza 5 (17–21 nodi) scatta l\'obbligo pratico di prendere la prima mano di terzaroli.',
    related: ['borose', 'gerli', 'trozza'], theory: 'manovra-terzaroli',
  },
  'gerli': {
    name: 'Gerli', cat: 'anatomia',
    desc: 'Cimette tessili usate per tenere ferma e serrata la randa quando è ammainata o ridotta.',
    related: ['terzaroli'], theory: 'velista-anatomia',
  },
  'ferzi': {
    name: 'Ferzi', cat: 'anatomia',
    desc: 'Le strisce di tessuto che, cucite insieme, formano la vela. Le linee sottili sulla randa sono le loro cuciture.',
    related: ['randa'], theory: 'velista-anatomia',
  },

  // ——— FANALI ———
  'fanali-via': {
    name: 'Fanali di via laterali', cat: 'fanali',
    desc: '<b>Verde a dritta</b> e <b>rosso a sinistra</b>, ciascuno con un settore di 112,5° da prua fino a poppavia del traverso del proprio lato.',
    exam: 'Barca a vela: solo fanali di via laterali e fanale di poppa. Barca a motore: in più il fanale di testa d\'albero.',
    related: ['fanale-poppa', 'fanale-testa-albero', 'dritta', 'sinistra'], theory: 'colreg-fanali',
  },
  'fanale-poppa': {
    name: 'Fanale di poppa', alias: 'Fanale di coronamento', cat: 'fanali',
    desc: 'Luce <b>bianca</b> con settore di <b>135°</b> orientata verso poppa.',
    related: ['fanali-via', 'pulpitino'], theory: 'colreg-fanali',
  },
  'fanale-testa-albero': {
    name: 'Fanale di testa d\'albero', cat: 'fanali',
    desc: 'Luce <b>bianca</b> orientata verso prua con settore di <b>225°</b>. Su una barca a vela si accende solo quando si naviga <b>a motore</b>.',
    related: ['fanali-via', 'fanale-poppa'], theory: 'colreg-fanali',
  },
  'luce-fonda': {
    name: 'Luce di fonda', cat: 'fanali',
    desc: 'Luce <b>bianca circolare</b> (360°) che segnala la barca all\'ancora.',
    exam: 'Nave alla fonda: luce bianca circolare a prua (raddoppiata a poppa più in basso oltre i 50 m); di giorno una sfera nera a prua.',
    related: ['ancora'], theory: 'colreg-speciali',
  },

  // ——— PUNTI DI EQUILIBRIO ———
  'centro-velico': {
    name: 'Centro Velico (CV)', cat: 'vele', marker: true,
    desc: 'Il punto di applicazione di tutta la <b>spinta aerodinamica</b> delle vele. Non è fisso: si sposta con la regolazione delle scotte, la forma delle vele e i terzaroli. Più si cazza la randa, più arretra; più si apre il fiocco, più avanza.',
    exam: 'CV a poppavia del CD: barca orziera (assetto standard e sicuro). CV a proravia del CD: barca poggiera (instabile e pericolosa col maltempo).',
    related: ['centro-deriva', 'randa', 'albero'], theory: 'velista-cv-cd',
  },
  'centro-deriva': {
    name: 'Centro di Deriva (CD)', cat: 'appendici', marker: true,
    desc: 'Il punto di applicazione della <b>resistenza idrodinamica</b> dell\'acqua sull\'opera viva, in particolare su deriva, zavorra e pala del timone. È quasi fisso: si sposta poco solo con l\'assetto longitudinale o con lo sbandamento.',
    related: ['centro-velico', 'deriva', 'opera-viva'], theory: 'velista-cv-cd',
  },
};

export function partName(id) {
  return PARTS[id]?.name ?? id;
}

// Parti proposte nel quiz "Trova la parte" (devono essere visibili con l'armo di base)
export const QUIZ_PARTS = [
  'opera-viva', 'opera-morta', 'prua', 'poppa', 'deriva', 'bulbo', 'timone-pala', 'elica',
  'tuga', 'pozzetto', 'ruota-timone', 'winch', 'trasto', 'pulpito', 'pulpitino', 'candelieri',
  'draglie', 'ancora', 'albero', 'crocette', 'strallo', 'paterazzo', 'sartie-alte', 'sartie-basse',
  'boma', 'varea', 'trozza', 'riflettore-radar', 'windex', 'drizza-randa', 'scotta-randa',
  'scotte-fiocco', 'amantiglio', 'vang', 'borose', 'lazy-jack', 'randa', 'fiocco',
  'angolo-penna', 'angolo-mura', 'angolo-scotta', 'inferitura', 'base', 'balumina', 'stecche',
  'fanali-via', 'fanale-poppa', 'fanale-testa-albero',
];
