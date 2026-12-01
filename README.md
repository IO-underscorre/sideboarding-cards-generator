# Sideboarding Cards Generator

Il piano di sideboard per ogni matchup, stampato come carta 63×88 mm.

È una web app installabile (PWA) e funziona anche offline. I mazzi restano nel browser di chi la usa (IndexedDB): non c'è nessun server e nessun account. Per spostarli da un dispositivo all'altro si usa **Export / Import backup**, nelle impostazioni (⚙).

La pagina ha tre livelli, dall'alto in basso:

1. **la barra del sito**: nome, Annulla e, separati, ⓘ About & privacy e ⚙ Impostazioni (tema, lingua, installazione, backup di tutti i mazzi);
2. **la barra del mazzo**: quale mazzo si usa, **Edit deck** (nome, bordo, lista) e il menu ⋯ (nuovo mazzo, guida in testo, elimina). Il salvataggio è automatico e non viene segnalato; solo se non riesce, sotto compare un avviso;
3. **il matchup**: a sinistra la carta in anteprima e il foglio di stampa, a destra le schede dei matchup e il loro editor.

## Requisiti

- Node 22 o più recente (sviluppato con Node 26 LTS)

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm install` | installa le dipendenze |
| `npm run dev` | server di sviluppo con hot reload, su http://localhost:5173 |
| `npm run build` | type check + build di produzione in `dist/` |
| `npm run preview` | serve `dist/` su http://localhost:4173; qui, e non in `dev`, il service worker è attivo |
| `npm test` | test unitari (Vitest) |
| `npm run test:e2e` | test end-to-end nel browser (Playwright), sulla build di produzione |
| `npm run typecheck` | controllo dei tipi (vue-tsc) |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run format` / `format:check` | Prettier su `src/` ed `e2e/`: corregge / controlla soltanto |
| `npm run icons` | rigenera icone PWA e favicon da `public/logo.svg` |

## Test

- **Unitari** (`npm test`): dominio, store, renderer, i18n, icone, contrasto dei colori dei temi e guardie di accessibilità, in Node. Stanno nelle cartelle `__tests__/` accanto al codice.
- **End-to-end** (`npm run test:e2e`): in `e2e/`. Fanno il build, lo servono sulla porta 4174 e usano l'app in un browser vero: piani, matchup, annulla, salvataggio dopo un reload e avviso se non riesce, temi, PNG/PDF, backup, funzionamento offline, About & privacy, nessuna richiesta verso altri siti e accessibilità (vedi sotto). In locale usano Edge (già presente su Windows), quindi non c'è nessun browser da scaricare. Se un test fallisce, `npx playwright show-trace <file>` mostra passo per passo cosa è successo.
- **CI** (`.github/workflows/ci.yml`): quando il repository sarà su GitHub, a ogni push su `main` e a ogni pull request esegue typecheck, lint, Prettier, i test unitari, il build e i test end-to-end (con Chromium). Dopo un push su `main` con tutti i controlli superati, pubblica il sito su GitHub Pages (vedi sotto).

## Accessibilità

È un requisito del progetto, non un intervento occasionale: ogni modifica deve rispettare WCAG 2.2 AA, con i criteri AAA raggiungibili senza snaturare il sito. Le regole vincolanti (semantica, tastiera, screen reader, comprensibilità, contrasto e focus, responsive, test) sono in `AGENTS.md`, sezione *Accessibility*, e il modello delle pull request ne ripete la checklist.

Le regressioni le fermano i controlli che girano in locale e nella CI:

- `npm run lint`: `eslint-plugin-vuejs-accessibility` su tutti i template (etichette, clic su elementi non interattivi, ARIA, `tabindex`); vieta anche di importare axe fuori da `e2e/axe.ts` e di restringerne le regole;
- `npm run test:e2e`: ogni test finisce con una scansione axe (regole WCAG A/AA e best practice, nessuna disattivata) dello stato in cui lascia l'app; `e2e/accessibility.spec.ts` controlla ogni stato in entrambi i temi e su telefono, più ciò che axe non vede: dove va il focus, cosa sentono gli screen reader, la modalità a contrasto elevato, il reflow a 320 px, la spaziatura del testo e la dimensione dei target;
- `npm test`: i contrasti dei colori dei temi (`src/styles/__tests__/tokens.spec.ts`) e alcune guardie statiche (`src/__tests__/accessibility.spec.ts`: lingua, zoom, outline del focus, movimento ridotto).

