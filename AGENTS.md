# Agent instructions

Rules for AI coding agents (Claude Code, Codex, Copilot, …) working in this repository.

## Commits and pull requests

- **Never add AI attribution.** No `Co-Authored-By: Claude …` trailers (or any other AI/bot
  co-author), no "Generated with Claude Code" or 🤖 lines, no mention of the agent anywhere in
  commit messages, PR titles or PR descriptions. The repository owner is the only author.
- Commit only when asked to.
- Use [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): summary`
  - types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `chore`, `style`
  - scopes: `domain`, `i18n`, `render`, `storage`, `ui`, `pwa` (omit when the change is global)
  - summary in English, imperative mood, lower case, no trailing period, at most 72 characters
  - optional body after a blank line, explaining *why*, wrapped at 72 columns
- One logical change per commit; unrelated changes go in separate commits.
- Before committing, `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test`
  must pass, and `npm run test:e2e` too when the change touches the UI.

## Environment

- Node is managed by the owner with nvm. Don't install Node or other system tools; if `node`
  isn't found, ask.

## Code conventions

- All UI text goes through i18n: add keys to `src/i18n/locales/en.ts` and read them with
  `useTranslation()` (not `useI18n()`), or `translate` outside components. Wrong keys then fail
  the type check. A message with links or other elements in its placeholders goes through
  `<RichText keypath="…">` (`src/components/ui/RichText.vue`), not vue-i18n's `<i18n-t>`.
- The privacy notice in About & privacy (`about.privacy` in `src/i18n/locales/en.ts`) lists
  what the app keeps in the browser and says nothing leaves it. A change that stores something
  new, makes a request to another site (API, CDN, web font, analytics) or adds a third-party
  asset must update that text and `PRIVACY_UPDATED` in `src/site.ts`. `e2e/about.spec.ts` fails
  on requests to other origins.
- Every change to decks goes through `mutate()` in `src/stores/decks.ts`, so it can be undone and
  is autosaved. Store actions that change a matchup take its id instead of acting on the
  selected one. The store is covered by `src/stores/__tests__/`.
- `src/domain/` stays free of Vue and DOM code and is covered by unit tests.
- New interface colours go in `src/styles/tokens.css` as variables, each defined as
  `light-dark(<light>, <dark>)` so both themes get one, not as literal values in components.
- Icons are Material Symbols (Rounded) shown with `<Icon name="…" />`; to add one, follow
  `src/assets/icons/README.md`. No hand-drawn SVGs or text glyphs as icons.
- Document declarations with JSDoc docstrings (`/** … */`): exported functions, types and
  constants, interface fields, store members, component props, emits and exposed methods. Say
  what a thing is or does and why, with units (mm, px, ms) and formats where they matter; skip
  what the name already says (`name: string`). Use `//` only next to statements, where a
  docstring has nothing to attach to (a step inside a function, a `watch(…)` call, the start-up
  steps in `main.ts`), and for tool directives such as `eslint-disable`. A description of a
  whole file goes in a `/** @file … */` comment.
- Formatting is Prettier's (`npm run format`); don't hand-format against it.

## Accessibility

Accessibility is a requirement of the project, like the type check, not a pass made now and
then. Every change — a component, page, dialog, feature, text, style or refactor — must meet
WCAG 2.2 level AA, AAA where it is reasonable, and must leave the site no less accessible than it
found it. A change that breaks a rule below is not done, whatever else it achieves.
`docs/accessibility/` has the audit, the remediation report and the register of accepted
exceptions (`docs/accessibility/README.md`).

### Guards

These fail locally and in CI, which deploys nothing until they pass:

- `npm run lint`: `eslint-plugin-vuejs-accessibility` on every template, every rule an error.
- `npm run test:e2e`: every test ends with an axe scan of the state it leaves the app in
  (`e2e/fixtures.ts`), and `e2e/accessibility.spec.ts` covers every state of the app, focus,
  announcements, high contrast, reflow, text spacing and target sizes. axe runs only through
  `e2e/axe.ts`, always with every WCAG A/AA rule and the best practices.
- `npm test`: `src/styles/__tests__/tokens.spec.ts` (theme contrasts) and
  `src/__tests__/accessibility.spec.ts` (page language, zoom, focus outlines, reduced motion).

Never weaken a guard to get a change through: no `eslint-disable` of an accessibility rule, no
axe rule or element left out of a scan, no loosened assertion, no `test.skip` or `test.fixme`,
no new entry in an allowlist. When a guard fails, fix the code. Only the repository owner can
accept an exception; it then gets a comment next to it saying why, and a row in the register in
`docs/accessibility/README.md`. A barrier found in code you are not changing gets fixed too, or
reported to the owner: none is left silent.

### Every change to the interface

