# Accessibility remediation report

Date: 1 December 2026 · Reference: WCAG 2.2 AA (requirement), AAA where reasonable · Initial
audit: [`audit.md`](audit.md)

## 1. Summary

All 31 issues in the audit were addressed in the code. The fixes start from the shared components
(base styles, colour tokens, dialog, toast, shortcuts) and from there extend to the whole page.
Features, text and appearance remain as before: colours changed only where contrast required it,
and only slightly.

| | Before | After |
|---|---|---|
| axe WCAG A/AA violations (12 states) | 1 | **0** |
| axe best-practice violations | 31 nodes | **0** |
| AAA contrast (7:1), nodes below threshold | 229 | 61 (identity colours, see §8) |
| Actions after which the focus lands on `<body>` | 5 measured, plus the arrows pressed in the editor | **0** |
| Toasts read by screen readers | not reliably | live region always present |
| States invisible in high contrast | 5 | **0** |
| Unit / e2e tests | 107 / 29 | 124 / 49 |

The "before" scan was run on commit `1b29061`, extracted with `git archive` into a temporary
folder, with the same script and the same 12 states as the "after" one. In both, the script waits
for transitions to end, to avoid the false positives described in the audit.

This is **not** a certificate of conformance: the checks with screen readers and real devices
(§9) are still to be done.

## 2. Fixes made

### High severity

| ID | Fix | Files | Verified by |
|---|---|---|---|
| A11Y-01 | When the matchup shown changes and the focus was in the editor (Duplicate, Delete matchup, ← →), the focus goes to the tab of the matchup now shown, or to "Add the first one" | `MatchupSection.vue`, `MatchupTabs.vue` (`focusSelected`) | e2e *keeps the focus when the editor is rebuilt…* |
| A11Y-02 | Undo, Move earlier/later, Download A4 PDF, arrows and Download PNG use `aria-disabled`, looking the same as `disabled` and doing nothing when pressed; after "Remove image" the focus goes to "Add image" | `base.css`, `AppBar.vue`, `MatchupEditor.vue`, `PrintSheet.vue`, `CardNavigator.vue` | e2e *keeps the focus on buttons that their own action makes unavailable*, *moves the focus to "Add image"…* |
| A11Y-03 | `AppDialog.open(returnFocusTo)`: if on closing the focus would stay in the dialog or on `<body>`, it goes to the given target; for a new deck that's the deck selector | `AppDialog.vue`, `DeckDialog.vue`, `DeckBar.vue` | e2e *puts the focus on the deck selector after naming a new deck* |
| A11Y-04 | The toast always stays in the accessibility tree: hidden with opacity, not with `display: none`; only the text of the `status` region changes | `ToastHost.vue` | e2e *hear the toasts: their live region is in the page while idle* |
| A11Y-05 | New `--line-field` token for the borders of fields, selects, textareas and switches (3.02–3.61:1); `--line-hover` raised to 4.5:1 (link underlines too) | `tokens.css`, `base.css`, `ToggleSwitch.vue` | `tokens.spec.ts` |
| A11Y-06 | `forced-colors` rules with `Highlight`/`HighlightText` for the current tab, current thumbnail, pressed colours, chosen theme, switch, cards in the plan, unavailable buttons | `MatchupTabs.vue`, `PrintSheet.vue`, `ColorPicker.vue`, `ThemeSwitcher.vue`, `ToggleSwitch.vue`, `CardPicker.vue`, `base.css` | e2e *high contrast mode…*, screenshots §6 |

### Medium severity