In `docs/accessibility/` ci sono l'audit, il report delle correzioni e, nel `README.md` della cartella, il registro delle eccezioni accettate e le verifiche manuali da fare prima di pubblicare.

## Pubblicazione

Il sito sta su **GitHub Pages** e si pubblica da solo: il job `deploy` della CI, dopo ogni push su `main` che passa i controlli, fa il build e lo carica. La prima volta:

1. rendi pubblico il repository (con il piano gratuito di GitHub, Pages funziona solo sui repository pubblici);
2. in **Settings → Pages**, alla voce *Source*, scegli **GitHub Actions**;
3. fai un push su `main`. Il sito è su `https://<utente>.github.io/sideboarding-cards-generator/`.

Il job fa il build con `BASE_PATH=/<nome del repository>/`, perché un sito di progetto sta in quella sottocartella. Con un dominio tuo il sito sta alla radice: in quel caso togli `BASE_PATH` dal job.

`dist/` resta comunque un sito statico, che si può pubblicare anche altrove. Se il sito non sta alla radice del dominio, indica il percorso al momento del build:

```sh
BASE_PATH=/sideboarding-cards-generator/ npm run build
```

Su Windows con PowerShell: `$env:BASE_PATH='/sideboarding-cards-generator/'; npm run build`.

Il service worker richiede HTTPS, oppure `localhost`.

Il build mette in `dist/` anche `licenses.txt`, con il testo completo delle licenze di tutte le dipendenze incluse nel bundle: i crediti di About & privacy lo linkano.

L'informativa privacy dice che il sito è ospitato su GitHub Pages. Se lo pubblichi altrove, aggiorna `about.privacy.hosting` in `src/i18n/locales/en.ts` (vedi sotto).

## Note legali

