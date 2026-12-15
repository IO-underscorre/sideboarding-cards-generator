# Architecture

How the code is laid out and how data moves through it: a map for finding where a change goes. What
one function or type does, and why, is in its JSDoc; how the site and the card look is in
[`DESIGN.md`](DESIGN.md); the rules for changing the code are in
[`CONTRIBUTING.md`](CONTRIBUTING.md).

## Overview

A static single-page app in Vue 3 and TypeScript, built by Vite: no server, no account, no request
to other sites. Decks are kept in the browser (IndexedDB). Cards are drawn on canvases by the app's
own code, in mm, and the PDF is written by its own code too. A service worker makes the site
installable and lets it work offline. At run time it needs only Vue, Pinia, vue-i18n, idb-keyval and
the fonts, which ship with the site (Fontsource).

## Code map

```
src/
  main.ts       start-up
  domain/       pure logic, no Vue or DOM: types, deck list parser, two-faced cards, backup,
                text guide, the sample deck, the card's colours
  render/       drawing the card on a canvas (in mm): frames and patterns, text layout,
                paper sizes, page planning, the PDF and its preview, export
  services/     IndexedDB, card images, downloads, image resizing
  stores/       Pinia deck store, undo history, autosave
  i18n/         vue-i18n setup, supported languages, message files, glossary (README)
  composables/  export and backup, theme, toasts, shortcuts, install, card text,
                screen reader announcements
  components/   app/ (site bar, settings, About & privacy), deck/ (deck bar and dialog),
                matchup/, mat/ (preview and print sheet), ui/ (reusable pieces)
  styles/       colour variables (themes) and shared styles
  assets/icons/ Material Symbols icons as SVG (see the folder's README)
  site.ts       who runs the site, contact and About & privacy links
```

Outside `src/`: `e2e/` (end-to-end tests, see [`TESTING.md`](TESTING.md)), `public/` (logo and
icons), `scripts/` (tools run by hand: `doc-images.ts` makes the pictures of the documents),
`.github/` (CI, the pull request template, the pictures of the documents in `images/`),
`index.html`, and the configuration files at the root.

Dependencies go one way. `domain/` imports nothing else of the app; `render/` and `services/` build
on it; `stores/` on those and `i18n/`; composables and components on all of them. Keeping `domain/`
free of Vue and the DOM is what lets its unit tests run in Node.

## Start-up

1. `index.html` applies a theme chosen in Settings before the first paint, so the other theme never
   flashes by.
2. `main.ts` picks the language and loads its messages first: the sample deck and default names are
   created in it.
3. It creates the app with Pinia and vue-i18n, and starts loading the card fonts.
4. `store.load()` loads the saved decks, or the sample deck on first run, before the app is mounted,
   so the sample never flashes by. Then autosave starts and the app is mounted.

## Decks and matchups

The types are in `src/domain/types.ts`. A deck has a name, its list (as pasted), a border colour and
its matchups, in order. A matchup has the opponent's name and colours, a subtitle, the plan (cards
coming in and going out), notes, an image, and whether subtitle and notes go on the card.

- **Two-faced cards** are two adjacent matchups: the first face carries the layout (`pair`: split or
  double-faced), the second is simply the next matchup. Everything that needs to know which matchups
  share a card asks `src/domain/pairs.ts`.
- **Deck lists**, as exported by Arena and MTGO, are read by `parseDeckList` in
  `src/domain/decklist.ts`; the plan's cards are picked from them.
- **Whatever comes from outside**, saved state and backup files alike, goes through `normalizeDeck`
  (`src/domain/normalize.ts`), which drops unknown fields, fills in missing ones and caps lengths,
  so the rest of the code can trust the data.
- **Backups** (`src/domain/backup.ts`) are JSON files. The app writes version 2 and reads versions 1
  and 2: version 1 is the original single-file app's.
- **The text guide** ("Copy guide as text") is written by `buildGuideText` in `src/domain/guide.ts`.

The sample deck (`createSampleDeck` in `src/domain/factory.ts`) stays a sample until its first edit
(`isSample` in the store): until then the first deck created or imported takes its place, undo
brings it back, its subtitles and notes follow the language, and one saved by an older version is
replaced with the current sample. It shows every kind of card: single ones, a double-faced card
(Boros Energy on the play and on the draw) and a split card. Its note under the deck bar also says,
in three steps, how the site works. Once edited, it's the player's like any other deck.

## Changes, undo and saving