| ID | Fix | Files | Verified by |
|---|---|---|---|
| A11Y-07 | Shortcuts don't act while a modal dialog or a menu is open | `useShortcuts.ts` | e2e *leaves the page behind an open dialog alone* |
| A11Y-08 | Every card has an accessible description tied to − and + ("1 of 2 coming in", "2 coming in, not in the deck list"); the visible number and "/2" hidden from screen readers; after each change a single announcement: card, copies, balance. `BalanceHint` is no longer a separate live region, which would have overlapped | `CardPicker.vue`, `BalanceHint.vue`, `useBalanceText.ts` | e2e *hear how many copies of a card are in the plan…* |
| A11Y-09 | New shared live region (`ScreenReaderAnnouncer` + `announce()`): undo, moves ("Moved to position 2 of 4."), card shown ("Card 3 of 4: Living End."), image added or removed, text too long, new version available | `useAnnouncer.ts`, `ScreenReaderAnnouncer.vue`, `useUndo.ts`, `useCardStep.ts`, `MatchupEditor.vue`, `MatPanel.vue`, `UpdatePrompt.vue` | e2e *hear the result of moves, of the arrows and of undo* |
| A11Y-10 | Deck bar as `<section aria-label="Deck">`, print sheet as a titled `<section>`, `<div>` instead of `<header>`/`<footer>` in the dialog, update banner as a region | `DeckBar.vue`, `PrintSheet.vue`, `AppDialog.vue`, `UpdatePrompt.vue` | e2e *find every part of the page among its landmarks*, axe |
| A11Y-11 | "Skip to the matchup editor" skip link, visible on focus; moves the focus to `<main>` without changing the address | `App.vue`, `base.css` | e2e *skips the bars and previews with the first Tab* |
| A11Y-12 | Solved by A11Y-02: the mat's buttons stay reachable even without matchups | `CardNavigator.vue`, `PrintSheet.vue` | axe *no matchups* |
| A11Y-13 | A name per side: "Add a card coming in" / "going out"; the result is announced even when the card is already at the limit | `CardPicker.vue`, `en.ts` | e2e (combobox by name) |
| A11Y-14 | Mana red `#d34a2f` → `#cf492e` (4.52:1 with white); tests on the pips | `colors.ts`, `colors.spec.ts` | `colors.spec.ts` |
| A11Y-15 | Toasts of 5 s (8 s with Undo), paused under the pointer or with the focus, closed with Esc; 96 px of bottom `scroll-padding` so the focus doesn't end up under the toast | `useToast.ts`, `ToastHost.vue`, `useShortcuts.ts`, `base.css`, `App.vue`, `MatPanel.vue` | e2e *closes the toast with Esc* |

### Low severity

| ID | Fix |
|---|---|
| A11Y-16 | "Remove image"; the image buttons in a labelled `role="group"` |
| A11Y-17 | Preview: "Preview of the card for Izzet Murktide" (or "…empty card: this deck has no matchups yet") |
| A11Y-18 | Position read as "Card 1 of 4" instead of "1 / 4" |
| A11Y-19 | `--mute` `#665c4e` → `#5b5246` (7.04:1), dark `#b2a99a` → `#bbb3a6` (7.05:1 on controls) |
| A11Y-20 | Field focus: solid 2 px ring (border + 1 px) plus the halo; the same for open selects and open menus |
| A11Y-21 | Link underline at 4.5:1 (from `--line-hover`) |
| A11Y-22 | 17 px title below 400 px (full "SIDEBOARDING" at 320 px); "On the card" on one line and a switch that doesn't shrink |
| A11Y-23 | `.hint`, switch, sheet summary and "/2" from 13 to 14 px |
| A11Y-24 | +/− at 44×44 px (`--tap`); switch area 32 px tall, with negative margins, without changing the layout |
| A11Y-25 | `aria-keyshortcuts` on Undo and the arrows; a "Keyboard shortcuts" section in About & privacy |
| A11Y-26 | `lang="it"` on the name of the Garante |
| A11Y-27 | Fixed "Deck list" label; the count is in the field's description |
| A11Y-28 | Visually hidden `<h2>` "Card previews", which also names the region |
| A11Y-29 | Text rewritten: hints for empty lists, list format ("Magic Online (MTGO)"), image and copy errors with what to do |
| A11Y-30 | `useId()` for the colours label |
| A11Y-31 | `@media (prefers-contrast: more)` in `tokens.css`: stronger lines and secondary text |