**Semantics**
- Native HTML before ARIA: `<button>` for actions, `<a href>` for navigation, `<label>` for
  fields, `<dialog>` through `AppDialog`, `<select>` through `SelectBox`, lists as lists. ARIA
  only adds what HTML can't say (`aria-pressed`, `aria-current`, `aria-expanded`, `role="switch"`),
  and never contradicts it.
- One `<h1>`; headings in order without skipping levels; every part of the page inside a
  landmark (`header`, `main`, or a `<section>` with a name). Ids come from `useId()`.
- No click handler on a `<div>` or `<span>` unless a real control does the same thing (see the
  register).

**Keyboard**
- Everything works with Tab, Shift+Tab, Enter, Space, and the arrows where the pattern expects
  them; the Tab order follows the visual order; no positive `tabindex`; nothing traps the focus;
  Esc closes dialogs, menus and toasts.
- The focus is always visible (the ring from `base.css`, never removed without an equivalent) and
  never falls on `<body>`. A button that its own action makes unavailable is `aria-disabled`
  (styled by `.btn[aria-disabled='true']`), not `disabled`, and its handler then does nothing;
  when the focused element goes away, move the focus somewhere meaningful; dialogs give it back to
  what opened them (`AppDialog.open(returnFocusTo)` when that is gone).
- New shortcuts: no single character keys, ignored while typing and while a dialog or menu is open
  (`useShortcuts.ts`), with `aria-keyshortcuts` and a row in About & privacy's keyboard section.

**Screen readers**
- Every control, image and canvas has a name that says what it does or shows, and an icon button's
  `aria-label` contains any visible text (WCAG 2.5.3). States are exposed (`aria-pressed`,
  `aria-current`, `aria-expanded`, `checked`), decorative things are hidden (`Icon` already is),
  and nothing focusable is `aria-hidden`.
- A change that shows away from the focus is read out with `announce()` from
  `src/composables/useAnnouncer.ts`, or with a toast. A live region is in the page before its text
  changes: never `v-if` or `display: none` on one.
- Text read only by screen readers (names, descriptions, announcements) goes through i18n like any
  other text.

**Understanding (cognitive accessibility)**
- Plain, short sentences; the words players use; abbreviations spelled out once; the same name
  for the same action everywhere ("Undo", "Delete deck", "Edit deck").
- A label says what a field is, a hint under it says how to fill it, and an error says what went
  wrong and what to do next. Instructions don't depend on a device, a shape or a position ("tap",
  "the red button", "below" alone).
- Predictable behaviour: nothing changes on focus; a change of a field doesn't move the user
  elsewhere; nothing moves under the pointer. Destructive actions can be undone (`mutate()` and
  the toast's Undo) or ask first. No time limits on tasks; anything that goes away by itself stops
  under the pointer or focus and can be closed with Esc.
- One main action per area, and nothing on screen that isn't needed for the task at hand.

**Contrast, colour and focus**
- Colours only from `src/styles/tokens.css` (`light-dark()`, both themes). Text reaches 4.5:1 on
  every surface it sits on, `--ink` and `--mute` 7:1 on the bench, fields and controls; borders
  that show where a field is, and focus rings, 3:1. A new colour pair gets a row in
  `src/styles/__tests__/tokens.spec.ts`.
- Nothing is told by colour alone: add text, an icon or a shape.
- States shown with a background, a shadow or a colour (selected, pressed, on, current) also get a
  rule in `@media (forced-colors: active)` with system colours (`Highlight`, `HighlightText`,
  `Canvas`, `CanvasText`, `GrayText`): the one place where colours outside `tokens.css` belong.

**Layout, zoom and motion**
- Usable at 320 px without scrolling sideways, at 200% and 400% zoom, in both orientations, and
  with the WCAG 1.4.12 text spacing: no fixed heights on text, no text cut off.
- Targets at least 24×24 px, `--tap` (44 px) wherever the layout allows. Body and field text at
  16 px, secondary text at least 14 px.
- Motion follows `prefers-reduced-motion` (`base.css` stops transitions and animations); nothing
  flashes, scrolls or plays by itself.

### Tests and review

- A new component, dialog, state or interaction gets tests in `e2e/accessibility.spec.ts`: an axe
  scan of each new state (in both themes when it brings new colours) and, for an interaction,
  where the focus goes and what is announced. End-to-end tests find elements by role and name
  (`getByRole`), which also checks that the names are right.
- Before committing a change to the interface, besides the checks above: go through it with the
  keyboard alone, at 320 px, and in dark and high contrast mode (`forced-colors` in the browser's
  developer tools). For a new kind of control or interaction, also try it with a screen reader
  (NVDA or VoiceOver), or say in the pull request that it wasn't done.
- The pull request template (`.github/pull_request_template.md`) repeats this checklist; leave
  no box unticked without a reason.

See `README.md` for commands and project structure.
