// Contenuti teorici, dagli appunti "Preparazione Esame Pratico Vela".
// Ogni sezione può avere un widget interattivo (vedi js/widgets) e collegamenti alle parti 3D.

export const CHAPTERS = [
  {
    id: 'meteo', num: 1, title: 'Meteorologia e venti',
    intro: 'Rosa dei venti, vento reale e apparente, carte sinottiche, venti locali, Meteomar e le scale Beaufort e Douglas.',
    sections: [
      {
        id: 'meteo-rosa', title: 'Rosa dei venti',
        html: `<p>I venti prendono il nome dalla direzione <b>da cui provengono</b>. Gli otto venti principali della rosa, partendo da nord in senso orario: <b>Tramontana</b> (N), <b>Grecale</b> (NE), <b>Levante</b> (E), <b>Scirocco</b> (SE), <b>Mezzogiorno</b> o Ostro (S), <b>Libeccio</b> (SO), <b>Ponente</b> (O), <b>Maestrale</b> (NO).</p>`,
        widget: 'compass',
      },
      {
        id: 'meteo-tipologie', title: 'Vento reale, di trascinamento e apparente',
        html: `<p>Il vento è lo spostamento di masse d'aria che si muove sempre da una zona di <b>alta pressione</b> (anticiclone) a una di <b>bassa pressione</b> (ciclone). In navigazione lo percepiamo come somma di tre componenti:</p>
        <ul>
          <li><b>Vento reale</b>: il vento effettivamente presente nell'ambiente, generato dai fattori meteorologici.</li>
          <li><b>Vento di trascinamento</b> (o di velocità): il vento artificiale generato dall'avanzamento della barca; ha la stessa velocità della barca ma direzione opposta.</li>
          <li><b>Vento apparente</b>: la somma vettoriale tra vento reale e vento di trascinamento. È il vento che sentiamo sul viso, quello registrato dagli strumenti di bordo e su cui <b>regoliamo le vele</b>.</li>
        </ul>
        <p>Il vento reale può essere <b>teso</b> (direzione e velocità media costanti) o <b>a raffiche</b> (direzione costante ma picchi di velocità superiori a 10 nodi e di durata inferiore al minuto). Tra le nubi è prioritario riconoscere i <b>cumulonembi</b>: strutture a sviluppo verticale che preannunciano temporali, colpi di vento violenti e groppi.</p>`,
        widget: 'apparent',
      },
      {
        id: 'meteo-sinottica', title: 'Carta sinottica e forze atmosferiche',
        html: `<p>La <b>carta sinottica</b> rappresenta lo stato dell'atmosfera in un dato momento con i dati di stazioni, satelliti e boe. Vi sono disegnate le <b>isobare</b>, linee che uniscono i punti di uguale pressione, distanziate convenzionalmente di <b>4 hPa</b>.</p>
        <p>Il <b>gradiente barico orizzontale</b> (GBO) è il rapporto tra la variazione di pressione e la distanza: <span class="formula">GB = 4 hPa / distanza</span>. Più le isobare sono ravvicinate, più il gradiente è ripido e più il vento è forte.</p>
        <ul>
          <li><b>Alta pressione</b> (A / H, anticiclone): tempo stabile; nell'emisfero nord i venti ruotano in <b>senso orario</b>.</li>
          <li><b>Bassa pressione</b> (B / L, ciclone o depressione): maltempo e instabilità; i venti ruotano in <b>senso antiorario</b>.</li>
          <li><b>Saccatura</b>: estensione di bassa pressione a forma di "U" tra due alte. <b>Promontorio</b>: l'opposto, alta pressione tra due basse. <b>Sella</b>: configurazione a croce tra due alte e due basse.</li>
          <li><b>Forza di Coriolis</b>: forza apparente dovuta alla rotazione terrestre; devia i venti verso <b>destra</b> nell'emisfero nord e verso sinistra in quello sud. È nulla all'equatore e massima ai poli.</li>
          <li><b>Vento geostrofico e di gradiente</b>: il geostrofico è un vento teorico di quota che soffia parallelo a isobare rettilinee, in equilibrio tra gradiente e Coriolis, senza attrito del suolo. Con isobare curve diventa vento di gradiente, perché interviene anche la forza centrifuga.</li>
        </ul>`,
        widget: 'pressure',
      },
      {
        id: 'meteo-buys-ballot', title: 'Legge di Buys Ballot',
        html: `<p>Regola pratica d'esame. Nell'emisfero nord, con la <b>faccia al vento</b> (il vento arriva da ore 12), l'<b>alta pressione</b> si trova a <b>ore 10</b> e la <b>bassa pressione</b> a <b>ore 4</b>.</p>`,
        note: 'Negli appunti ore 10 è descritta come "dietro a sinistra" e ore 4 come "davanti a destra". Con la faccia al vento ore 10 è <b>avanti a sinistra</b> e ore 4 è <b>dietro a destra</b>: i numeri delle ore sono corretti, le descrizioni tra parentesi sono invertite.',
        widget: 'buysballot',
      },
      {
        id: 'meteo-fetch', title: 'Fetch',
        html: `<p>Il <b>fetch</b> è la distanza di mare aperto su cui il vento soffia senza incontrare ostacoli. Dal fetch, insieme alla <b>velocità</b> e alla <b>durata</b> del vento, dipende direttamente l'altezza dell'onda.</p>`,
      },
      {
        id: 'meteo-locali', title: 'Venti periodici e locali',
        html: `<p>Mentre i venti sinottici operano su larga scala, la costa e l'orografia generano venti locali:</p>
        <ul>
          <li><b>Brezze termiche</b>: venti periodici dovuti al diverso riscaldamento di terra e mare. Di giorno soffia la <b>brezza di mare</b>: la terra si scalda prima e richiama aria fresca dal mare verso la costa. Di notte si inverte nella <b>brezza di terra</b>: la terraferma cede calore più in fretta e l'aria fluisce verso l'acqua più calda.</li>
          <li><b>Venti catabatici</b> (di caduta): l'aria in quota si raffredda, diventa pesante e precipita lungo i pendii. Venti costieri violenti, rafficati, freddi e secchi, come la Bora o il Tramontano ligure.</li>
          <li><b>Venti anabatici</b> (di valle): venti diurni in cui l'aria scaldata dal sole risale i pendii, rinforzando spesso la brezza di mare.</li>
          <li><b>Effetto Venturi</b>: compressione e forte accelerazione del vento nei passaggi stretti, come bocche o canali tra isole; il vento si allinea all'asse dello stretto.</li>
          <li><b>Effetto cornering</b>: il flusso d'aria schiaccia e aggira un promontorio alto, aumentando d'intensità e cambiando direzione subito a ridosso della costa.</li>
        </ul>`,
        widget: 'brezze',
      },
      {
        id: 'meteo-meteomar', title: 'Il bollettino Meteomar (VHF canale 68)',
        html: `<p>Il <b>Meteomar</b> è il servizio ufficiale di assistenza meteorologica per il Mediterraneo, trasmesso dalle stazioni della Guardia Costiera sul <b>canale 68 VHF</b> a orari fissi, 24 ore su 24. Sul <b>canale 16</b> viene ripetuto <b>ogni 6 ore</b>: 00:00, 06:00, 12:00 e 18:00 UTC.</p>
        <p>Struttura standard:</p>
        <ol>
          <li><b>Avvisi di burrasca</b> (venti superiori a forza 7 Beaufort): hanno priorità assoluta e sono preannunciati sul canale 16.</li>
          <li><b>Situazione barica generale</b>.</li>
          <li><b>Previsioni di dettaglio</b> per le singole zone: direzione e intensità del vento, stato del mare, visibilità.</li>
        </ol>
        <p>Oltre le 12 miglia l'ascolto del canale 68 è una procedura di routine: permette di seguire la tendenza della pressione e l'altezza dell'onda, e di decidere per tempo un cambio di rotta o un porto di rifugio prima di superare i limiti operativi della barca.</p>`,
      },
      {
        id: 'meteo-beaufort', title: 'Scala Beaufort: intensità del vento',
        html: `<p>Misura la forza del vento in nodi (kn) o km/h, dal grado 0 al grado 12. In evidenza i gradi su cui si concentrano gli appunti.</p>`,
        widget: 'beaufort',
      },
      {
        id: 'meteo-douglas', title: 'Scala Douglas: stato del mare',
        html: `<p>Misura lo stato del mare in base all'altezza significativa delle <b>onde vive</b>, generate dal vento locale, dallo stato 0 allo stato 9.</p>`,
        note: 'Negli appunti i nomi degli stati 2–5 sono spostati di un grado (es. stato 3 "poco mosso", stato 4 "mosso"). Le altezze sono giuste; nella scala ufficiale, usata anche dal Meteomar, lo stato 3 è <b>mosso</b>, il 4 <b>molto mosso</b> e il 5 <b>agitato</b>. La tabella riporta i nomi ufficiali.',
        widget: 'douglas',
      },
    ],
  },
  {
    id: 'carteggio', num: 2, title: 'Carteggio e strumentazione',
    intro: 'Carte nautiche e documenti, ortodromia e lossodromia, radar, fronti e come ricavare il vento dalla carta sinottica.',
    sections: [
      {
        id: 'carteggio-carte', title: 'Classificazione delle carte nautiche',
        html: `<p>Le carte nautiche sono in proiezione di Mercatore e si classificano per scala:</p>`,
        widget: 'carte',
      },
      {
        id: 'carteggio-documenti', title: 'Portolano ed Elenco dei fari',
        html: `<p>A integrazione delle carte il diportista deve consultare i documenti ufficiali dell'Istituto Idrografico della Marina (I.I.M.):</p>
        <ul>
          <li><b>Portolano</b>: informazioni di dettaglio non rappresentabili sulla carta, come la descrizione delle coste, i pericoli sommersi, la meteorologia locale, le foto dei punti cospicui e dei fari, i venti di traversia e i regolamenti portuali, compresi i limiti di velocità (di solito alla minima di governo, 3 nodi).</li>
          <li><b>Elenco dei fari e segnali da nebbia</b>: posizione geografica esatta, altezza della struttura, settori di visibilità colorati e caratteristiche delle fasi (intervalli di luce ed eclisse) per riconoscere i segnalamenti di notte.</li>
        </ul>`,
      },
      {
        id: 'carteggio-ortodromia', title: 'Ortodromia e lossodromia',
        html: `<p>La carta di Mercatore rappresenta la lossodromia come una linea retta. Per le grandi traversate si usa la <b>proiezione gnomonica</b>: si proietta la superficie terrestre su un piano tangente partendo da una sorgente luminosa al centro della Terra. Non conserva gli angoli né le aree, ma rende rettilinei i circoli massimi, cioè mostra l'ortodromia come una retta.</p>
        <ul>
          <li><b>Ortodromia</b>: il percorso <b>più breve</b> tra due punti sulla sfera (arco di circolo massimo). Taglia i meridiani con angoli sempre diversi, quindi richiede continui cambi di prua. Su Mercatore appare come una curva con la concavità verso l'equatore.</li>
          <li><b>Lossodromia</b>: rotta che taglia i meridiani con un <b>angolo costante</b>, quindi si tiene con prora fissa. Su Mercatore è una retta, ma su lunghe distanze (oltre 500–1000 miglia) è sensibilmente più lunga dell'ortodromia.</li>
        </ul>
        <p>In pratica si traccia l'ortodromia sulla carta gnomonica, la si divide in segmenti (ad esempio ogni 5° o 10° di longitudine) e si riportano i punti intermedi su Mercatore con il <b>plotting sheet</b>: il tragitto diventa una successione di brevi lossodromie a prora fissa.</p>`,
        widget: 'ortodromia',
      },
      {
        id: 'carteggio-radar', title: 'Frequenze radar marine',
        html: `<ul>
          <li><b>Banda X</b> (9 GHz, 3 cm): alta frequenza, ottima risoluzione a corto raggio; ideale per distinguere bersagli vicini e per i canali stretti. È la frequenza su cui lavorano i <b>riflettori radar</b> passivi e i transponder di soccorso <b>SART</b>.</li>
          <li><b>Banda S</b> (3 GHz, 10 cm): frequenza più bassa, adatta al lungo raggio; penetra pioggia, nebbia fitta e perturbazioni, a scapito della definizione a breve distanza.</li>
        </ul>
        <p>Per questo le navi montano due radar: uno in banda X e uno in banda S.</p>`,
      },
      {
        id: 'carteggio-fronti', title: 'Carte sinottiche e fronti',
        html: `<p>La carta sinottica mostra lo stato dell'atmosfera in un istante (<b>analisi</b>) o la sua evoluzione (<b>prognosi</b>): pressione al suolo, centri di pressione e sistemi frontali. La nascita e lo sviluppo di una perturbazione si chiama <b>frontogenesi</b>, la sua dissoluzione <b>frontolisi</b>. I fronti si muovono seguendo le isobare alla velocità del vento in quota.</p>`,
        widget: 'fronti',
      },
      {
        id: 'carteggio-vento-suolo', title: 'Stimare il vento al suolo',
        html: `<p>Per ricavare il vento reale dalla carta sinottica si misura la distanza perpendicolare tra due isobare e la si riporta sul <b>nomogramma del vento</b> (la scala graduata in alto a sinistra sulla carta), incrociandola con la latitudine. Si ottiene il <b>vento geostrofico</b>. Poi si correggono velocità e direzione:</p>
        <ul>
          <li><b>Velocità effettiva</b>: il geostrofico va ridotto di circa il <b>30% sul mare</b> e dal <b>30% al 50% vicino alla costa</b>, per l'attrito della terraferma.</li>
          <li><b>Deviazione della direzione</b>: al suolo il vento non è parallelo alle isobare ma piega verso l'interno della bassa pressione: da <b>5° a 10° sul mare</b>, circa <b>30° sulla terraferma</b>.</li>
        </ul>`,
        widget: 'ventosuolo',
      },
      {
        id: 'carteggio-barbule', title: 'Le barbule del vento',
        html: `<p>Sulle carte il vento è disegnato con le <b>barbule</b>: l'asta indica la direzione di provenienza e i tratti sulla coda l'intensità. Una stanghetta <b>lunga = 10 nodi</b>, una <b>corta = 5 nodi</b>, una <b>bandierina = 50 nodi</b>.</p>`,
        widget: 'barbule',
      },
    ],
  },
  {
    id: 'colreg', num: 3, title: 'Colreg',
    intro: 'Il codice della strada del mare: precedenze, fanali, segnalamenti delle unità speciali, segnali sonori e fari.',
    sections: [
      {
        id: 'colreg-ambito', title: 'Ambito, velocità di sicurezza e ordinanze',
        html: `<p>Le norme <b>COLREG</b> sono il codice della strada del mare: valgono per tutte le navi in mare aperto e nelle acque collegate navigabili. Gli Stati possono istituire regole speciali per porti, canali e acque interne o per categorie di navi, purché non in contrasto con il regolamento internazionale.</p>
        <p>Ogni unità deve tenere una <b>velocità di sicurezza</b>: tale da poter agire per evitare collisioni e fermarsi entro una distanza adeguata. Il comandante la valuta in base a visibilità, densità del traffico, manovrabilità, vento, mare e corrente, fondali bassi ed efficienza di radar e sensori.</p>
        <p>A livello locale valgono le <b>ordinanze marittime</b> della Capitaneria di Porto: vanno consultate prima di uscire perché prevalgono sulle norme generali.</p>
        <ul>
          <li><b>Permanenti</b>: valide a tempo indeterminato (es. ordinanza di sicurezza balneare, accesso ai porti, limiti di velocità).</li>
          <li><b>Temporanee</b>: con data di inizio e fine, per situazioni straordinarie (regate, dragaggi, aree interdette).</li>
        </ul>`,
      },
      {
        id: 'colreg-precedenze', title: 'Precedenze e rischio di collisione',
        html: `<p>C'è <b>rischio di collisione</b> quando il <b>rilevamento resta costante</b> nel tempo e la <b>distanza diminuisce</b>. In questo caso vale una gerarchia rigida: ciascuna unità dà precedenza a quelle che la precedono nell'elenco.</p>`,
        widget: 'gerarchia',
      },
      {
        id: 'colreg-regola12', title: 'Due barche a vela: Regola 12',
        html: `<ul>
          <li><b>Mure diverse</b>: chi naviga con <b>mure a sinistra</b> deve lasciare la precedenza a chi ha mure a dritta.</li>
          <li><b>Mure uguali</b>: la barca <b>sopravento</b> deve dare la precedenza a quella sottovento.</li>
          <li>Se non si riesce a stabilire con certezza le mure dell'altra barca, si manovra preventivamente: nel dubbio si dà precedenza.</li>
        </ul>
        <p>Allenati sotto: ogni scenario è generato a caso.</p>`,
        widget: 'regola12',
      },
      {
        id: 'colreg-fanali', title: 'Settori dei fanali',
        html: `<ul>
          <li><b>Testa d'albero</b>: luce bianca verso prua, arco di <b>225°</b>.</li>
          <li><b>Fanali di via</b>: <b>verde a dritta</b>, <b>rosso a sinistra</b>, ciascuno di <b>112,5°</b> da prua fino a poppavia del traverso del proprio lato.</li>
          <li><b>Fanale di poppa</b> (di coronamento): luce bianca di <b>135°</b> verso poppa.</li>
          <li><b>Fanale da rimorchio</b>: luce gialla con lo stesso settore del fanale di poppa (135°), montata sopra di esso.</li>
          <li><b>Luci circolari</b>: visibili a 360°, con colori che dipendono dalla funzione della nave.</li>
        </ul>
        <p><b>Barca a motore</b>: testa d'albero, fanali di via e fanale di poppa. <b>Barca a vela</b> (solo a vela): esclusivamente fanali di via e fanale di poppa.</p>`,
        widget: 'fanali2d',
        parts: ['fanali-via', 'fanale-poppa', 'fanale-testa-albero'],
      },
      {
        id: 'colreg-speciali', title: 'Segnalamenti notturni e diurni delle unità speciali',
        html: `<p>Di notte le unità speciali mostrano combinazioni di luci in verticale; di giorno espongono corpi geometrici neri, i <b>segnali diurni</b>.</p>`,
        widget: 'speciali',
      },
      {
        id: 'colreg-suoni', title: 'Segnali sonori',
        html: `<p>Si fanno con il fischio, con due durate: <b>suono breve</b> (circa 1 secondo) e <b>suono lungo</b> (da 4 a 6 secondi). Dotazione minima: sotto i 12 m un mezzo sonoro efficiente (tromba a gas); sopra i 12 m il fischio omologato; sopra i 20 m anche la campana; sopra i 100 m anche il gong a poppa.</p>
        <p>Premi play per ascoltarli. Le unità all'ancora o incagliate suonano la campana a prua con rulli rapidi di 5 secondi ogni minuto (e il gong a poppa se oltre i 100 m).</p>`,
        widget: 'suoni',
      },
      {
        id: 'colreg-fari', title: 'Miragli, fari e fanali',
        html: `<p>Di giorno il segnalamento usa i <b>miragli</b>, figure geometriche (coni, cilindri, sfere, croci) in cima a boe e pali, secondo il sistema <b>IALA regione A</b>. Di notte si distinguono:</p>
        <ul>
          <li><b>Fari</b>: strutture imponenti su punti cospicui della costa, con portata superiore a 10–15 miglia e luci a lampi (di solito bianche) per l'atterraggio dal largo.</li>
          <li><b>Fanali</b>: strutture minori con portata inferiore a 10 miglia, per ingressi dei porti, testate dei moli e pericoli isolati.</li>
        </ul>
        <p><b>Regola d'ingresso</b>: entrando in un porto o canale (risalendo la corrente, IALA A) il fanale <b>rosso</b> si tiene a <b>sinistra</b> e il <b>verde</b> a <b>dritta</b>.</p>`,
        widget: 'iala',
      },
    ],
  },
  {
    id: 'sicurezza', num: 4, title: 'Sicurezza e dotazioni',
    intro: 'Mayday, Pan Pan e Sécurité, incendi ed estintori, segnali di pericolo, bandiere e dotazioni obbligatorie.',
    sections: [
      {
        id: 'sicurezza-vhf', title: 'Comunicazioni radio d\'emergenza (VHF canale 16)',
        html: `<p>Le comunicazioni di sicurezza seguono una gerarchia rigorosa. Usare il segnale corretto permette alla Guardia Costiera e alle navi vicine di dare la giusta priorità, lasciando libero il <b>canale 16</b> (156,8 MHz) per i messaggi vitali.</p>
        <ul>
          <li><b>MAYDAY</b> (soccorso): solo per un <b>pericolo grave e imminente</b> per la barca o una persona (incendio indomabile, affondamento, uomo a mare in acque gelide, ferito critico). Si preme il tasto rosso <b>DSC Distress</b> per 5 secondi: parte l'allarme digitale con MMSI e coordinate GPS. Subito dopo si chiama in fonia sul canale 16.</li>
          <li><b>PAN PAN</b> (urgenza): messaggi urgenti sulla sicurezza di un'unità o di una persona quando <b>non c'è pericolo immediato</b> di perdita della vita o della nave: avaria totale al motore in mare aperto con meteo calmo, avaria al timone lontano da ostacoli, consulenza medica (C.I.R.M.).</li>
          <li><b>SÉCURITÉ</b> (sicurezza): avvisi importanti per la navigazione o meteo locali: oggetto galleggiante pericoloso (un container alla deriva), faro guasto, burrasca imminente non prevista. Breve annuncio sul 16 e poi trasferimento su un canale di lavoro (es. 06).</li>
        </ul>
        <p>Scrivi il nome della barca e prova a leggere la chiamata ad alta voce.</p>`,
        widget: 'vhf',
      },
      {
        id: 'sicurezza-incendi', title: 'Classi d\'incendio ed estintori',
        html: `<p>L'incendio è il pericolo più temuto in mare: spazi ristretti, carburante e fumi tossici delle resine. Chi avvista fumo deve isolare il locale chiudendo porte e serrande tagliafuoco per togliere ossigeno. Il tipo di estintore dipende dalla classe:</p>`,
        widget: 'incendi',
      },
      {
        id: 'sicurezza-procedure-incendio', title: 'Procedure in caso d\'incendio',
        html: `<p>Se il fumo si sviluppa sottocoperta il comandante fa evacuare i locali e ordina a tutti di indossare i giubbotti di salvataggio.</p>
        <ul>
          <li><b>Sala macchine</b>: chiudere subito le valvole del carburante e spegnere i ventilatori, <b>senza spegnere il motore</b>, così consuma il combustibile rimasto nei condotti.</li>
          <li><b>Incendio indomabile</b>: se il fuoco non si spegne nei primi minuti e compromette lo scafo, allontanarsi dalle altre barche (è vietato entrare in porto con un incendio a bordo), lanciare il <b>Mayday</b> sul 16 e preparare l'abbandono.</li>
          <li><b>Incendio sul ponte</b>: mettere subito la barca con l'incendio <b>sottovento</b>.</li>
        </ul>`,
      },
      {
        id: 'sicurezza-segnali', title: 'Segnali di pericolo internazionali',
        html: `<p>Oltre al Mayday, in caso di pericolo grave si possono usare:</p>
        <ul>
          <li><b>Mezzi pirici</b>: razzi a paracadute a luce rossa, fuochi a mano a luce rossa (bengala), boette fumogene galleggianti arancioni.</li>
          <li><b>Dispositivi elettronici</b>: <b>EPIRB</b> (trasmettitore satellitare di posizione) e <b>SART</b> (transponder radar per la localizzazione a corto raggio), ad attivazione manuale o automatica.</li>
          <li><b>Segnali visivi e acustici</b>: alzare e abbassare lentamente e ripetutamente le braccia tese lateralmente; SOS (· · · — — — · · ·) con il fischio o con una torcia; bandiere del codice <b>N</b> sopra <b>C</b> (November-Charlie).</li>
        </ul>`,
      },
      {
        id: 'sicurezza-codice', title: 'Il codice del diporto: responsabilità del comandante',
        html: `<p>Le dotazioni di sicurezza previste dalla legge sono il <b>minimo legale</b>. Il comandante ha l'obbligo di integrarle in base alle reali condizioni meteo-marine e alla distanza da un porto sicuro, anche con le dotazioni raccomandate. In caso di sinistro, il mancato adeguamento comporta responsabilità civili e penali.</p>`,
      },
      {
        id: 'sicurezza-zattera', title: 'Kit di sopravvivenza della zattera (oltre le 12 miglia)',
        html: `<p>La zattera d'altura contiene un kit stagno per i naufraghi in attesa dei soccorsi:</p>
        <ul>
          <li>razzi a paracadute, fuochi a mano e segnali fumogeni;</li>
          <li>razioni d'acqua potabile con bicchiere graduato e cibo energetico;</li>
          <li>kit di pronto soccorso e compresse contro il mal di mare;</li>
          <li>coltello galleggiante a punta stondata, vicino all'ingresso, per tagliare la barlinea;</li>
          <li>pompa per il gonfiaggio manuale e kit di riparazione;</li>
          <li>torcia stagna con batterie di rispetto, specchio per segnalazioni (eliografo), fischietto;</li>
          <li>ancorotto galleggiante per ridurre la deriva, due pagaie, due spugne, lenze da pesca.</li>
        </ul>`,
      },
      {
        id: 'sicurezza-bandiere', title: 'Bandiere del codice internazionale',
        html: `<p>All'esame è richiesto il riconoscimento immediato delle principali bandiere e degli obblighi di manovra.</p>`,
        widget: 'bandiere',
      },
      {
        id: 'sicurezza-dotazioni', title: 'Dotazioni obbligatorie',
        html: `<p>Scegli la distanza dalla costa per vedere cosa deve esserci a bordo (unità da diporto con o senza marcatura CE).</p>`,
        widget: 'dotazioni',
      },
      {
        id: 'sicurezza-raccomandate', title: 'Dotazioni raccomandate',
        html: `<p>Non obbligatorie per legge, ma il comandante deve valutarle (vedi responsabilità del comandante).</p>`,
        widget: 'raccomandate',
      },
    ],
  },
  {
    id: 'velista', num: 5, title: 'Esperto velista',
    intro: 'Scafo, centro velico e di deriva, anatomia della vela, manovre fisse e correnti, armo, vele speciali e andature.',
    sections: [
      {
        id: 'velista-scafo', title: 'Lo sloop e lo scafo',
        html: `<p>Lo <b>sloop</b> è l'armo moderno standard: un solo albero e due vele principali. La <b>randa</b> è la vela principale, inferita all'albero e tesa in basso dal boma. La vela di prua si chiama <b>fiocco</b> se non supera l'albero, <b>genoa</b> se si sovrappone parzialmente ad esso.</p>
        <ul>
          <li><b>Opera viva</b> (carena): la parte dello scafo immersa, sotto la linea di galleggiamento.</li>
          <li><b>Opera morta</b>: la parte emersa, sopra la linea di galleggiamento.</li>
          <li><b>Masconi</b>: i settori prodieri, destro e sinistro, tra la prua e il traverso. <b>Giardinetti</b>: i settori poppieri tra il traverso e la poppa.</li>
          <li><b>Paratie stagne</b>: dividono verticalmente lo scafo in compartimenti isolati. <b>Sentina</b>: il punto interno più basso, dove si raccolgono i liquidi.</li>
        </ul>`,
        parts: ['opera-viva', 'opera-morta', 'linea-galleggiamento', 'masconi', 'giardinetti', 'traverso', 'paratie', 'sentina', 'randa', 'fiocco', 'genoa'],
      },
      {
        id: 'velista-cv-cd', title: 'Centro velico e centro di deriva',
        html: `<p>Movimento e stabilità di rotta dipendono dall'equilibrio tra due forze: una nell'aria e una nell'acqua.</p>
        <ul>
          <li><b>Centro Velico (CV)</b>: punto di applicazione della spinta aerodinamica delle vele. Non è fisso: si sposta con le scotte, la forma delle vele e i terzaroli. Più si cazza la randa, più il CV va verso poppa; più si apre il fiocco, più va verso prua.</li>
          <li><b>Centro di Deriva (CD)</b>: punto di applicazione della resistenza idrodinamica sull'opera viva (deriva, zavorra, pala del timone). È quasi fisso: si sposta poco solo con l'assetto longitudinale (barca appruata o appoppata) o con lo sbandamento.</li>
        </ul>
        <p><b>Barca orziera</b> (la prua tende a salire verso il vento): il CV è a <b>poppavia</b> del CD. È l'assetto standard e sicuro. Se è troppo orziera (timone duro e frenato) c'è troppa potenza a poppa: si riduce o si lasca la randa, oppure si cazza il fiocco.</p>
        <p><b>Barca poggiera</b> (la prua tende ad allontanarsi dal vento): il CV è a <b>proravia</b> del CD. È instabile e pericolosa col maltempo. Si corregge riducendo il fiocco o cazzando/aumentando la randa per riportare indietro il CV.</p>
        <p>Nel 3D attiva "Mostra Centro Velico e Centro di Deriva" e prova a cambiare rake, terzaroli e vela di prua.</p>`,
        parts: ['centro-velico', 'centro-deriva', 'deriva', 'timone-pala'],
      },
      {
        id: 'velista-anatomia', title: 'Anatomia della vela triangolare',
        html: `<p>La vela è formata da strisce di tessuto chiamate <b>ferzi</b>. La sua geometria si definisce con tre angoli e tre lati:</p>
        <ul>
          <li><b>Angolo di penna</b> (o di capo): in alto, dove si aggancia la drizza.</li>
          <li><b>Angolo di mura</b>: in basso a prua, punto di fissaggio fisso alla barca o all'albero.</li>
          <li><b>Angolo di scotta</b>: in basso a poppa, punto mobile su cui agiscono le scotte.</li>
          <li><b>Inferitura</b>: il lato anteriore (dove entra il vento). <b>Base</b>: il lato inferiore. <b>Balumina</b>: il lato posteriore (da cui esce il vento).</li>
          <li><b>Gerli</b>: cimette tessili per tenere ferma e serrata la randa quando è ammainata o ridotta.</li>
        </ul>`,
        widget: 'vela2d',
        parts: ['angolo-penna', 'angolo-mura', 'angolo-scotta', 'inferitura', 'base', 'balumina', 'ferzi', 'gerli'],
      },
      {
        id: 'velista-correnti', title: 'Manovre correnti e stecche della randa',
        html: `<p><b>Manovre correnti</b>: cime tessili usate per muovere l'armo. Le <b>drizze</b> issano e ammainano le vele; le <b>scotte</b> ne regolano l'angolo rispetto al vento. La scotta della randa è sempre assistita da un <b>paranco</b> che moltiplica la forza del timoniere.</p>
        <p>Le rande moderne hanno le <b>stecche</b>: elementi rigidi in vetroresina o carbonio infilati in tasche orizzontali sulla balumina, che sostengono il profilo allargato e migliorano l'efficienza. Possono essere parziali o <b>full batten</b> (dalla balumina all'albero): queste ultime, con il lazy jack, facilitano un'ammainata ordinata sul boma e sono ideali in crociera.</p>`,
        parts: ['drizza-randa', 'drizza-fiocco', 'scotta-randa', 'scotte-fiocco', 'stecche', 'lazy-jack'],
      },
      {
        id: 'velista-fisse', title: 'Manovre fisse e sartiame',
        html: `<p>Le manovre fisse sostengono l'albero ma sono anche regolatori geometrici: tendendole cambiano la curvatura dell'albero, la sua inclinazione e la catenaria dello strallo, quindi il <b>grasso</b> delle vele.</p>
        <p><b>Rake</b> (inclinazione longitudinale dell'albero), si regola con la lunghezza di strallo e paterazzo:</p>
        <ul>
          <li><b>Albero appoppato</b> (rake positivo): la testa va verso poppa, il CV arretra, la barca diventa più <b>orziera</b> ed efficiente di bolina con vento leggero.</li>
          <li><b>Albero appruato</b> (rake negativo): il CV va avanti, la barca diventa più neutra o <b>poggiera</b>, utile per il controllo nelle portanti e con vento forte.</li>
        </ul>
        <p><b>Paterazzo</b>: collega la testa d'albero alla poppa; è la manovra fissa regolabile più dinamica (paranco o pistone).</p>
        <ul>
          <li><b>Cazzarlo</b>: la testa va verso poppa, l'albero si flette al centro, la randa si <b>smagrisce</b> e la balumina si apre per scaricare il vento forte. Lo strallo si tende, la catenaria si riduce, il fiocco si appiattisce e si stringe di più il vento.</li>
          <li><b>Lascarlo</b>: l'albero torna dritto, lo strallo crea catenaria, randa e fiocco diventano più grassi: massima potenza, per il vento leggero o l'onda morta.</li>
        </ul>
        <p><b>Sartie</b>: cavi laterali in acciaio contro lo sbandamento. Le <b>sartie alte</b> (V1/D3) vanno dalle lande alla testa d'albero o all'ultima crocetta; le <b>sartie basse</b> (D1) al primo ordine di crocette: controllano la pancia dell'albero e, cazzate, contrastano la flessione in avanti quando si cazza il paterazzo.</p>
        <p><b>Crocette</b>: bracci che allargano le sartie riducendo la compressione sull'albero. <b>Comuni</b> (in linea): perpendicolari all'asse, sostengono solo lateralmente. <b>Acquartierate</b>: rivolte verso poppa di 15°–25°; le sartie alte spingono l'albero anche in avanti, creando un <b>pre-bend</b> automatico e tenendo teso lo strallo anche senza agire sul paterazzo (tipico delle barche da crociera moderne).</p>
        <p><b>Strallo di prua</b>: sostiene l'albero verso prua e su di esso si inferisce la vela di prua. Lasco (molta catenaria): fiocco grasso e potente ma si stringe meno. Teso a ferro: fiocco piatto, massime prestazioni di bolina stretta.</p>
        <p>Nel 3D muovi i cursori "Rake" e "Paterazzo" nel pannello "Regola l'armo".</p>`,
        parts: ['albero', 'paterazzo', 'strallo', 'sartie-alte', 'sartie-basse', 'crocette', 'lande'],
      },
      {
        id: 'velista-boma', title: 'Manovre del boma e regolazione di fino',
        html: `<ul>
          <li><b>Amantiglio</b>: cima dalla testa d'albero alla <b>varea</b> (estremità posteriore del boma). Sostiene il boma quando la randa è ammainata o durante la presa dei terzaroli, perché non cada in pozzetto.</li>
          <li><b>Borose</b>: cime circuitate dentro il boma che passano nelle <b>brancarelle</b> (occhielli) della randa: creano un nuovo angolo di scotta più basso e arretrato quando si riduce la vela.</li>
        </ul>
        <p>La scotta da sola non basta: tira il boma in basso (chiude la balumina) e verso il centro (stringe la vela). Per separare le due azioni si usano vang e trasto.</p>
        <ul>
          <li><b>Vang</b> (ritenuta): paranco o pistone che trattiene il boma verso il basso, vincolato alla base dell'albero. Regola il <b>profilo verticale</b> (svergolamento) della randa. Nelle portanti impedisce al boma di impennarsi; cazzandolo si tende la balumina e la randa si appiattisce.</li>
          <li><b>Trasto della randa</b>: rotaia trasversale in pozzetto con un carrello collegato alla scotta. Regola l'<b>angolo di incidenza</b> della randa senza cambiarne forma e tensione di balumina. Di bolina con vento leggero il carrello va <b>sopravento</b> (boma al centro, balumina aperta, vela potente). Con vento forte e troppo sbandamento va <b>sottovento</b>: il boma si allarga, l'incidenza diminuisce e la barca si raddrizza con la vela piatta.</li>
        </ul>`,
        parts: ['amantiglio', 'varea', 'borose', 'terzaroli', 'vang', 'trasto', 'boma'],
      },
      {
        id: 'velista-armo', title: 'Tipologie di armo',
        html: `<ul>
          <li><b>Armo in testa d'albero</b>: lo strallo arriva in cima all'albero. Armo solido; la vela di prua (genoa) è di solito molto grande e genera molta potenza.</li>
          <li><b>Armo frazionato</b> (es. 9/10 o 7/8): lo strallo si attacca più in basso della testa, lasciando libera la parte alta della randa. Cazzando il paterazzo l'albero si flette e smagrisce la randa con vento forte: più stabilità e reattività.</li>
        </ul>
        <p>Nel 3D puoi passare da un armo all'altro nel pannello "Regola l'armo".</p>`,
        parts: ['strallo', 'paterazzo', 'testa-albero'],
      },
      {
        id: 'velista-speciali', title: 'Vele per andature speciali',
        html: `<ul>
          <li><b>Spinnaker</b>: vela simmetrica, leggera e molto panciuta, sostenuta da un'asta orizzontale, il <b>tangone</b>. Per le andature portanti fino al fil di ruota.</li>
          <li><b>Gennaker</b>: vela asimmetrica, tra genoa e spinnaker. Non richiede il tangone, si mura a prua (spesso su un <b>bompresso</b>); ideale per lasco e gran lasco.</li>
          <li><b>Tormentina</b>: piccolo fiocco in tessuto pesante, a colori accesi, per la tempesta: mantiene equilibrio e governo.</li>
          <li><b>Code 0</b>: vela leggera e avvolgibile tra un genoa grande e un gennaker stretto, per i traversi con vento molto leggero.</li>
          <li><b>Trinchetta</b>: vela di prua intermedia su uno strallo interno (strallo di trinchetta), per frazionare la tela di prua quando il vento aumenta.</li>
        </ul>`,
        parts: ['spinnaker', 'tangone', 'gennaker', 'bompresso', 'tormentina'],
      },
      {
        id: 'velista-andature', title: 'Andature e regolazioni',
        html: `<p>Le andature indicano la direzione della barca rispetto alla provenienza del vento. <b>Se si orza si cazzano le scotte; se si poggia si lascano.</b></p>
        <ul>
          <li><b>Angolo morto</b> (prua al vento): settore in cui la barca non può navigare; le vele sventolano senza portanza e si perde abbrivio.</li>
          <li><b>Bolina</b> (stretta e larga, 45°–60°): al limite dell'angolo morto. Si orza fino al limite cazzando le vele finché smettono di fileggiare sul bordo d'attacco. Stringere troppo fa straorzare o perdere velocità fino a fermarsi.</li>
          <li><b>Traverso</b>: vento a 90°. L'andatura più stabile e veloce per uno sloop.</li>
          <li><b>Lasco e gran lasco</b> (100°–150°): si poggia lascando le scotte fino al punto di rifiuto della vela, poi si cazza quel tanto che basta a gonfiarla. Se si poggia troppo il fiocco si sgonfia coperto dalla randa: orzare subito per evitare una strambata involontaria.</li>
          <li><b>Poppa</b> (fil di ruota, 180°): vele spesso a <b>farfalla</b>. È l'andatura con il maggior rischio di strambata accidentale e violenta.</li>
        </ul>`,
        note: 'Negli appunti l\'angolo morto è indicato come circa 45° complessivi (22,5° per lato), ma la bolina parte da 45°. Per una barca da crociera si considera di solito un angolo morto di circa 90° complessivi, cioè circa 45° per lato: è il valore usato nell\'app.',
        widget: 'andature',
      },
    ],
  },
  {
    id: 'conduzione', num: 6, title: 'Conduzione pratica',
    intro: 'Cime d\'ormeggio, protocollo di partenza, effetto evolutivo dell\'elica, gestione delle vele e procedure di emergenza.',
    sections: [
      {
        id: 'conduzione-cime', title: 'Utilizzo delle cime',
        html: `<ul>
          <li><b>Cime di lunga</b>: una a prua e una a poppa, fissate in banchina oltre la prua e oltre la poppa.</li>
          <li><b>Traversini</b>: diagonali o perpendicolari alla murata; impediscono alla barca di allontanarsi lateralmente dalla banchina.</li>
          <li><b>Spring</b> (traversini di ritirata): cime incrociate dalla prua verso poppa in banchina e dalla poppa verso prua. Impediscono i movimenti longitudinali avanti e indietro, compensando moto ondoso e vento.</li>
          <li><b>Trappe</b> (corpi morti): cime affondate collegate a una catena sul fondo del porto. Si recuperano con la sagola guida e tengono la prua ferma e distante dalla banchina negli ormeggi perpendicolari.</li>
        </ul>`,
        widget: 'cime',
        parts: ['bitte'],
      },
      {
        id: 'conduzione-partenza', title: 'Protocollo di partenza',
        html: `<p>Prima di lasciare la banchina si fa una <b>check-list a voce</b>. Spunta le voci come faresti all'esame:</p>`,
        widget: 'checklist',
      },
      {
        id: 'conduzione-elica', title: 'Effetto evolutivo dell\'elica',
        html: `<p>In porto si valutano sempre direzione e intensità del vento e l'<b>effetto evolutivo dell'elica</b>: con un'elica destrorsa, in retromarcia la poppa tende a scadere spontaneamente verso <b>sinistra</b>. L'effetto va sfruttato o compensato col timone.</p>
        <p>Nell'avvicinamento di prua in banchina serve un uomo a prua che faccia da "occhio" e comunichi le distanze residue.</p>`,
        parts: ['elica', 'timone-pala'],
      },
      {
        id: 'conduzione-ormeggi', title: 'Ormeggi e disormeggi',
        html: `<p>Le sequenze passo passo, con lo schema animato, sono nella sezione <a href="#manovre">Manovre</a>:</p>
        <ul>
          <li><a href="#manovra-disormeggio">Disormeggio in uscita valutando il vento</a></li>
          <li><a href="#manovra-ormeggio-inglese">Ormeggio all'inglese (fianco alla banchina)</a></li>
          <li><a href="#manovra-ormeggio-poppa">Ormeggio di poppa tra le trappe</a></li>
          <li><a href="#manovra-disormeggio-vento-banchina">Disormeggio con vento in banchina</a></li>
          <li><a href="#manovra-disormeggio-vento-traverso">Disormeggio con vento al traverso</a></li>
        </ul>
        <p>Nel <a href="#ormeggi">simulatore di ormeggio</a> puoi cambiare il vento e vedere come cambiano posizione di attesa, avvicinamento e ordine delle cime.</p>`,
      },
      {
        id: 'conduzione-vele', title: 'Gestione delle vele e del timone',
        html: `<ul>
          <li><b>Passaggio del timone</b>: chi cede la ruota o la barra comunica quattro dati tassativi: <b>prora bussola</b>, <b>andatura</b>, <b>mure</b> e presenza di <b>acque libere</b>.</li>
          <li><b>Issare le vele</b>: fuori dal porto, motore acceso e <b>prua al vento</b>. Si coordina chi tira la drizza della randa e chi recupera in pozzetto, controllando che le stecche non s'incastrino nei pigri (lazy jack). Poi si va al traverso per aprire il fiocco.</li>
          <li><b>Ammainare le vele</b>: procedura contraria. Prima il fiocco, al traverso o al lasco; poi si accende il motore, si va con la prua al vento e si ammaina la randa.</li>
        </ul>`,
        parts: ['ruota-timone', 'drizza-randa', 'lazy-jack', 'stecche'],
      },
      {
        id: 'conduzione-emergenze', title: 'Manovre a vela ed emergenze',
        html: `<ul>
          <li><a href="#manovra-virata">Virata in prua</a> e <a href="#manovra-strambata">strambata</a>, con i comandi a voce.</li>
          <li><a href="#manovra-terzaroli">Presa dei terzaroli</a>: gli 11 passaggi sulla barca 3D.</li>
          <li>Uomo a mare: <a href="#manovra-mob-motore">recupero a motore</a>, <a href="#manovra-mob-vela">recupero a vela</a> e <a href="#manovra-mob-vele-issate">a motore con le vele issate</a>.</li>
          <li><a href="#manovra-cappa">Mettersi alla cappa</a>.</li>
        </ul>`,
      },
    ],
  },
  {
    id: 'nodi', num: 7, title: 'Nodi',
    intro: 'Gassa d\'amante, margherita, parlato, piano, bandiera, savoia, bozza e nodo di bitta: a cosa servono.',
    sections: [
      { id: 'nodi-gassa', title: 'Gassa d\'amante', kind: 'Asola fissa', html: `<p>Crea un'<b>asola fissa, sicura e che non scorre</b>. Non si stringe mai sotto carico ed è facile da sciogliere anche dopo una forte trazione.</p><p><b>Uso principale</b>: legare le scotte alle bugne (angoli di scotta) di fiocco e genoa, o le cime d'ormeggio a pali e anelli.</p>`, parts: ['angolo-scotta', 'scotte-fiocco'] },
      { id: 'nodi-margherita', title: 'Nodo margherita', kind: 'Accorciare', html: `<p>Serve ad <b>accorciare una cima senza tagliarla</b>. Tiene solo se resta in tensione.</p>` },
      { id: 'nodi-parlato', title: 'Nodo parlato', kind: 'Legare a un palo o cavo', html: `<p>Nodo di <b>rapida esecuzione</b> che tiene solo se in tensione costante, altrimenti tende a mollarsi.</p><p><b>Uso principale</b>: fissare i parabordi alle draglie.</p>`, parts: ['draglie'] },
      { id: 'nodi-piano', title: 'Nodo piano', kind: 'Unire due cime', html: `<p>Unisce cime di <b>uguale materiale e diametro</b>. Tiene bene solo se resta in tensione.</p>` },
      { id: 'nodi-bandiera', title: 'Nodo bandiera', kind: 'Unire due cime', html: `<p>Unisce cime di <b>materiale e diametro diversi</b>.</p>` },
      { id: 'nodi-savoia', title: 'Nodo Savoia', kind: 'Nodo d\'arresto', html: `<p>Il fondamentale <b>nodo d'arresto</b>: impedisce alle manovre correnti di sfilarsi da passacavi e bozzelli. Non danneggia le fibre e si scioglie facilmente.</p><p><b>Uso principale</b>: estremità di scotte e drizze.</p>`, parts: ['scotte-fiocco', 'drizza-randa'] },
      { id: 'nodi-bozza', title: 'Nodo di bozza', kind: 'Mettere in tensione', html: `<p>Serve a mettere in tensione grosse cime d'ormeggio o manovre impossibili da cazzare con i winch.</p>` },
      { id: 'nodi-bitta', title: 'Nodo di bitta', kind: 'Dare volta', html: `<p>Procedura standard per dare volta a una bitta d'ormeggio: <b>un giro completo intorno alla base</b> (giro morto), <b>incroci a "otto"</b> sui corni e una <b>chiave di volta ribaltata</b> (mezzo collo). Si blocca e si sblocca in sicurezza anche sotto forte carico.</p>`, parts: ['bitte'] },
    ],
  },
  {
    id: 'domande', num: 8, title: 'Domande tipiche',
    intro: 'Le domande che fanno all\'esame pratico, con la risposta da dare.',
    sections: [
      { id: 'domande-elenco', title: 'Domande d\'esame', html: `<p>Apri ogni domanda dopo aver provato a rispondere ad alta voce. Puoi allenarti anche con le <a href="#quiz-orale">flashcard dell'orale</a>.</p>`, widget: 'faq' },
    ],
  },
];

export function findSection(id) {
  for (const ch of CHAPTERS) {
    if (ch.id === id) return { chapter: ch, section: null };
    const s = ch.sections.find((x) => x.id === id);
    if (s) return { chapter: ch, section: s };
  }
  return null;
}