## 3. Pages and components changed

The app has a single page; every level of it was touched.

- **Shared styles:** `src/styles/tokens.css`, `src/styles/base.css`
- **Structure:** `src/App.vue`
- **Site bar and dialogs:** `AppBar.vue`, `AboutDialog.vue`, `AppDialog.vue`, `DeckDialog.vue`,
  `DeckListInput.vue`
- **Deck bar:** `DeckBar.vue`
- **Mat and printing:** `MatPanel.vue`, `CardNavigator.vue`, `PrintSheet.vue`
- **Editor:** `MatchupSection.vue`, `MatchupTabs.vue`, `MatchupEditor.vue`, `CardPicker.vue`,
  `ColorPicker.vue`, `BalanceHint.vue`
- **Shared UI:** `ToastHost.vue`, `ToggleSwitch.vue`, `ThemeSwitcher.vue`, `UpdatePrompt.vue`
- **Logic:** `useShortcuts.ts`, `useToast.ts`, `src/domain/colors.ts` (`contrastRatio`, mana red)
- **Text:** `src/i18n/locales/en.ts`
- **New:** `ScreenReaderAnnouncer.vue`, `useAnnouncer.ts`, `useUndo.ts`, `useCardStep.ts`,
  `useBalanceText.ts`, `src/styles/__tests__/tokens.spec.ts`, `e2e/accessibility.spec.ts`
- **Documentation:** `README.md` (Accessibility section), `AGENTS.md` (rules to maintain it), this
  folder
- **Dependencies:** `@axe-core/playwright` (development only: it doesn't enter the bundle, so
  neither the privacy notice nor `licenses.txt` change)

The uncommitted changes already present before the audit (save warning in the deck bar, `warning`
icon, related test) were kept and covered by the new tests.

## 4. Automated test results

Run at the end, in the order required by `AGENTS.md`:

| Check | Result |
|---|---|
| `npm run typecheck` | no errors |
| `npm run lint` | no errors |
| `npm run format:check` | all files conform |
| `npm test` | 124 tests passed (17 files) |
| `npm run build` | completed |
| `npm run test:e2e` | 49 tests passed (29 existing + 20 new) |

### What the new tests check

`e2e/accessibility.spec.ts` (20 tests):

- **axe, WCAG 2.0–2.2 A/AA rules + best practices, none turned off** (`withTags`, no
  `disableRules` or `exclude`): page in light and dark theme, at 1280, 390 and 320 px; Settings,
  About & privacy, Edit deck, ⋯ menu; switches off with a toast; new deck without a list; no
  matchups; failed save warning.
- **Keyboard:** skip link; focus kept after Duplicate, Delete matchup, arrows, Move to the end,
  last Undo, PDF, Remove image, closing the editor of a new deck; shortcuts ignored behind a
  dialog; Esc closes the toast.
- **Screen readers:** description of copies on the +/− buttons, announcements after changes,
  moves, arrows and undo; toast live region present from the start; preview name and position;
  landmarks (a single banner even with a dialog open).
- **High contrast:** different backgrounds for the current tab, pressed colour, switch on, chosen
  theme with `forced-colors: active`.
- **Small screens:** no sideways scrolling and full title at 320 px; no text cut off with WCAG
  1.4.12 spacing at 1280 and 390 px; every target at least 24×24 px.

`src/styles/__tests__/tokens.spec.ts` (15 tests): reads `tokens.css` and checks, in both themes,
14 colour pairs (AAA text, AA text, field borders 3:1, focus rings 3:1), plus that
`prefers-contrast: more` raises the contrast of every token it changes.
`src/domain/__tests__/colors.spec.ts`: `contrastRatio` on known pairs and pip letters at 4.5:1.

