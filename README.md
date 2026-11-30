# Sideboard Cards

Il piano di sideboard per ogni matchup, stampato come carta 63×88 mm.

È una web app installabile (PWA) e funziona anche offline. I mazzi restano nel browser di chi la usa (IndexedDB): non c'è nessun server e nessun account. Per spostarli da un dispositivo all'altro si usa **Export / Import backup**.

## Requisiti

- Node 22 o più recente (sviluppato con Node 26 LTS)

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm install` | installa le dipendenze |
| `npm run dev` | server di sviluppo con hot reload |
| `npm run build` | type check + build di produzione in `dist/` |
| `npm run preview` | serve `dist/` in locale (qui il service worker è attivo) |
| `npm test` | test unitari (Vitest) |
| `npm run typecheck` | controllo dei tipi (vue-tsc) |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run format` | Prettier su `src/` |
| `npm run icons` | rigenera icone PWA e favicon da `public/logo.svg` |

## Pubblicazione

`dist/` è un sito statico e si può pubblicare ovunque: GitHub Pages, Netlify, Cloudflare Pages o un qualsiasi web server.

Se il sito non sta alla radice del dominio, indica il percorso al momento del build:

```sh
BASE_PATH=/sideboard-card/ npm run build
```

Su Windows con PowerShell: `$env:BASE_PATH='/sideboard-card/'; npm run build`.

Il service worker richiede HTTPS, oppure `localhost`.

## Struttura

```
src/
  domain/       logica pura, senza Vue né DOM: tipi, parser delle liste, backup, guida in testo
  render/       disegno della carta su canvas (in mm), impaginazione del testo, PDF A4, export
  services/     IndexedDB, immagini delle carte, download, ridimensionamento delle immagini
  stores/       store Pinia dei mazzi, cronologia per l'annulla, salvataggio automatico
  i18n/         setup di vue-i18n, lingue supportate, file dei testi
  composables/  export e backup, tema, toast, scorciatoie, installazione, testi della carta
  components/   mat/ (anteprima e foglio di stampa), deck/, matchup/, ui/
  styles/       variabili dei colori (temi) e stili condivisi
  assets/icons/ icone Material Symbols in SVG (vedi il README della cartella)
```

Come girano i dati:

- `main.ts` chiama `store.load()`, che carica i mazzi salvati (o il mazzo di esempio al primo avvio), e poi avvia il salvataggio automatico.
- Ogni modifica passa da `mutate()` nello store, che salva uno snapshot per l'annulla (`stores/history.ts`). Le azioni su un matchup ricevono il suo id e non usano quello selezionato: una modifica che arriva in ritardo, come un'immagine da ridimensionare, finisce sulla carta giusta.
- `stores/autosave.ts` salva su IndexedDB 400 ms dopo l'ultima modifica, e subito quando la pagina viene chiusa o messa in background.
- Le immagini stanno in `services/arts.ts`, per id. Il renderer tiene solo la cache delle immagini già decodificate.
- Le carte si ridisegnano da sole (`CardCanvas.vue`) quando cambia qualcosa che mostrano.

## Temi e colori

Ci sono un tema chiaro e uno scuro. Il selettore in alto a sinistra ha tre posizioni: **automatico** (predefinito, segue il sistema o il browser), **chiaro** e **scuro**. La scelta resta salvata nel browser.

Tutti i colori dell'interfaccia sono variabili CSS in `src/styles/tokens.css`. Ogni variabile ha il valore per il tema chiaro e quello per lo scuro: `--bg: light-dark(#ffffff, #131419)`. Il tema forzato imposta `data-theme` su `<html>`, che diventa `color-scheme`. Il tavolo a sinistra (variabili `--dark-*`) resta scuro in entrambi i temi. Le carte disegnate hanno colori propri, perché vanno stampate.

## Aggiungere una lingua

1. Copia `src/i18n/locales/en.ts` in `src/i18n/locales/<codice>.ts` e traduci i testi. Tipizza l'oggetto come `MessageSchema` (da `../schema`), così TypeScript segnala le chiavi mancanti.
2. Aggiungi `{ code: '<codice>', name: '<nome nella lingua>' }` a `SUPPORTED_LOCALES` in `src/i18n/locales.ts`.

Il selettore della lingua compare da solo quando c'è più di una lingua. Le lingue diverse dall'inglese vengono caricate solo se scelte. Il test `src/i18n/__tests__/locales.spec.ts` fallisce se manca una chiave o se un testo è vuoto.

Nel codice usa `useTranslation()` (da `@/i18n/useTranslation`) e non `useI18n()`: è lo stesso `t`, ma una chiave scritta male diventa un errore di compilazione.

## Dati dalla versione precedente

I backup esportati dalla versione originale a file singolo (formato `v1`) si importano senza modifiche: nella vecchia app si usa **Esporta backup**, in questa **Import backup**.