- Every change to the decks goes through `mutate()` in `src/stores/decks.ts`, which keeps a snapshot
  for undo (`src/stores/history.ts`). Changes to the same thing in quick succession, such as typing
  in a field, make one undo step.
- Actions on a matchup take its id rather than using the selected one: a change that arrives late,
  such as an image being resized, lands on the right card.
- `src/stores/autosave.ts` saves 400 ms after the last change, and right away when the page is
  closed or sent to the background. Only when saving fails does a warning appear, under the deck
  bar.

## What the browser keeps

- **IndexedDB** (`src/services/storage.ts`), in one object store: the decks and the current
  selection under `state`, and each image under `art:<id>`. Images are stored apart so that saving
  after each keystroke doesn't rewrite them.
- **Images** are kept while the app runs in `src/services/arts.ts`, by id, as data URLs. An image
  never changes once added (a new picture gets a new id), so undoing an edit just points the matchup
  back at the old id. `src/services/image.ts` turns an uploaded picture into a JPEG cropped to the
  art box; the renderer only keeps a cache of images already decoded (`src/render/art.ts`).
- **localStorage**: the chosen theme, the chosen language and the choices in Print options.

Every name the app stores something under is in `src/services/storageKeys.ts`; the privacy notice in
About & privacy tells players what is kept.

## Drawing the cards

Everything on the card is laid out in mm (`src/render/geometry.ts`) and scaled to the canvas, so the
preview, the PNG and the PDF draw the same card at different resolutions.

- `drawCard` in `src/render/card.ts` draws the card of a matchup: a single card, one face of a
  double-faced card, or a split card with both halves. `drawIndexCard` draws the index card.
- `src/render/frame.ts` draws the border and the frame. Patterns (`src/render/texture.ts`) take a
  few thousand strokes, so each frame is drawn once, kept, and copied onto every card that needs it:
  the preview redraws on every key pressed.
- `src/render/layout.ts` lays out the text box: the size of the text, the lines, the IN and OUT
  headings, the pips of the index card.
- The fonts and the images load in the background: `fontsVersion` (`src/render/fonts.ts`) and
  `artVersion` (`src/render/art.ts`) change when they are ready.
- `CardCanvas.vue` redraws a card whenever something it shows changes, those two included.

The card's colours are in `src/domain/colors.ts` and don't follow the theme: a card looks the same
on screen and on paper.

## Printing and export

- `planSheet` in `src/render/sheet.ts` plans every page once, in mm: where each card goes, where the
  backs of double-faced cards go, and the lines to cut and fold along. The paper sizes and their
  margins are in `src/render/paper.ts`.
- `src/render/pdf.ts` writes the PDF from that plan, each card drawn on a canvas and placed on its
  page as a JPEG; `src/render/preview.ts` draws the same plan small for Print options, so what the
  dialog shows is what gets printed.
- `src/render/export.ts` makes the PNG of a card and the PDF of a deck;
  `src/composables/useExport.ts` connects them to the interface, and `src/services/download.ts`
  hands the file to the browser.

## Languages

- `src/i18n/locales/en.ts` is the source: it documents every key and defines the type of the
  messages (`MessageSchema`). English is bundled with the app; every other language is a chunk of
  its own, downloaded the first time it is used.
- The first language is the one chosen in Settings, otherwise the browser's (or another variant of
  it: `pt-PT` becomes `pt-BR`), otherwise English. Changing language updates `<html lang>`.
- Components read messages with `useTranslation()`, other code with `translate` from
  `src/i18n/index.ts`.

How to add a language, and the glossary, are in `src/i18n/README.md`; how to translate is in
`CONTRIBUTING.md`.

## Offline and updates

- The service worker is generated by `vite-plugin-pwa` when building (`vite.config.ts`). It keeps
  the app, the Latin subsets of the fonts and `licenses.txt`, so the site works offline once the
  "Ready to work offline" toast has shown. It runs in `npm run preview` and on the published site,
  not in `npm run dev`.
- A new version waits until the player accepts it in the banner (`UpdatePrompt.vue`), so nobody
  loses what they are typing.

## Build

`npm run build` type-checks and then builds into `dist/`, a static site. `BASE_PATH` sets the folder
the site is served from (see "Publishing" in [`README.md`](README.md)). The build also writes
`licenses.txt`, with the licences of every bundled dependency and of the icons, linked from About &
privacy; the development server answers that link with a note saying how to get the file.
