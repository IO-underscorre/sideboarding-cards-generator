# Sideboarding Cards Generator

Your sideboard plan for every matchup, printed as a 63×88 mm card.

It's an installable web app (PWA) that also works offline. Decks stay in the browser of whoever uses it (IndexedDB): there's no server and no account. To move them from one device to another, use **Export / Import backup** in Settings (⚙).

The page has three levels, from top to bottom:

1. **the site bar**: name, Undo and, set apart, ⓘ About & privacy and ⚙ Settings (theme, language, install, backup of every deck);
2. **the deck bar**: which deck is in use, **Edit deck** (name, border, list) and the ⋯ menu (new deck, guide as text, delete). Saving is automatic and silent; only when it fails does a warning appear underneath;
3. **the matchup**: on the left the card preview and the print sheet, on the right the matchup tabs and their editor. **Add a second face** prints two matchups on one card, such as on the play and on the draw, or two similar decks: double-faced, one on each side, or split, side by side on the front; their tabs are joined.

## Contributing

The rules for changing the code (commits, checks, conventions, translations, accessibility) are in `CONTRIBUTING.md`, which also says where each kind of document goes. AI agents follow `AGENTS.md` too.

## Requirements

- Node 22 or later (developed with Node 26 LTS)

## Commands

| Command | What it does |
|---|---|
| `npm install` | installs the dependencies |
| `npm run dev` | development server with hot reload, at http://localhost:5173 |
| `npm run build` | type check + production build in `dist/` |
| `npm run preview` | serves `dist/` at http://localhost:4173; here, not in `dev`, the service worker is active |
| `npm test` | unit tests (Vitest) |
| `npm run test:e2e` | end-to-end tests in the browser (Playwright), on the production build |
| `npm run typecheck` | type check (vue-tsc) |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run format` / `format:check` | Prettier on `src/` and `e2e/`: fixes / only checks |
| `npm run icons` | regenerates the PWA icons and favicon from `public/logo.svg` |

## Tests

- **Unit** (`npm test`): domain, stores, renderer, i18n, icons, theme colour contrast and accessibility guards, in Node. They live in `__tests__/` folders next to the code.
- **End-to-end** (`npm run test:e2e`): in `e2e/`. They build the app, serve it on port 4174 and use it in a real browser: plans, matchups, double-faced and split cards, undo, saving across a reload and the warning when it fails, themes, PNG, the PDF and its print options, backup, working offline, About & privacy, no requests to other sites, and accessibility (see below). Locally they use Edge (already on Windows), so there's no browser to download. When a test fails, `npx playwright show-trace <file>` shows step by step what happened.
- **CI** (`.github/workflows/ci.yml`): on every push to `main` and every pull request it runs typecheck, lint, Prettier, the unit tests, the build and the end-to-end tests (with Chromium). After a push to `main` that passes every check, it publishes the site on GitHub Pages (see below).

## Accessibility

It's a requirement of the project, not an occasional pass: every change must meet WCAG 2.2 AA, plus the AAA criteria that can be reached without changing what the site is. The rules are in `CONTRIBUTING.md`, section *Accessibility*, and the pull request template repeats its checklist. `ACCESSIBILITY.md` lists the automated checks that stop regressions locally and in CI (lint, an axe scan at the end of every end-to-end test, the accessibility tests, the theme contrasts), the register of accepted exceptions, the known limitations and the checks that still need a person.

## Publishing

The site lives on **GitHub Pages** and publishes itself: the CI's `deploy` job builds and uploads it after every push to `main` that passes the checks. The first time:

1. make the repository public (on GitHub's free plan, Pages only works for public repositories);
2. in **Settings → Pages**, under *Source*, choose **GitHub Actions**;
3. push to `main`. The site is at `https://<user>.github.io/sideboarding-cards-generator/`.

The job builds with `BASE_PATH=/<repository name>/`, because a project site lives in that subfolder. With a custom domain the site sits at the root: in that case remove `BASE_PATH` from the job.

`dist/` is still a static site, which can be published elsewhere too. If the site isn't at the root of its domain, give the path when building:

```sh
BASE_PATH=/sideboarding-cards-generator/ npm run build
```

On Windows with PowerShell: `$env:BASE_PATH='/sideboarding-cards-generator/'; npm run build`.

The service worker needs HTTPS, or `localhost`.

The build also puts `licenses.txt` in `dist/`, with the full text of the licences of every dependency in the bundle: the credits in About & privacy link to it.

The privacy notice says the site is hosted on GitHub Pages. If you publish it elsewhere, update `about.privacy.hosting` in `src/i18n/locales/en.ts` (see below).

## Legal notes

