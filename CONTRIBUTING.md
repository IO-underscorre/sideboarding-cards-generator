# Contributing

The rules for anyone who changes this repository, people and AI agents alike. How to run and publish
the app is in [`README.md`](README.md); how it's built, how it looks and how it's tested are in
[`ARCHITECTURE.md`](ARCHITECTURE.md), [`DESIGN.md`](DESIGN.md) and [`TESTING.md`](TESTING.md). AI
agents also follow [`AGENTS.md`](AGENTS.md).

## Where things are written

Each kind of text has one home. Everywhere else, link to it instead of repeating it.

| What                                                                                                            | Where                                                              |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| What the app is; how to run and publish it; legal notes; a map of these files                                   | [`README.md`](README.md)                                           |
| How the code is laid out and how data moves through it                                                          | [`ARCHITECTURE.md`](ARCHITECTURE.md)                               |
| How the site and the card look and behave, and why                                                              | [`DESIGN.md`](DESIGN.md)                                           |
| How the tests run, how to write one, what to do when one fails                                                  | [`TESTING.md`](TESTING.md)                                         |
| Rules for changing the code: commits, checks, conventions, privacy and Fan Content, translations, accessibility | this file                                                          |
| What AI agents must do on top of these rules                                                                    | [`AGENTS.md`](AGENTS.md), loaded for Claude Code by `CLAUDE.md`    |
| Records kept up to date: register of accessibility exceptions, known limitations, audits by a person            | [`ACCESSIBILITY.md`](ACCESSIBILITY.md)                             |
| Reference for one folder: the translation glossary, how to add an icon or a language                            | a `README.md` in that folder (`src/i18n/`, `src/assets/icons/`)    |
| What a declaration is or does, and why                                                                          | its JSDoc, in the code                                             |
| The checklist of a pull request                                                                                 | `.github/pull_request_template.md`, repeating rules from this file |
| Pictures the documents show: screenshots, diagrams                                                              | `.github/images/`, made by `npm run docs:images`                   |

When something new comes up:

- **A new rule** goes in this file, in the section of its topic or in a new one, never in a file of
  its own, nor in `ARCHITECTURE.md`, `DESIGN.md`, `TESTING.md` or a README. They link to it here
  instead of restating it.
- **Something only agents must do** goes in `AGENTS.md`.
- **A description of the whole project** goes in `ARCHITECTURE.md` (the code), `DESIGN.md` (the
  interface and the card) or `TESTING.md` (the tests): how things are and why, at the level of
  modules, pieces and flows. What a single function does stays in its JSDoc. A change that makes one
  of these files wrong updates it in the same commit. A new guide at the root needs the owner's
  agreement and a row in the table above.
- **Name things so they can be checked.** A path in backticks is a file or folder of the repository;
  a section is cited by its heading's exact name, as "Guards" in `CONTRIBUTING.md` or
  `CONTRIBUTING.md` ("Guards"), and as (see "Guards") within its own document. Every document is
  linked from the map in `README.md` and named in the table above. `src/__tests__/docs.spec.ts`
  fails on a path, link, section or name that a document gets wrong, and on a document missing from
  either.
- **A record that changes over time** (a register, a status, open issues) goes in a root file named
  after its topic in capitals, like `ACCESSIBILITY.md`, linked from this table. Use GitHub's names
  where one fits, such as SECURITY.md or CHANGELOG.md.
- **Reference about one folder** goes in a `README.md` inside it.
- **A picture for a document** is made from the app by `scripts/doc-images.ts`, never by hand, and
  saved in `.github/images/`, in both themes (`-light` and `-dark`), which the document shows in a
  `<picture>`. It shows the sample deck. After a change to how the site or the card looks, run
  `npm run docs:images` and commit the pictures that changed. Nothing else goes in that folder, and
  no picture of the documents goes in `public/` or `src/`, which ship with the site.
- **No `docs/` folder and no one-off reports in the repository.** An audit or a report belongs in
  the pull request or issue it is about; what stays true from it moves to the homes above.
- Everything is in English (see "Code conventions").

## Commits

