# Vela Pratica

App web per preparare l'**esame pratico della patente nautica a vela**, costruita a partire dagli appunti *Preparazione Esame Pratico Vela*.

## Cosa contiene

- **Barca 3D** – uno sloop da crociera di circa 10 m, modellato in 3D parte per parte (76 voci).
  - **Esplora**: clicca una parte per leggere cos'è e cosa sapere all'esame; indice ricercabile, etichette, livelli (scafo, interni, appendici, armo, manovre correnti, vele, fanali), sezione longitudinale e trasversale dello scafo, raggi X, vista esplosa, mare trasparente per vedere l'opera viva.
  - **Regola l'armo**: frazionato o in testa d'albero; fiocco, genoa, tormentina, gennaker o spinnaker; rake, paterazzo (flessione dell'albero e catenaria dello strallo), vang, terzaroli; Centro Velico e Centro di Deriva con la tendenza orziera/poggiera.
  - **Vento**: scegli la direzione del vento e guarda andatura, mure, vento apparente, regolazione delle vele e sbandamento.
  - **Notte**: fanali di via, di poppa, di testa d'albero e di fonda con i settori reali; giri attorno alla barca e vedi quali luci restano visibili.
  - **Quiz "Trova la parte"**: ti viene detto un nome, clicchi la parte sulla barca.
- **Teoria** – gli 8 capitoli degli appunti con schemi interattivi: rosa dei venti, triangolo del vento apparente, Buys Ballot, brezze, scale Beaufort e Douglas, ortodromia e lossodromia, barbule, gerarchia delle precedenze, Regola 12 con scenari casuali, settori dei fanali, unità speciali (luci e segnali diurni), segnali sonori da ascoltare, chiamate VHF (Mayday, Pan Pan, Sécurité), estintori, bandiere, dotazioni obbligatorie per distanza dalla costa, cime d'ormeggio, nodi e domande tipiche.
- **Manovre** – 14 sequenze passo passo: terzaroli, issare e ammainare (sulla barca 3D); virata, strambata, cappa, tre recuperi dell'uomo a mare, disormeggi e ormeggi (schemi animati visti dall'alto). Ogni manovra ha l'esercizio "rimetti in ordine".
- **Ormeggi (simulatore)** – ormeggio all'inglese, di poppa e di prua. Scegli da dove arriva il vento (quadrante trascinabile, preset o casuale) e l'intensità: il simulatore calcola la manovra corretta e la anima vista dall'alto, dalla preparazione alla posizione di attesa con la prua al vento, all'ingresso mirando sopravento, al colpo di motore per fermarsi e all'ordine delle cime. Il vento si può cambiare anche a metà manovra: la barca si riposiziona per la nuova situazione. Mostra anche dove si finirebbe senza correggere lo scarroccio e l'effetto evolutivo dell'elica.
- **Nomenclatura** – cinque tavole disegnate (scafo e zone, albero e manovre fisse, manovre correnti, anatomia delle vele, coperta e fanali) con 86 voci: il disegno sta accanto all'elenco dei nomi, scegli un nome e tocchi il punto giusto (o il contrario). Modalità studio con tutti i nomi e la spiegazione. Lo stesso esercizio c'è sulla barca 3D ("Etichetta tutta la barca"), dove le etichette restano sulla barca man mano che le trovi.
- **Allenati** – 169 domande a scelta multipla, quiz su suoni, luci, bandiere e precedenze generati a caso, flashcard per l'orale e ripasso degli errori. I progressi restano salvati nel browser (localStorage).

## Avvio in locale

È un sito statico senza passaggi di build: basta servire la cartella con un qualsiasi server web (i moduli JavaScript non funzionano aprendo il file con doppio clic).

```bash
python3 -m http.server 8000
# poi apri http://localhost:8000
```

## Pubblicazione su GitHub Pages

Nelle impostazioni del repository: **Settings → Pages → Build and deployment → Deploy from a branch**, scegli il branch e la cartella `/ (root)`.

## Struttura

```
index.html            pagina unica con router su hash (#barca, #teoria-…, #manovra-…, #ormeggio-…, #quiz-…)
css/style.css         stile e temi chiaro/scuro
js/main.js            router e tema
js/three/boat.js      modello 3D procedurale della barca (scafo, appendici, armo, vele)
js/three/viewer.js    scena, camera, selezione, etichette, sezioni, modalità vento e notte
js/sailing.js         andature, mure, vento apparente e regolazioni indicative
js/sim/ormeggi.js     pianificatore delle manovre di ormeggio in funzione del vento
js/data/              parti della barca, teoria, domande, manovre, segnali e tabelle
js/widgets/           schemi interattivi della teoria e sintesi audio dei segnali sonori
js/views/             pagine Barca 3D, Teoria, Manovre, Ormeggi, Allenati, Nomenclatura
js/data/tavole.js     disegni delle tavole di nomenclatura con i punti da riconoscere
vendor/               three.js r170 e OrbitControls (licenza MIT)
```

## Note sui contenuti

Durante la trascrizione degli appunti sono emerse alcune imprecisioni, segnalate nell'app con un riquadro "Nota sugli appunti":

- **Scala Douglas**: negli appunti i nomi degli stati 2–5 sono spostati di un grado. Le altezze sono corrette; l'app usa i nomi ufficiali (3 mosso, 4 molto mosso, 5 agitato).
- **Buys Ballot**: le ore sono giuste (alta a ore 10, bassa a ore 4 con la faccia al vento), ma le descrizioni tra parentesi sono invertite: ore 10 è *avanti a sinistra*, ore 4 *dietro a destra*.
- **Angolo morto**: negli appunti è di 45° complessivi, ma la bolina parte da 45°. L'app usa circa 45° per lato.
- **Titanic**: la risposta negli appunti era incompleta ed è stata completata con la spiegazione abituale.

Velocità, angoli di regolazione e posizione del Centro di Deriva nel 3D sono indicativi e servono a mostrare i concetti.