During the work the new tests found a regression introduced by the fixes themselves: at 320 px the
squeezed switch made the page scroll sideways. It was fixed (`flex: none`) before closing.

## 5. Contrasts changed

| Token | Before | After | Contrast (light / dark) |
|---|---|---|---|
| `--mute` | `#665c4e` / `#b2a99a` | `#5b5246` / `#bbb3a6` | 6.02 → 7.04 on `--bg` / 6.30 → 7.05 on `--control` |
| field border | `--line-strong` 1.82 / 1.78 | `--line-field` `#958d7e` / `#757168` | 3.02 / 3.01 (minimum on the surfaces) |
| `--line-hover` | `#9d9382` / `#7a7266` | `#777063` / `#958e85` | 2.79 → 4.51 / 3.70 → 5.42 |
| pip R | `#d34a2f` | `#cf492e` | 4.38 → 4.52 |

## 6. Manual checks actually carried out

All in a real browser (Edge, Chromium), with Playwright scripts and screenshots examined by eye:

- **Full keyboard path:** tab order (skip link → Undo → About → Settings → deck → Edit deck → ⋯ →
  arrows → PNG → thumbnails → PDF → tabs → editor), menu with arrows/Home/End/Esc, dialogs with Esc
  and focus return, every editor action.
- **Focus after every action**, before and after. Before, it landed on `<body>` after Duplicate,
  Delete matchup, Download A4 PDF, Remove image and closing the editor of a new deck; after, it
  always stays on a sensible element (current tab, pressed button, "Add image", deck selector).
- **Accessibility tree** (ARIA snapshot of the page) before and after.
- **Emulated high contrast** (`forced-colors: active`): screenshots of the page and of Settings,
  before (invisible states) and after (states in `Highlight`).
- **Reflow** at 320 px, phone in landscape 844×390 with a dialog open, zoom equivalent to 400%.
- **WCAG 1.4.12 text spacing** at 1280 and 390 px.
- **Target sizes** of every visible control at 390 px.
- **Light and dark themes**, with field focus ring and skip link visible.
- **Contrasts** of every token calculated with the WCAG formula.

## 7. WCAG 2.2 criteria after the work

Verified with automated tests and manual checks in Chromium, without real screen readers (§9).

**Level A and AA — met:** 1.1.1, 1.3.1, 1.3.2, 1.3.3, 1.3.4, 1.4.1, 1.4.2, 1.4.3, 1.4.4, 1.4.5,
1.4.10, 1.4.11, 1.4.12, 1.4.13, 2.1.1, 2.1.2, 2.1.4, 2.2.1, 2.2.2, 2.3.1, 2.4.1, 2.4.2, 2.4.3,
2.4.4, 2.4.6, 2.4.7, 2.4.11, 2.5.1, 2.5.2, 2.5.3, 2.5.7, 2.5.8, 3.1.1, 3.1.2, 3.2.1, 3.2.2, 3.2.3,
3.2.4, 3.2.6, 3.3.1, 3.3.2, 3.3.3, 3.3.4, 3.3.7, 3.3.8, 4.1.2, 4.1.3.
**Not applicable:** 1.2.1–1.2.5 (no audio or video), 1.3.5 (no personal data), 2.4.5 (single
page), 2.5.4 (no motion input). 4.1.1 is obsolete in WCAG 2.2.

Notes: for 2.2.1 the toasts aren't a time limit on a task: they pause under the pointer and with
the focus, close with Esc, and what they offer (Undo) stays available without limits in the bar
and with Ctrl+Z. For 2.5.3 the colour buttons show the mana letters (symbols) and are named
"White", "Blue"…: a choice assessed in the audit (§4).

**Level AAA:**