- Use [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): summary`
  - types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `chore`, `style`
  - scopes: `domain`, `i18n`, `render`, `storage`, `ui`, `pwa` (omit when the change is global)
  - summary in English, imperative mood, lower case, no trailing period, at most 72 characters
  - a body after a blank line, in plain paragraphs wrapped at 72 columns: what changes and why, from
    the players' side when they will see a difference
- One logical change per commit; unrelated changes go in separate commits.
- Before committing, `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` must
  pass, and `npm run test:e2e` too when the change touches the UI (see [`TESTING.md`](TESTING.md)).

## Code conventions

- The project's language is English: code, comments, docstrings, commit messages, `README.md` and
  the other Markdown files. Italian is only one of the translated languages, like the others.
- All UI text goes through i18n: add keys to `src/i18n/locales/en.ts`, and to every other language
  in the same change (see "Translations"), and read them with `useTranslation()` (not `useI18n()`),
  or `translate` outside components. Wrong keys then fail the type check. A message with links or
  other elements in its placeholders goes through `<RichText keypath="…">`
  (`src/components/ui/RichText.vue`), not vue-i18n's `<i18n-t>`.
- Every change to decks goes through `mutate()` in `src/stores/decks.ts`, so it can be undone and is
  autosaved. Store actions that change a matchup take its id instead of acting on the selected one.
  The store is covered by `src/stores/__tests__/`.
- `src/domain/` stays free of Vue and DOM code and is covered by unit tests.
- New interface colours go in `src/styles/tokens.css` as variables, each defined as
  `light-dark(<light>, <dark>)` so both themes get one, not as literal values in components.
- Icons are Material Symbols (Rounded) shown with `<Icon name="…" />`; to add one, follow
  `src/assets/icons/README.md`. No hand-drawn SVGs or text glyphs as icons.
- Document declarations with JSDoc docstrings (`/** … */`): exported functions, types and constants,
  interface fields, store members, component props, emits and exposed methods. Say what a thing is
  or does and why, with units (mm, px, ms) and formats where they matter; skip what the name already
  says (`name: string`). Use `//` only next to statements, where a docstring has nothing to attach
  to (a step inside a function, a `watch(…)` call, the start-up steps in `main.ts`), and for tool
  directives such as `eslint-disable`. A description of a whole file goes in a `/** @file … */`
  comment.
- Formatting is Prettier's (`npm run format`), Markdown files included, which wrap at 100 columns;
  don't hand-format against it. Prettier pads every row of a Markdown table to its longest cell, so
  a long cell makes the whole table hard to read as text, and changing it rewrites every row: keep
  tables for short cells and grids like the glossary, and write sentences as a list.

## Privacy and Fan Content

The privacy notice in About & privacy (`about.privacy` in `src/i18n/locales/en.ts`) lists what the
app keeps in the browser, says nothing leaves it and names the host, GitHub Pages. A change that
stores something new, makes a request to another site (API, CDN, web font, analytics) or adds a
third-party asset must update that text and `PRIVACY_UPDATED` in `src/site.ts`, and so must
publishing the site anywhere else (`about.privacy.hosting`). `e2e/about.spec.ts` fails on requests
to other origins.

The site is unofficial Fan Content under Wizards of the Coast's
[Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy), and every change keeps
it within it:

- The site stays free. Ads and donations are allowed only if they don't restrict access.
- About & privacy shows the notice the policy asks for, word for word and in English in every
  language (`about.unofficial.notice`, see "Translations").
- Nothing official: no mana symbols, logos, set symbols, the Beleren font, official art or Magic's
  card back. "A Magic look, without Magic's assets" in `DESIGN.md` says how the site takes after
  Magic without them.

## Translations

The app speaks English, German, Spanish, French, Italian and Brazilian Portuguese
(`SUPPORTED_LOCALES` in `src/i18n/locales.ts`); `en.ts` is the source and documents each key. The
people who read the other languages are Magic: The Gathering players, so a translation is written
for them, in the words they use for the game, and has to read as if it had been written in that
language in the first place. A literal or merely correct translation is not done.

- **Know the context first.** Read the key's docstring in `en.ts` and the code that shows it: a
  button, a heading, something only a screen reader hears, or text printed on the card. Then write
  what a native speaker who plays Magic would write there, in the tone of the English: short, plain,
  friendly.
- **Use the players' words.** Every language has a glossary in `src/i18n/README.md`: use its terms,
  always the same in that language, and add a term there when you settle a new one. They are the
  words the community really uses: its jargon where everyone says it ("sideboard", "matchup", "on
  the play" in Italian), Wizards' official terms where those are what players say (the five colours;
  keywords like cascade: "cascata", "Kaskade", "cascada"; "blessures" for damage in French). When in
  doubt, check how Wizards' cards and rules in that language say it, and how players of that
  language write sideboard guides.
- **Never translate names.** Card names, deck and archetype names (Izzet Murktide, Boros Burn,
  Hammer Time) and players' nicknames for cards (DRC, Skewer, Smash) stay as they are: Arena and
  MTGO export deck lists in English, and so is the sample deck. So does the site's name,
  Sideboarding Cards Generator. Keep the section headers the deck list parser reads ("Deck",
  "Sideboard", "Mazzo": see `src/domain/decklist.ts`) where hints and placeholders show them.
- **Leave the Fan Content notice in English** (`about.unofficial.notice`): Wizards requires it word
  for word. `AboutDialog.vue` marks it `lang="en"` for screen readers. Legal names stay in their own
  language too (the Fan Content Policy, the Garante, the SIL Open Font License).
