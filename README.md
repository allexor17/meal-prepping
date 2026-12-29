# Housekeeping like a pro

Sito con le app di casa, pubblicato con GitHub Pages su https://allexor17.github.io/meal-prepping/. File statici, nessuna build (`.nojekyll` disattiva Jekyll).

- `/` · pagina iniziale con i collegamenti alle app (`index.html`)
- `/mealprep/` · **Schiscia**, l'app di meal prep (cartella `mealprep/`)
- `/lavatrice/` · **Oblò**, l'app per il bucato (sottomodulo dal repository allexor17/Oblo)

I dati delle app restano nel browser del telefono (localStorage), legati all'indirizzo allexor17.github.io: rinominare il repository cambia il percorso ma non cancella i dati.

## Schiscia (cartella `mealprep/`)

App di meal prep (PWA), personalizzabile: chi la apre per la prima volta fa un questionario e l'app si adatta a lui. Si condivide mandando il link: ogni persona ha il suo profilo e i suoi dati, salvati solo sul suo telefono.

- `mealprep/index.html` · struttura delle schermate (compresi il questionario e il profilo)
- `style.css` · stile (Libre Baskerville per i titoli, Lato per il testo)
- `data.js` · ricettario (pasti, cereali, sughi, fermentati, dolci) con le etichette per la personalizzazione (`META`: carboidrati, difficoltà, buona fredda, termos, friggitrice ad aria, utensili che cambiano i tempi), frutta di stagione, colazioni e spuntini, mappa delle piante
- `prices.js` · prezzi Coop stimati
- `profile.js` · il profilo: diete, allergie, gusti, quantità, utensili, abilità e tempo; quali ricette vanno bene (`whyNot`), quanto grandi fare le porzioni (`portionFactors`), tempi con gli utensili (`effTimes`), diagnosi quando le ricette sono poche, sblocchi con gli utensili nuovi, questionario e schermata Profilo
- `disegni.js` · illustrazioni: sceglie il disegno di ogni ingrediente dal nome, compone il piatto delle ricette nuove, stima fibre e grassi; `disegni-indice.js` è generato
- `img/` · le illustrazioni: `ingredienti.webp` (tavola unica) e `p/<ricetta>.webp`. Si rifanno con `strumenti/genera.js` (vedi sotto)
- `nutri.js` · valori degli ingredienti: calcola calorie, proteine e carboidrati di una ricetta e legge una ricetta incollata come testo
- `duo.js` · la cucina per due: profilo dell'altra persona, chi mangia cosa, generatore a due, settimana in corso e settimana prossima
- `app.js` · stato e salvataggio, calcoli per persona, generatore per una persona, ricette, Casa (inventario con scadenze e priorità, sughi da freezer, fermentati), dolci
- `week.js` · schermate Settimana e Spesa, modifica di un pasto con le alternative
- `cucina.js` · piano della domenica a due o quattro mani, porzioni nei contenitori, cucina guidata con i timer
- `oggi.js` · schermata Oggi, consigli del periodo, voti ai piatti, profilo dell'altra persona, settimana condivisa con un link, esportazione nel calendario
- `extras.js` · guida frigo, illustrazioni e avvio (questionario per chi è nuovo)
- `mealprep/sw.js` · funzionamento offline (cambiare VERSION a ogni aggiornamento; cache `schiscia-*`)

Illustrazioni (cartella `strumenti/`, non serve all'app per funzionare): `arte.js` disegna gli ingredienti, `piatti.js` dipinge i piatti a partire dal campo `draw` di ogni ricetta in `data.js`, `colazioni.js` descrive colazioni e spuntini, `icona.js` fa l'icona. Dopo aver aggiunto una ricetta a `data.js`: `node strumenti/genera.js` (serve Playwright). Le ricette aggiunte dall'app non hanno un disegno loro: mostrano i loro ingredienti su un piatto, oppure la foto scattata.

Come funziona la personalizzazione:

- **Filtri per ricetta**: dieta (onnivora, pescetariana, vegetariana, vegana), allergie e intolleranze, cibi esclusi, piccante, utensili indispensabili (forno o friggitrice, fornelli, bilancia per i fermentati), livello in cucina. Le categorie si riconoscono dal nome degli ingredienti, quindi valgono anche per le ricette nuove.
- **Vincoli per giornata**: calorie, proteine e, per low carb e chetogenica, carboidrati.
- **Porzioni a blocchi**: piatto principale e cereale si scalano separatamente per arrivare insieme a calorie e proteine del profilo; spesa e ricette mostrano le quantità già adattate.
- **Lucchetto**: un pasto già cucinato resta fisso quando si rigenera o si cambia il profilo. Cambiando il profilo, i pasti che non vanno più bene vengono segnalati e si rifanno con un tocco.

Come funziona la cucina per due (`S.partner`):

- **Base e contorno in comune**, piatto principale uguale quando va bene a entrambi. Nei pasti "a bivio" il piatto principale è diverso: il generatore mette il pesce di una persona e la carne dell'altra negli stessi pasti, per cucinare meno cose.
- **Carne**: solo per chi la mangia, con un tetto settimanale (di partenza 2 pasti, 1 di carne rossa) che si cambia nel profilo.
- **Porzioni** calcolate per ciascuno; presenze pasto per pasto (chi mangia a casa).
- `S.partner.from` è il lunedì da cui si cucina in due: le settimane precedenti restano per una persona. `S.alt` contiene l'altra settimana (in corso o prossima).
- Il link della settimana contiene menu, porzioni e spesa. Non contiene integratori, peso, allergie e foto. I due telefoni non si sincronizzano: dopo una modifica si rimanda il link.

Chi usava l'app prima dei profili riceve un profilo uguale alle regole di allora: pescetariana, 1800 kcal e 80–100 g di proteine al giorno, niente piccante, 30 piante a settimana, un fermentato al giorno, pesce azzurro almeno una volta. La versione di prima è salvata nel branch `versione-originale`; quella per una sola persona, prima della cucina per due, nel branch `versione-singola`; quella per due con la grafica azzurra nel branch `versione-azzurra`.

## Oblò (cartella `lavatrice/`)

Oblò vive nel suo repository, [allexor17/Oblo](https://github.com/allexor17/Oblo), ed è collegata qui come sottomodulo git nella cartella `lavatrice/`. GitHub Pages scarica da solo i sottomoduli pubblici a ogni pubblicazione.

Per pubblicare una nuova versione di Oblò: push sul repository Oblo, poi qui `git submodule update --remote lavatrice`, commit e push.