| Criterion | State |
|---|---|
| 1.4.6 Contrast (Enhanced) | Partly: main and secondary text at 7:1 on the main surfaces; the identity bronze, green, red and orange stay between 5.3 and 6.6:1 |
| 1.4.8 Visual Presentation | Partly: lines up to 960 px in the editor; no justified text; line height 1.5 |
| 2.1.3 Keyboard (No Exception) | Met |
| 2.2.3 No Timing | Not met: toasts close by themselves (but pause with pointer or focus and everything stays available elsewhere) |
| 2.3.3 Animation from Interactions | Met (`prefers-reduced-motion`) |
| 2.4.8 Location | Not applicable (single page; current deck and matchup always shown) |
| 2.4.10 Section Headings | Met |
| 2.4.12 Focus Not Obscured (Enhanced) | Partly: only the toast, for a few seconds, may cover the bottom of the window; Esc closes it |
| 2.4.13 Focus Appearance | Met: solid 2 px rings, above 3:1 on every surface |
| 2.5.5 Target Size (Enhanced) | Partly: 44×44 px almost everywhere; switches 32 px, select options 40 px |
| 3.1.3–3.1.5 | Magic jargon suited to the audience; abbreviations spelled out (MTGO) |
| 3.3.5 Help | Met: hints under the fields, shortcuts in About |

## 8. Issues still open

- **AAA contrast of the identity colours** (bronze of the main buttons 5.8:1, bronze text 5.5:1,
  IN green 5.3:1, OUT red 6.2:1, "/2" on coloured chips 5.4–6.3:1). Bringing them to 7:1 would
  visibly darken the palette; AA is comfortably met. A design decision to make.
- **Undo button in the toast:** from the keyboard it can't be reached before the toast disappears.
  Equivalents stay always available: Undo in the bar and Ctrl+Z, now listed in About.
- **"Add a card" placeholder truncated at 320 px** ("Other card, e.g. 2 Dure…"): it's only an
  example, the accessible name is complete.
- **New version banner:** checked in the code, not in a real update (it needs two published
  versions).
- **Exported cards (PNG/PDF):** they're images without text; the alternative is "Copy guide as
  text".

## 9. Checks that need a person

To do before declaring the site accessible to assistive technology users:

1. **NVDA + Firefox and Chrome, JAWS + Chrome (Windows):** reading of announcements (copies and
   balance after +/−, "Moved to position…", "Card 3 of 4…", "Last change undone."), reading of
   toasts, ⋯ menu in focus mode, "On the card" switches, `<select>` with `appearance:
   base-select`, card descriptions, the shortcuts section.
2. **VoiceOver on macOS (Safari) and iOS:** the same points, plus `popover`, `<dialog>` and
   `field-sizing`, which Safari supports differently; the rotor for headings and landmarks.
3. **TalkBack on Android:** +/− steppers, full-screen dialogs, scrolling gestures.
4. **Real Windows high contrast**, light and dark themes: here only emulated.
5. **Voice control** (Voice Access, Dragon, Voice Control): "click One more Kor Firewalker", "click
   Red", "click Add".
6. **Text-only zoom** in Firefox at 200% and system magnifiers.
7. **User testing**, including people with cognitive disabilities, on the "paste the list → pick
   the cards → print" flow.

## 10. How to keep it accessible

After this work, accessibility became a structural requirement of the project:

- the binding rules for every change are in `AGENTS.md`, section *Accessibility*, and the pull
  request template (`.github/pull_request_template.md`) repeats its checklist;
- regressions are stopped by lint (`eslint-plugin-vuejs-accessibility`), an axe scan at the end of
  every end-to-end test, the accessibility tests and the static guards, all in CI: the list is in
  this folder's [`README.md`](README.md);
- accepted exceptions are in a register, in the same file, and need the owner's consent; no rule is
  turned off to get a test through;
- every new dialog, panel or state goes into the scans of `e2e/accessibility.spec.ts`;
- repeat the checks in §9 at every big change to the interface, and at least once a year with new
  browser and screen reader versions;
- a new language (`src/i18n/locales/`) must also translate the text read only by screen readers
  (`announce`, descriptions, skip link), which the language test already requires.
