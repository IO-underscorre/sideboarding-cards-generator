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
  services/     IndexedDB, download, ridimensionamento delle immagini
  stores/       store Pinia: mazzi, selezione, annulla, salvataggio automatico
  i18n/         setup di vue-i18n, lingue supportate, file dei testi
  composables/  toast, scorciatoie da tastiera, installazione, testi della carta
  components/   mat/ (anteprima e foglio di stampa), deck/, matchup/, ui/
  styles/       token di colore e stili condivisi
```

Come girano i dati: ogni modifica passa da `mutate()` nello store, che salva uno snapshot per l'annulla. Un `watch` salva su IndexedDB 400 ms dopo l'ultima modifica. Le carte si ridisegnano da sole (`CardCanvas.vue`) quando cambia qualcosa che mostrano.

## Aggiungere una lingua

1. Copia `src/i18n/locales/en.ts` in `src/i18n/locales/<codice>.ts` e traduci i testi. Tipizza l'oggetto come `MessageSchema` (da `../schema`), così TypeScript segnala le chiavi mancanti.
2. Aggiungi `{ code: '<codice>', name: '<nome nella lingua>' }` a `SUPPORTED_LOCALES` in `src/i18n/locales.ts`.

Il selettore della lingua compare da solo quando c'è più di una lingua. Le lingue diverse dall'inglese vengono caricate solo se scelte. Il test `src/i18n/__tests__/locales.spec.ts` fallisce se manca una chiave o se un testo è vuoto.

Nel codice usa `useTranslation()` (da `@/i18n/useTranslation`) e non `useI18n()`: è lo stesso `t`, ma una chiave scritta male diventa un errore di compilazione.

## Dati dalla versione precedente

I backup esportati dalla versione originale (formato `v1`) si importano senza modifiche. Se la vecchia app girava sullo stesso dominio, al primo avvio i dati nel `localStorage` vengono migrati in automatico.