- **Licence.** The code is under the MIT licence (`LICENSE`). The licence doesn't cover what belongs to Wizards of the Coast: Magic: The Gathering and card names, including those in the sample deck. Fonts and icons have their own licences (SIL Open Font License, Apache 2.0).
- **Fan Content.** The site is unofficial Fan Content under Wizards' [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy): it must stay free (ads and donations are allowed as long as they don't restrict access) and show the notice the policy asks for, word for word: it's in About & privacy (`about.unofficial.notice`). It doesn't use official mana symbols, logos, set symbols, the Beleren font or official art, and must keep it that way.
- **About & privacy** (`components/app/AboutDialog.vue`) opens from the ⓘ button in the site bar, and also from an address ending in `#about` or `#privacy`: the notice can be linked from outside as `<site address>/#privacy`.
- **Privacy notice.** It lists what stays in the browser and says no data leaves it. If you add new stored data, a request to another site (API, CDN, web font, analytics) or change hosting, update the text (`about.privacy`) and `PRIVACY_UPDATED` in `src/site.ts`. `e2e/about.spec.ts` fails if the app contacts a site other than its own.
- Name, contact email and repository address are in `src/site.ts`.

## Structure

```
src/
  domain/       pure logic, no Vue or DOM: types, deck list parser, backup, text guide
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

Outside `src/`: `e2e/` (end-to-end tests), `public/` (logo and icons), configuration files at the root.

How data flows:

- `main.ts` calls `store.load()`, which loads the saved decks (or the sample deck on first run), then starts autosaving.
- The sample deck stays a sample until its first edit (`isSample` in the store): until then the first deck created or imported takes its place, undo brings it back, its subtitles and notes follow the language, and one saved by an older version is replaced with the current sample. It shows every kind of card: single ones, a double-faced card (Boros Energy on the play and on the draw) and a split card (`createSampleDeck` in `src/domain/factory.ts`). Its note under the deck bar also says, in three steps, how the site works. Once edited, it's the player's like any other deck.
- Every change goes through `mutate()` in the store, which keeps a snapshot for undo (`stores/history.ts`). Actions on a matchup take its id rather than using the selected one: a change that arrives late, such as an image being resized, lands on the right card.
- `stores/autosave.ts` saves to IndexedDB 400 ms after the last change, and right away when the page is closed or sent to the background.
- Images live in `services/arts.ts`, by id. The renderer only keeps a cache of images already decoded.
- Cards redraw themselves (`CardCanvas.vue`) when something they show changes.

## Themes and colours

There's a light theme and a dark one. The switch, in Settings (⚙ top right), has three positions: **automatic** (the default, follows the system or browser), **light** and **dark**. The choice is saved in the browser.

The palette takes after Magic, modernised: parchment and bronze in the light theme, warm charcoal and gold in the dark one. Both themes use the same family of warm neutrals, and the theme changes the whole page, mat included. Gold, the gold of rares and multicoloured frames, is the only accent colour: main actions, focus and whatever is selected. IN and OUT have the green and red of mana. All text reaches WCAG AA contrast (4.5:1); main and secondary text (`--ink`, `--mute`) reach AAA (7:1) on the bench, in fields and on controls; field borders (`--line-field`) reach 3:1. Anyone who asks the system for more contrast (`prefers-contrast: more`) gets stronger lines and secondary text; in Windows high contrast mode, selected states use system colours.

Every interface colour is a CSS variable in `src/styles/tokens.css`. Each variable has a value for the light theme and one for the dark, for example `--bg: light-dark(#f8f5ef, #1b1915)`. A forced theme sets `data-theme` on `<html>`, which becomes `color-scheme`, and gives the browser bar its colour (`theme-color`).

The surfaces, from the deepest: the mat (`--mat`), the editor bench (`--bg`), fields (`--field`) and controls (`--control`). Toasts and banners use the `--inverse-*` variables, i.e. the other theme's colours, so they stand out on both. Drawn cards have their own colours (`src/domain/colors.ts`), which don't change with the theme because they get printed.

From 900 px up, both bars stay at the top of the window, and the preview and editor each scroll on their own, so the card is always in view. Below 900 px everything stacks and the print sheet moves after the editor, so on a phone you get straight to editing.

## The card

It has the measurements of a Magic card, taken from scans: 63×88 mm, 2.9 mm corners and a border (black, white or silver, chosen per deck) 2.46 mm wide. As on Magic, the frame narrows towards the bottom and the border rises along the sides up to the text box; below, the border is 6.3 mm tall and holds the two-line footer, in a colour that reads on that border: on the left the card's number in the deck (01/04, in place of the collector number) and the deck name, on the right the date of the last change.

The frame takes the opponent's colours: one, two side by side (like hybrid cards, blended only in the middle), gold from three colours up, grey for colourless. Colours follow the order of Magic's mana symbols, for example R W for Boros. Every frame has a pattern drawn by the code (`src/render/texture.ts`), the same on every card and at every resolution: rays of light for white, bubbles for blue, smoke for black, cracks and embers for red, leaves for green, filigree for gold, brushed metal for colourless.

The subtitle sits on a plate hanging under the title, in italics and centred, as on showcase cards; if there's an image, the plate rests on top of it. Each face of a double-faced card has a dark disc at the left of its title bar, where Magic marks its own, with a chevron pointing up on the front and down on the back: it says the card has another face, without copying Magic's triangles. Subtitle and notes can be taken off the card, matchup by matchup, with the **On the card** switch next to the field, and the plan takes their room: both stay in the app, still editable, and in the text guide all the same. Bars and boxes have a solid border in the frame colours and a light background, so text stays readable in every colour: `src/domain/__tests__/colors.spec.ts` checks the contrast (WCAG AA) of text on every background and of the footer on every border. The palettes are in `src/domain/colors.ts`.

With **Index card** set to **At the start of the PDF** in **Print options**, the PDF starts with one more card (`drawIndexCard` in `src/render/card.ts`): colourless, titled "Index", it lists every matchup with the number its card has in the footer, its name and its colours as pips, in two columns when the list is long. It has no number of its own, and its date is the latest change to any matchup.

A split card is read turned a quarter clockwise, as on Magic's split cards: two halves side by side, each upright with its own frame colours, title bar, subtitle plate and text box (`SPLIT_COLUMNS` in `src/render/geometry.ts`). The first face is on the left as the card is read, so at the bottom as it is printed. The card has one footer, on its bottom border as on every card, so on the left as it is read: one number, the deck name and the latest change to either half. A half prints only the title, the subtitle and the cards in and out, in one column, with text as large as on any card; its notes stay in the app and in the text guide. The preview, the PNG and the PDF show it upright, as tall as any card, so the mat keeps its size from card to card.

## Printing

**Print options**, in the print sheet, opens a dialog with the choices and a preview of the PDF's pages. What to print: the index card, and where the backs of double-faced cards go (only for a deck that has some): next to their fronts, to cut out and put back to back in one sleeve; joined to them, to cut out whole and fold on a dashed line, on pages of their own after the single cards; or on the other side of the sheet, for double-sided printing, with the columns mirrored and an offset in mm to make up for printers that don't line the two sides up. How to print: the paper (or a page as big as the card, for print shops and card printers), how many cards per sheet and the cutting guides; with a page as big as the card those two stay in place, disabled, and say why. The index card, the paper, the guides and the backs have an "i" after their label, as do the subtitle, the notes, the deck list and the kind of card elsewhere: it opens an explanation floating over the form, which moves nothing on the page and closes with Esc or a click elsewhere; for a select it lists what every choice does, the one in use marked (`InfoTip` in `src/components/ui/`). Each field's short hint stays under its control. Every choice applies at once and is remembered in this browser (`localStorage`); the print sheet sums them up in one line under the thumbnails. The thumbnails are the printed cards: a split card has one, with both halves; the front and back of a double-faced card are framed together.

The pages are planned once, in mm, by `planSheet` in `src/render/sheet.ts`: the PDF (`src/render/pdf.ts`) and the preview (`src/render/preview.ts`) both draw that plan, so what the dialog shows is what gets printed.

## Languages

The app speaks English, German, Spanish, French, Italian and Brazilian Portuguese: five of the languages Magic is printed in, all in the Latin alphabet like the card fonts. On first run it takes the browser's language, or another variant of it (`pt-PT` becomes `pt-BR`), otherwise English; a choice made in Settings wins and is saved. Languages other than English are downloaded only when used.

Translations are written for Magic players, in the words each language's community uses: the rules are in `CONTRIBUTING.md`, section *Translations*, and the per-language glossary in `src/i18n/README.md`. Card, deck and archetype names aren't translated, and Wizards' Fan Content notice stays in English in every language.

To add a language, follow `src/i18n/README.md`. The test `src/i18n/__tests__/locales.spec.ts` fails if a key is missing, a message is empty, or a placeholder (`{name}`) or plural form is lost.

End-to-end tests run with the browser in English (`locale` in `playwright.config.ts`), whatever the system language; the language tests set their own.

## Data from the previous version

Backups exported from the original single-file version (format `v1`) import unchanged: use **Export backup** in the old app and **Import backup** in this one.