- **Grammar the code can't fix.** Keep every `{placeholder}` and the same number of plural forms
  (`zero | one | many`), filled in as the language needs (French counts zero in the singular).
  vue-i18n can agree only one number per message: don't put a number before a word that agrees with
  it ("1 entrano"); reword with an invariable word instead ("1 dentro", "1 rein"). Card names are
  filled in by placeholders, so avoid articles that need their gender ("Una copia di {card}").
- **Accessible names.** A name that goes with visible text must contain that text
  (`matchup.addLabel` contains `matchup.add`, WCAG 2.5.3). Spell out an abbreviation the first time
  (RGPD, DSGVO, MTGO). Instructions don't depend on a device or a position, in any language.
- **Room.** Text printed on the card (`card`, and `sample` for the notes) must fit a 63×88 mm card:
  keep IN and OUT about as short as the English. Long buttons wrap, but shorter is better on a
  phone; `e2e/accessibility.spec.ts` checks every language at 320 px.
- **Typography and address.** Use the language's quotation marks (“…” in Italian and Portuguese, «…»
  in Spanish, « … » in French, „…“ in German), ’ for apostrophes, … for ellipses, and a no-break
  space (`\u00a0`) where the language puts one: in French before : ; ! ? and inside « », in German
  in "z. B." and before %. Address the player as they expect: tu (it), tú (es, neutral between Spain
  and Latin America), vous (fr), du (de), você (pt-BR).
- **Every language in the same change.** A new or changed English message is translated into every
  other language in the same commit (`src/i18n/__tests__/locales.spec.ts` fails on a missing key, an
  empty message or a lost placeholder). If you are not sure how players say something, ask the owner
  rather than guess, and say so in the pull request.

## Accessibility

Accessibility is a requirement of the project, like the type check, not a pass made now and then.
Every change — a component, page, dialog, feature, text, style or refactor — must meet WCAG 2.2
level AA, AAA where it is reasonable, and must leave the site no less accessible than it found it. A
change that breaks a rule below is not done, whatever else it achieves. `ACCESSIBILITY.md` has the
automated checks, the register of accepted exceptions, the known limitations and the manual checks.

### Guards

The accessibility checks fail locally and in CI, which deploys nothing until they pass: ESLint's
accessibility rules on every template, an axe scan at the end of every end-to-end test,
`e2e/accessibility.spec.ts`, and the unit tests of contrast and of what neither ESLint nor axe can
see. What each one catches is in "Accessibility checks" in `TESTING.md`. axe runs only through
`e2e/axe.ts`, always with every WCAG A/AA rule and the best practices.

Never weaken a guard to get a change through: no `eslint-disable` of an accessibility rule, no axe
rule or element left out of a scan, no loosened assertion, no `test.skip` or `test.fixme`, no new
entry in an allowlist. When a guard fails, fix the code. Only the repository owner can accept an
exception; it then gets a comment next to it saying why, and an entry in the register in
`ACCESSIBILITY.md`. A barrier found in code you are not changing gets fixed too, or reported to the
owner: none is left silent.

### Every change to the interface

**Semantics**

- Native HTML before ARIA: `<button>` for actions, `<a href>` for navigation, `<label>` for fields,
  `<dialog>` through `AppDialog`, `<select>` through `SelectBox`, lists as lists. ARIA only adds
  what HTML can't say (`aria-pressed`, `aria-current`, `aria-expanded`, `role="switch"`), and never
  contradicts it.
- One `<h1>`; headings in order without skipping levels; every part of the page inside a landmark
  (`header`, `main`, or a `<section>` with a name). Ids come from `useId()`.
- No click handler on a `<div>` or `<span>` unless a real control does the same thing (see the
  register).

**Keyboard**

- Everything works with Tab, Shift+Tab, Enter, Space, and the arrows where the pattern expects them;
  the Tab order follows the visual order; no positive `tabindex`; nothing traps the focus; Esc
  closes dialogs, menus and toasts.
- The focus is always visible (the ring from `base.css`, never removed without an equivalent) and
  never falls on `<body>`. A button that its own action makes unavailable is `aria-disabled` (styled
  by `.btn[aria-disabled='true']`), not `disabled`, and its handler then does nothing; when the
  focused element goes away, move the focus somewhere meaningful; dialogs give it back to what
  opened them (`AppDialog.open(returnFocusTo)` when that is gone).
- New shortcuts: no single character keys, ignored while typing and while a dialog or menu is open
  (`useShortcuts.ts`), with `aria-keyshortcuts` and a row in About & privacy's keyboard section.

**Screen readers**

- Every control, image and canvas has a name that says what it does or shows, and an icon button's
  `aria-label` contains any visible text (WCAG 2.5.3). States are exposed (`aria-pressed`,
  `aria-current`, `aria-expanded`, `checked`), decorative things are hidden (`Icon` already is), and
  nothing focusable is `aria-hidden`.