- **Licenza.** Il codice è sotto licenza MIT (`LICENSE`). La licenza non copre ciò che appartiene a Wizards of the Coast: Magic: The Gathering e i nomi delle carte, anche quelli del mazzo di esempio. Font e icone hanno le loro licenze (SIL Open Font License, Apache 2.0).
- **Fan Content.** Il sito è Fan Content non ufficiale secondo la [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy) di Wizards: deve restare gratuito (pubblicità e donazioni sono ammesse se non limitano l'accesso) e mostrare la nota che chiede, parola per parola: sta in About & privacy (`about.unofficial.notice`). Non usa simboli di mana ufficiali, loghi, simboli delle espansioni, il font Beleren né illustrazioni ufficiali, e deve continuare così.
- **About & privacy** (`components/app/AboutDialog.vue`) si apre dal pulsante ⓘ nella barra del sito, e anche da un indirizzo che finisce con `#about` o `#privacy`: l'informativa si può linkare da fuori come `<indirizzo del sito>/#privacy`.
- **Informativa privacy.** Elenca cosa resta nel browser e dice che nessun dato esce da lì. Se aggiungi un nuovo dato salvato, una richiesta verso un altro sito (API, CDN, web font, statistiche) o cambi hosting, aggiorna il testo (`about.privacy`) e `PRIVACY_UPDATED` in `src/site.ts`. `e2e/about.spec.ts` fallisce se l'app contatta un sito diverso dal proprio.
- Nome, email di contatto e indirizzo del repository stanno in `src/site.ts`.

## Struttura

```
src/
  domain/       logica pura, senza Vue né DOM: tipi, parser delle liste, backup, guida in testo
  render/       disegno della carta su canvas (in mm): cornici e motivi, impaginazione del
                testo, PDF A4, export
  services/     IndexedDB, immagini delle carte, download, ridimensionamento delle immagini
  stores/       store Pinia dei mazzi, cronologia per l'annulla, salvataggio automatico
  i18n/         setup di vue-i18n, lingue supportate, file dei testi, glossario (README)
  composables/  export e backup, tema, toast, scorciatoie, installazione, testi della carta,
                annunci per gli screen reader
  components/   app/ (barra del sito, impostazioni, About & privacy), deck/ (barra e finestra
                del mazzo), matchup/, mat/ (anteprima e foglio di stampa), ui/ (pezzi riusabili)
  styles/       variabili dei colori (temi) e stili condivisi
  assets/icons/ icone Material Symbols in SVG (vedi il README della cartella)
  site.ts       chi gestisce il sito, contatto e link di About & privacy
```

Fuori da `src/`: `e2e/` (test end-to-end), `public/` (logo e icone), i file di configurazione nella radice.

Come girano i dati:

- `main.ts` chiama `store.load()`, che carica i mazzi salvati (o il mazzo di esempio al primo avvio), e poi avvia il salvataggio automatico.
- Ogni modifica passa da `mutate()` nello store, che salva uno snapshot per l'annulla (`stores/history.ts`). Le azioni su un matchup ricevono il suo id e non usano quello selezionato: una modifica che arriva in ritardo, come un'immagine da ridimensionare, finisce sulla carta giusta.
- `stores/autosave.ts` salva su IndexedDB 400 ms dopo l'ultima modifica, e subito quando la pagina viene chiusa o messa in background.
- Le immagini stanno in `services/arts.ts`, per id. Il renderer tiene solo la cache delle immagini già decodificate.
- Le carte si ridisegnano da sole (`CardCanvas.vue`) quando cambia qualcosa che mostrano.

## Temi e colori

Ci sono un tema chiaro e uno scuro. Il selettore, nelle impostazioni (⚙ in alto a destra), ha tre posizioni: **automatico** (predefinito, segue il sistema o il browser), **chiaro** e **scuro**. La scelta resta salvata nel browser.

La palette riprende Magic, ammodernata: pergamena e bronzo nel tema chiaro, carbone caldo e oro nel tema scuro. I due temi usano la stessa famiglia di neutri caldi, e il tema cambia tutta la pagina, tappetino compreso. L'oro, quello delle rare e delle cornici multicolore, è l'unico colore d'accento: azioni principali, focus e ciò che è selezionato. IN e OUT hanno il verde e il rosso del mana. Tutti i testi raggiungono il contrasto WCAG AA (4,5:1); il testo principale e quello secondario (`--ink`, `--mute`) arrivano ad AAA (7:1) sul banco, nei campi e sui controlli; i bordi dei campi (`--line-field`) arrivano a 3:1. Chi chiede più contrasto al sistema (`prefers-contrast: more`) ottiene linee e testo secondario più marcati; in modalità a contrasto elevato di Windows gli stati selezionati usano i colori di sistema.

Tutti i colori dell'interfaccia sono variabili CSS in `src/styles/tokens.css`. Ogni variabile ha il valore per il tema chiaro e quello per lo scuro, per esempio `--bg: light-dark(#f8f5ef, #1b1915)`. Il tema forzato imposta `data-theme` su `<html>`, che diventa `color-scheme`, e dà il suo colore alla barra del browser (`theme-color`).

Le superfici, dalla più profonda: il tappetino (`--mat`), il banco dell'editor (`--bg`), i campi (`--field`) e i controlli (`--control`). Toast e banner usano le variabili `--inverse-*`, cioè i colori dell'altro tema, così si staccano su entrambi. Le carte disegnate hanno colori propri (`src/domain/colors.ts`), che non cambiano col tema perché vanno stampate.

Da 900 px in su le due barre restano in cima alla finestra, e anteprima ed editor scorrono ciascuno per conto suo, così la carta resta sempre in vista. Sotto i 900 px tutto si impila e il foglio di stampa passa dopo l'editor, così su telefono si arriva subito a modificare.

## La carta

Ha le misure di una carta Magic, prese dalle scansioni: 63×88 mm, angoli da 2,9 mm e un bordo (nero, bianco o argento, a scelta per mazzo) largo 2,46 mm. Come su Magic, verso il fondo la cornice si stringe e il bordo sale ai lati, fino al riquadro del testo; sotto, il bordo è alto 6,3 mm e contiene il footer in due righe, in un colore che si legge su quel bordo: a sinistra il numero della carta nel mazzo (01/04, al posto del numero di collezione) e il nome del mazzo, a destra la data dell'ultima modifica.

La cornice prende i colori dell'avversario: uno, due affiancati (come le carte ibride, con una sfumatura solo al centro), oro da tre colori in su, grigio senza colori. I colori seguono l'ordine dei simboli di mana di Magic, per esempio R W per Boros. Ogni cornice ha un motivo disegnato dal codice (`src/render/texture.ts`), uguale su ogni carta e a ogni risoluzione: raggi di luce per il bianco, bolle per il blu, fumo per il nero, crepe e braci per il rosso, foglie per il verde, filigrana per l'oro, metallo spazzolato per l'incolore.

Il sottotitolo sta in una targhetta appesa sotto il titolo, in corsivo e centrato, come sulle carte showcase; se c'è un'illustrazione, la targhetta le si appoggia sopra. Sottotitolo e note si tolgono dalla carta, matchup per matchup, con l'interruttore **On the card** accanto al campo, e il piano prende il loro spazio: le note restano comunque nell'app e nella guida in testo. Barre e riquadri hanno un bordo pieno nei colori della cornice e un fondo chiaro, così il testo resta leggibile in ogni colore: `src/domain/__tests__/colors.spec.ts` controlla il contrasto (WCAG AA) del testo su ogni fondo e del footer su ogni bordo. Le palette stanno in `src/domain/colors.ts`.

## Lingue

L'app è in inglese, tedesco, spagnolo, francese, italiano e portoghese brasiliano: cinque delle lingue in cui è stampato Magic, tutte in alfabeto latino come i font della carta. Al primo avvio prende la lingua del browser, o un'altra variante della stessa (`pt-PT` diventa `pt-BR`), altrimenti l'inglese; la scelta fatta nelle impostazioni vince e resta salvata. Le lingue diverse dall'inglese vengono scaricate solo se usate.

Le traduzioni sono scritte per chi gioca a Magic, con le parole che usa la community di ogni lingua: le regole sono in `AGENTS.md`, sezione *Translations*, e il glossario per lingua in `src/i18n/README.md`. I nomi delle carte, dei mazzi e degli archetipi non si traducono, e la nota Fan Content di Wizards resta in inglese in tutte le lingue.

### Aggiungere una lingua

1. Copia `src/i18n/locales/en.ts` in `src/i18n/locales/<codice>.ts` e traduci i testi. Tipizza l'oggetto come `MessageSchema` (da `../schema`), così TypeScript segnala le chiavi mancanti.
2. Aggiungi `{ code: '<codice>', name: '<nome nella lingua>' }` a `SUPPORTED_LOCALES` in `src/i18n/locales.ts`, in ordine alfabetico.
3. Aggiungi i testi a `MESSAGES` in `e2e/fixtures.ts`: i test end-to-end controllano così anche la nuova lingua (axe, 320 px, spaziatura del testo).

Il test `src/i18n/__tests__/locales.spec.ts` fallisce se manca una chiave, se un testo è vuoto o se perde un segnaposto (`{name}`) o una forma plurale. Giapponese, cinese, coreano e russo richiedono anche font propri: vedi `src/i18n/README.md`.

I test end-to-end girano con il browser in inglese (`locale` in `playwright.config.ts`), qualunque sia la lingua del sistema; quelli delle lingue impostano la propria.

Nel codice usa `useTranslation()` (da `@/i18n/useTranslation`) e non `useI18n()`: è lo stesso `t`, ma una chiave scritta male diventa un errore di compilazione.

## Dati dalla versione precedente

I backup esportati dalla versione originale a file singolo (formato `v1`) si importano senza modifiche: nella vecchia app si usa **Esporta backup**, in questa **Import backup**.