- A change that shows away from the focus is read out with `announce()` from
  `src/composables/useAnnouncer.ts`, or with a toast. A live region is in the page before its text
  changes: never `v-if` or `display: none` on one.
- Text read only by screen readers (names, descriptions, announcements) goes through i18n like any
  other text.

**Understanding (cognitive accessibility)**

- Plain, short sentences; the words players use; abbreviations spelled out once; the same name for
  the same action everywhere ("Undo", "Delete deck", "Edit deck").
- A label says what a field is, a hint under it says how to fill it, and an error says what went
  wrong and what to do next. Every field is laid out the same way: the label (with its "i", if any),
  the control, then the hint; a placeholder only gives an example ("e.g. 2 Duress"), never the
  label. A longer explanation goes behind the "i" (`InfoTip`), which floats over the form, moves
  nothing and never takes the hint's place. Instructions don't depend on a device, a shape or a
  position ("tap", "the red button", "below" alone).
- Predictable behaviour: nothing changes on focus; a change of a field doesn't move the user
  elsewhere; nothing moves under the pointer. Destructive actions can be undone (`mutate()` and the
  toast's Undo) or ask first. No time limits on tasks; anything that goes away by itself stops under
  the pointer or focus and can be closed with Esc.
- Fixed places: what changes with the state stays where it was. A button whose action changes keeps
  its slot and says the new action ("Add image" and "Change image", "Add a second face" and "Make
  two single cards"); a button that comes and goes goes after the ones that stay, or on a row of its
  own under them ("Swap front and back"), so that nothing else moves; a field that doesn't apply
  stays, disabled, with a hint saying why, and stays readable (`base.css` gives disabled fields a
  dashed border and `--mute` text, never a lowered opacity).
- Buttons that don't depend on their text or the screen: a group of buttons is a `.row buttons`
  (`base.css`), two columns of the same width on every screen and in every language, where a long
  label wraps inside its button; a button alone on its row is `.wide`. A choice between options is a
  select, like every print option, even with two of them; a switch only goes next to a field's
  label, putting it on the card or leaving it off.
- One main action per area, and nothing on screen that isn't needed for the task at hand.

**Contrast, colour and focus**

- Colours only from `src/styles/tokens.css` (`light-dark()`, both themes). Text reaches 4.5:1 on
  every surface it sits on, `--ink` and `--mute` 7:1 on the bench, fields and controls; borders that
  show where a field is, and focus rings, 3:1. A new colour pair gets a row in
  `src/styles/__tests__/tokens.spec.ts`.
- Nothing is told by colour alone: add text, an icon or a shape. A message that says whether
  something is right starts with an icon: a tick (`check_circle`) when it is, a warning sign
  (`warning`) when it isn't, as under a matchup's plan.
- States shown with a background, a shadow or a colour (selected, pressed, on, current) also get a
  rule in `@media (forced-colors: active)` with system colours (`Highlight`, `HighlightText`,
  `Canvas`, `CanvasText`, `GrayText`): the one place where colours outside `tokens.css` belong.

**Layout, zoom and motion**

- Usable at 320 px without scrolling sideways, at 200% and 400% zoom, in both orientations, and with
  the WCAG 1.4.12 text spacing: no fixed heights on text, no text cut off.
- Targets at least 24×24 px, `--tap` (44 px) wherever the layout allows; the "i" after a label is 32
  px, so it reads as a sign of its label (see the register in `ACCESSIBILITY.md`). Body and field
  text at 16 px, secondary text at least 14 px.
- Motion follows `prefers-reduced-motion` (`base.css` stops transitions and animations); nothing
  flashes, scrolls or plays by itself.

### Tests and review

- A new component, dialog, state or interaction gets tests in `e2e/accessibility.spec.ts`: an axe
  scan of each new state (in both themes when it brings new colours) and, for an interaction, where
  the focus goes and what is announced. End-to-end tests find elements by role and name
  (`getByRole`), which also checks that the names are right.
- Before committing a change to the interface, besides the checks above, go through it by hand: with
  the keyboard alone (Tab, Shift+Tab, Enter, Space, the arrows and Esc), the focus always visible
  and never on the page; at 200% zoom and at 320 px (400%), in portrait and landscape; in the light
  and dark themes and in high contrast mode (Windows' contrast themes, or `forced-colors` in the
  browser's developer tools). For a new kind of control or interaction, also try it with a screen
  reader (NVDA or VoiceOver): its name, what is announced after an action, the dialogs. Or say in
  the pull request that it wasn't done.
- The deeper checks with assistive technology are audits, made now and then and recorded in "Audits
  by a person" in `ACCESSIBILITY.md`.
- The pull request template (`.github/pull_request_template.md`) repeats this checklist; leave no
  box unticked without a reason.
