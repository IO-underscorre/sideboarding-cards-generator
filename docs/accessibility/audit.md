# Accessibility audit — Sideboarding Cards Generator

Date: 1 December 2026 · Reference: WCAG 2.2 level AA (requirement), AAA where reasonable (goal) ·
State of the code: `main` at `1b29061`, plus the not yet committed changes to the save warning
(deck bar).

This document describes the state **before** the work. The fixes and final results are in
[`remediation-report.md`](remediation-report.md).

## 1. Scope and method

### What the site is

A single-page application (Vue 3 + Pinia + vue-i18n, Vite build, PWA) with no server and no
accounts. There is one page, with three levels (site bar, deck bar, matchup) and three modal
dialogs. There are no routes and no authenticated areas: the `#about` and `#privacy` addresses
only open the About & privacy dialog.

### Map of the areas analysed

| Area | Components | States checked |
|---|---|---|
| Page structure | `index.html`, `App.vue`, `main.ts` | two columns (≥ 900 px), one column, 600 px, 390 px, 320 px, landscape 844×390 |
| Site bar | `AppBar.vue` | Undo available and unavailable, long and short title |
| Deck bar | `DeckBar.vue`, `MenuButton.vue`, `SelectBox.vue` | sample deck, ⋯ menu opened with mouse and keyboard, failed save warning |
| Edit deck dialog | `DeckDialog.vue`, `DeckListInput.vue`, `AppDialog.vue` | opened from Edit deck and from New deck, closed with Esc, Done, click outside |
| Settings dialog | `SettingsDialog.vue`, `ThemeSwitcher.vue`, `LocaleSwitcher.vue` | automatic/light/dark theme, import of an invalid file |
| About & privacy dialog | `AboutDialog.vue`, `RichText.vue` | opened from the button and from `#privacy` |
| Preview (mat) | `MatPanel.vue`, `CardCanvas.vue`, `CardNavigator.vue` | 1 of 4, deck without matchups, text too long |
| Print sheet | `PrintSheet.vue` | thumbnails, PDF being prepared |
| Matchup editor | `MatchupSection.vue`, `MatchupTabs.vue`, `MatchupEditor.vue`, `CardPicker.vue`, `ColorPicker.vue`, `BalanceHint.vue`, `ToggleSwitch.vue` | balanced and unbalanced plan, cards at the limit, card typed by hand, subtitle and notes off the card, image added and removed, no matchups |
| Messages | `ToastHost.vue`, `UpdatePrompt.vue`, save warning | plain toast and with Undo |
| Styles and themes | `tokens.css`, `base.css` | light, dark, `forced-colors: active` (emulated), `prefers-reduced-motion` |
| Content | `src/i18n/locales/en.ts` | all interface text |

**Not verifiable in this environment:** the "new version available" banner in a real case (it
needs two builds published one after the other: checked only in the code); behaviour with screen
readers, speech synthesis and real devices (see §6).

### Tools

- **axe-core 4.14** through `@axe-core/playwright` (added as a development dependency), with the
  tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `wcag2aaa` and `best-practice`, on
  12 states of the app.
- **Playwright** (Edge) for scripted checks: where the focus lands after each action, tab order,
  reflow at 320 px, WCAG 1.4.12 text spacing, target size, `forced-colors` emulation, accessibility
  tree snapshots.
- **Contrast calculation** of every colour token in `tokens.css`, in both themes, on the surfaces
  where they appear (dedicated script, WCAG 2.x formula).
- **Reading the code** of every component, style and message.

## 2. Results of the initial automated scan

| State | Real A/AA violations | Other findings |
|---|---|---|
| Desktop, light theme | — | `region` (deck bar outside landmarks), AAA contrast |
| Desktop, dark theme | — ¹ | as above |
| Settings, About, Edit deck open | — ¹ | `landmark-banner-is-top-level` (header inside the dialog) |
| ⋯ menu open | — ¹ | `landmark-no-duplicate-banner`, `landmark-unique` |
| Phone 390 and 320 px | — | `region` (the print sheet too) |
| No matchups | `scrollable-region-focusable` (2.1.1) | |

¹ The scan reported dozens of `color-contrast` errors in the dark theme and in dialogs. They are
**false positives**: colours measured halfway through a CSS transition (theme change, dialog
opening). Checked separately by calculating the token contrasts: all text passes AA. The final
test waits for animations to end before measuring.

The absence of automated violations doesn't prove accessibility: almost all the issues below were
found with manual and scripted checks.

## 3. Issues found

Severity: **Critical** prevents the use of an important feature · **High** significant barrier ·
**Medium** harms the experience · **Low** quality improvement.

No critical issues came up: every feature can be used from the keyboard and has an accessible
name. The most serious issues concern lost focus, messages that don't reach screen readers and
states that are invisible in high contrast mode.

### A11Y-01 — Focus is lost when the matchup editor is rebuilt

- **Component:** `MatchupSection.vue` (editor with `:key="store.matchup.id"`)
- **Issue:** after **Duplicate**, **Delete matchup** or the ← → arrows pressed while the focus is
  in the editor, the focus ends up on `<body>`. Verified: `after Duplicate: BODY`, `after Delete
  matchup: BODY`.
- **WCAG:** 2.4.3 Focus Order (A)
- **Severity:** High
- **Impact:** keyboard and screen reader users lose their place and have to start again from the
  top of the page; the screen reader says nothing.
- **Technical cause:** the editor is keyed by matchup id, so on a change of matchup Vue destroys
  the button that had the focus.
- **Solution:** when the matchup shown changes and the focus would be lost, move it to the tab of
  the matchup now selected (or to the "Add the first one" button if none are left).

### A11Y-02 — Focus is lost when a button disappears or disables itself

- **Components:** `MatchupEditor.vue` (Remove), `PrintSheet.vue` (Download A4 PDF),
  `MatchupEditor.vue` (Move earlier/later), `AppBar.vue` (Undo), `CardNavigator.vue`
- **Issue:** **Remove** (image) is removed from the DOM as soon as it's pressed; **Download A4
  PDF** is disabled while the PDF is being prepared; **Move earlier/later** and **Undo** are
  disabled when they reach the end. Verified: `after removing the image: BODY`, `while preparing
  the PDF: BODY`.
- **WCAG:** 2.4.3 Focus Order (A), 2.4.7 Focus Visible (AA)
- **Severity:** High
- **Impact:** as A11Y-01: the place where the user was working disappears.
- **Technical cause:** `disabled` takes the button out of the focus order; `v-if` takes it out of
  the DOM.
- **Solution:** for buttons that become unavailable through their own action, use
  `aria-disabled` (stays focusable, is read as "unavailable" and the action does nothing), as the
  +/− buttons already do; after Remove, move the focus to "Add image".

### A11Y-03 — Closing the editor of a new deck loses the focus

- **Components:** `DeckBar.vue`, `AppDialog.vue`, `MenuButton.vue`
- **Issue:** ⋯ → **New deck** opens the editor; on closing, the `<dialog>` returns the focus to the
  element that had it before, i.e. the menu item, which is however hidden. The focus goes to
  `<body>` (verified).
- **WCAG:** 2.4.3 Focus Order (A)
- **Severity:** High
- **Technical cause:** the native focus return points to an element that's no longer visible.
- **Solution:** let whoever opens the dialog say where to return; for a new deck, the deck
  selector, which confirms the name just given.

### A11Y-04 — Toast messages aren't announced reliably

- **Component:** `ToastHost.vue`
- **Issue:** the `role="status"` region sits inside a container with `hidden` (`display: none`).
  While the toast is hidden the region doesn't exist in the accessibility tree (verified:
  `checkVisibility() === false`, empty snapshot); when it appears, region and text arrive together
  and many screen readers read nothing.
- **WCAG:** 4.1.3 Status Messages (AA)
- **Severity:** High
- **Impact:** "Deck deleted", "Deck imported", "Invalid file", "Guide copied", "Couldn't create the
  PDF" and the other messages may never reach someone who can't see the screen.
- **Technical cause:** a live region must be present, even empty, before its content changes.
- **Solution:** keep the toast always in the tree (visually hidden, without `display: none`) and
  change only its text.

### A11Y-05 — Low-contrast field borders

- **Components:** `base.css` (input, select, textarea), `ToggleSwitch.vue`
- **Issue:** the `--line-strong` border has a contrast of 1.82:1 on the background and 1.95:1 on the
  field (dark theme 1.78–2.13:1). For a text field the border is what makes it recognisable.
- **WCAG:** 1.4.11 Non-text Contrast (AA) — 3:1 required
- **Severity:** High
- **Impact:** people with low vision struggle to see where the fields are (opponent name, notes,
  deck list, add card) and the "off" state of the switch.
- **Solution:** a token dedicated to field borders (`--line-field`) at 3:1, without weighing down
  buttons and chips, which already have text identifying them; an even stronger hover.

### A11Y-06 — States invisible in high contrast mode (forced colors)

- **Components:** `ThemeSwitcher.vue`, `MatchupTabs.vue`, `PrintSheet.vue`, `ColorPicker.vue`,
  `ToggleSwitch.vue`, `CardPicker.vue`
- **Issue:** with `forced-colors: active` (Windows high contrast) the chosen theme, the current
  matchup tab, the current thumbnail, the pressed colours and the position of the "On the card"
  switch can no longer be told apart. Verified with emulation: all colour buttons identical, the
  switch knob disappears.
- **WCAG:** 1.4.1 Use of Color, 1.4.11 Non-text Contrast (in the context of user settings);
  Inclusive Design best practice
- **Severity:** High for high contrast users: they can't tell whether the notes will be printed or
  which matchup they're editing.
- **Technical cause:** states are shown with backgrounds, `box-shadow` and border colours, which
  the browser replaces with system colours.
- **Solution:** `@media (forced-colors: active)` rules using the system colours
  `Highlight`/`HighlightText` for selected, pressed and active states.

### A11Y-07 — Shortcuts act behind open dialogs

- **Component:** `useShortcuts.ts`
- **Issue:** with a dialog open, ← → change the card under the dialog and Ctrl+Z undoes changes
  that can't be seen. Verified: arrow → in About & privacy → the card goes from Izzet Murktide to
  Hammer Time.
- **WCAG:** 3.2 Predictable (unexpected behaviour; no specific criterion violated)
- **Severity:** Medium
- **Solution:** ignore shortcuts while a modal dialog is open, and the arrows inside a menu.

### A11Y-08 — The number of copies isn't tied to the +/− buttons

- **Component:** `CardPicker.vue`
- **Issue:** tabbing through, one hears only "One more Kor Firewalker, button": the number of copies
  chosen (`<b>`) isn't associated with the buttons; "/2" (copies in the list) is read "slash 2";
  cards typed by hand don't say they're outside the list. After a press, only the overall balance
  is heard.
- **WCAG:** 1.3.1 Info and Relationships (A), 4.1.3 Status Messages (AA)
- **Severity:** Medium
- **Impact:** it's the app's main interaction: with a screen reader you can't tell how many copies
  of a card are in the plan without exploring the text.
- **Solution:** an accessible description for each card ("1 of 2 coming in", "2 coming in, not in
  the deck list") tied to the buttons; after each change a single announcement with card, copies
  and balance.

### A11Y-09 — State changes not announced

- **Components:** `AppBar.vue` (Undo), `MatchupEditor.vue` (Move), `CardNavigator.vue` and arrows
  (previous/next card), `MatPanel.vue` (text too long warning), `UpdatePrompt.vue`
- **Issue:** Undo, moving a matchup, changing card with the arrows and the appearance of the "Very
  long text" warning produce no message for screen readers. The update banner uses `role="status"`
  but is inserted already filled, so it usually isn't read.
- **WCAG:** 4.1.3 Status Messages (AA)
- **Severity:** Medium
- **Solution:** a single hidden live region (`role="status"`), always present, and an `announce()`
  function for these events.

### A11Y-10 — Content outside landmarks and wrong landmarks in dialogs

- **Components:** `DeckBar.vue`, `PrintSheet.vue`, `AppDialog.vue`
- **Issue:** the deck bar (and on phones the print sheet) isn't in any landmark; `<header>` and
  `<footer>` inside the dialog become a second "banner" and a "contentinfo".
- **WCAG:** 1.3.1 Info and Relationships (A); axe `region`, `landmark-*`
- **Severity:** Medium
- **Solution:** deck bar and print sheet as named `<section>`s; `<div>` instead of header/footer in
  the dialog.

### A11Y-11 — No skip link

- **Component:** `App.vue`
- **Issue:** before the editor there are 12 to 16 tab stops (site bar, deck bar, preview, one
  thumbnail per card, PDF). Verified with the tab order.
- **WCAG:** 2.4.1 Bypass Blocks (A) — strictly met by the landmarks, but only for assistive
  technology users
- **Severity:** Medium
- **Solution:** a "Skip to the matchup editor" link, visible on focus, as the first element.

### A11Y-12 — The mat scrolls but can't be reached from the keyboard without matchups

- **Component:** `MatPanel.vue`
- **Issue:** with a deck without matchups all the mat's controls are `disabled`; the column scrolls
  but contains nothing focusable.
- **WCAG:** 2.1.1 Keyboard (A); axe `scrollable-region-focusable`
- **Severity:** Medium
- **Solution:** solved with `aria-disabled` (A11Y-02): the buttons stay reachable.

### A11Y-13 — "Add a card" fields with the same name and no visible label

- **Component:** `CardPicker.vue`
- **Issue:** two "Add a card" comboboxes and two "Add" buttons with the same name; the only visible
  label is the placeholder, which disappears while typing.
- **WCAG:** 2.4.6 Headings and Labels (AA), 3.3.2 Labels or Instructions (A)
- **Severity:** Medium
- **Solution:** an accessible name that says the side ("Add a card coming in" / "going out"); an
  announcement of the result after submitting, even when the card is already at the limit.

### A11Y-14 — White "R" on pressed red: 4.38:1

- **Component:** `ColorPicker.vue` (`PIP_COLORS` in `src/domain/colors.ts`)
- **Issue:** the letter R (16 px, bold) on the pressed red button has 4.38:1. G is at 4.57:1.
- **WCAG:** 1.4.3 Contrast (Minimum) (AA)
- **Severity:** Medium
- **Solution:** darken the red imperceptibly (`#d34a2f` → `#cf492e`, 4.52:1) and add a pip check to
  the colour tests.

### A11Y-15 — Timed toasts, not pausable, may cover the focus

- **Components:** `useToast.ts`, `ToastHost.vue`, `UpdatePrompt.vue`
- **Issue:** the toast disappears after 2.8 s (6 s if it offers Undo), doesn't pause under the
  pointer or on focus, doesn't close with Esc; fixed at the bottom, it may cover the focused
  element. The Undo button in the toast is at the end of the DOM: from the keyboard it can't be
  reached in time (Undo in the bar and Ctrl+Z remain available).
- **WCAG:** 2.2.1 Timing Adjustable (A), 2.4.11 Focus Not Obscured (AA)
- **Severity:** Medium
- **Solution:** longer durations (5 s and 8 s), pause with pointer or focus on the toast, close with
  Esc, `scroll-padding` so the focus doesn't end up under the toast.

### A11Y-16 — Ambiguous "Remove", image label not associated

- **Component:** `MatchupEditor.vue`
- **Issue:** "Remove" doesn't say what it removes; "Card image (optional)" is a `<span>` not tied
  to the buttons.
- **WCAG:** 2.4.6 Headings and Labels (AA), 1.3.1 (A)
- **Severity:** Low
- **Solution:** "Remove image" and a labelled `role="group"`.

### A11Y-17 — Generic text alternative for the preview

- **Component:** `MatPanel.vue` / `CardCanvas.vue`
- **Issue:** "Preview of the selected card" doesn't say which card. The content is available in the
  editor anyway, and as text with "Copy guide as text".
- **WCAG:** 1.1.1 Non-text Content (A)
- **Severity:** Low
- **Solution:** "Preview of the card for Izzet Murktide".

### A11Y-18 — Position "1 / 4" read as "1 slash 4"

- **Component:** `CardNavigator.vue` · **Severity:** Low · **WCAG:** 1.3.1
- **Solution:** screen reader text "Card 1 of 4".

### A11Y-19 — Secondary text under 7:1 (AAA)

- **Component:** `tokens.css` (`--mute`: field labels, hints, counts)
- **Issue:** 6.02:1 on the light background, 6.30:1 on dark controls. AA is met.
- **WCAG:** 1.4.6 Contrast (Enhanced) (AAA)
- **Severity:** Low
- **Solution:** `#665c4e` → `#5b5246` (light), `#b2a99a` → `#bbb3a6` (dark): 7:1 on background,
  fields and controls, without losing the hierarchy against the main text.

### A11Y-20 — Thin focus indicator on fields

- **Component:** `base.css` · **WCAG:** 2.4.13 Focus Appearance (AAA) · **Severity:** Low
- **Issue:** a 1 px gold border plus a semi-transparent halo (halo contrast about 1.3:1).
- **Solution:** a solid 2 px ring (border + 1 px shadow) plus the halo.

### A11Y-21 — Link underline at 2.8:1

- **Component:** `base.css` · **Severity:** Low · **WCAG:** 1.4.1 (met, links are underlined)
- **Issue:** the underline, the only visual cue for links in text, is very light.
- **Solution:** it comes from the `--line-hover` token, raised to 4.5:1 (see A11Y-05).

### A11Y-22 — Reflow at 320 px: title truncated, switch on three lines

- **Components:** `AppBar.vue`, `ToggleSwitch.vue` · **WCAG:** 1.4.10 Reflow (AA, quality) ·
  **Severity:** Low
- **Issue:** "Sideboard…" truncated with an ellipsis; "On / the / card" on three lines.
- **Solution:** a slightly smaller title below 400 px; switch text on one line.

### A11Y-23 — 13 px text

- **Components:** `.hint`, switch, sheet summary, copies in the list · **Severity:** Low
  (readability)
- **Solution:** 14 px.

### A11Y-24 — Small targets

- **Components:** `CardPicker.vue` (+/− at 40×40 px), `ToggleSwitch.vue` (20 px tall)
- **WCAG:** 2.5.8 Target Size (Minimum) (AA, met: the switch through the spacing exception), 2.5.5
  Target Size (Enhanced) (AAA)
- **Severity:** Low
- **Solution:** +/− at 44×44 (the `--tap` token); switch hit area 32 px tall without changing the
  layout.

### A11Y-25 — Undocumented keyboard shortcuts

- **Components:** `AppBar.vue`, `CardNavigator.vue`, About & privacy · **Severity:** Low
- **Issue:** Ctrl+Z and ← → exist but aren't mentioned anywhere.
- **Solution:** `aria-keyshortcuts` on the buttons and a "Keyboard shortcuts" section in About.

### A11Y-26 — Italian name without `lang`

- **Component:** `AboutDialog.vue` ("Garante per la protezione dei dati personali") ·
  **WCAG:** 3.1.2 Language of Parts (AA; proper names are exempt) · **Severity:** Low
- **Solution:** `lang="it"` on the link, for correct pronunciation by speech synthesis.

### A11Y-27 — List summary inside the label

- **Component:** `DeckListInput.vue` · **Severity:** Low · **WCAG:** 2.4.6
- **Issue:** the field's name changes while typing ("Deck list 60 main · 15 side").
- **Solution:** a fixed "Deck list" label; the summary becomes part of the description.

### A11Y-28 — The mat has no heading

- **Component:** `MatPanel.vue` · **WCAG:** 2.4.10 Section Headings (AAA) · **Severity:** Low
- **Issue:** navigating by headings jumps from the title to the print sheet.
- **Solution:** a visually hidden `<h2>` "Card previews" that also names the region.

### A11Y-29 — Unclear or device-dependent text

- **Component:** `en.ts` · **WCAG:** 1.3.3 Sensory Characteristics (A), 3.1.4 Abbreviations (AAA),
  3.3.2 · **Severity:** Low
- **Issue:** "pick cards with a tap", "type them below" (assume touch and position); "MTGO" not
  explained; "Can't read this image" and "Couldn't copy the guide" don't say what to do.
- **Solution:** text rewritten keeping tone and meaning; "Magic Online (MTGO)".

### A11Y-30 — Hand-written ids

- **Components:** `MatchupEditor.vue` (`matchup-colors`) · **Severity:** Low (robustness)
- **Solution:** `useId()`, as in the rest of the code.

### A11Y-31 — No support for `prefers-contrast: more`

- **Component:** `tokens.css` · **Severity:** Low (Inclusive Design)
- **Solution:** stronger lines and secondary text for whoever asks the system for more contrast.

## 4. Assessed and left as they are

| Aspect | Assessment |
|---|---|
| The deck selector changes the content on `change` (3.2.2) | It's a change of content, not of context: the focus stays on the selector and it's the control's stated purpose. |
| ⋯ menu without `role="menu"` | A "disclosure" pattern with buttons, plus arrows, Home/End and Esc: robust and predictable; a `role="menu"` would impose more fragile semantics. |
| "W U B R G" colour buttons named "White", "Blue"… (2.5.3) | The letters are mana symbols; the full name is more useful for voice control too. |
| Click on the card name to add a copy | A mouse shortcut; from the keyboard and with screen readers there's the "One more …" button. |
| Deletions without confirmation (3.3.4) | They can be reversed: toast with Undo, Undo in the bar, Ctrl+Z (80 steps). |
| Cards exported as PNG/PDF | They're images for printing; the text equivalent is "Copy guide as text" and the editor itself. |
| `autocomplete="off"` (1.3.5) | No field collects personal data: the criterion doesn't apply. |
| Colours of the drawn cards | Fixed for printing, already covered by `src/domain/__tests__/colors.spec.ts` (AA). |
| Motion | No autoplay, carousel or flashing; short transitions, cancelled by `prefers-reduced-motion`. |
| Text with WCAG 1.4.12 spacing | No text cut off at 1280 and 390 px (verified with the override style). |
| Orientation | Not locked; 844×390 verified also with a dialog open. |

## 5. State of the WCAG 2.2 criteria before the work

**A and AA.** Not met: 1.3.1 (A11Y-08, A11Y-10), 1.4.3 (A11Y-14), 1.4.11 (A11Y-05), 2.1.1
(A11Y-12), 2.2.1 (A11Y-15, partly), 2.4.3 (A11Y-01/02/03), 2.4.11 (A11Y-15, partly), 4.1.3
(A11Y-04, A11Y-08, A11Y-09). Met: 1.1.1 (can be improved), 1.3.2, 1.3.3 (can be improved), 1.3.4,
1.4.1, 1.4.2, 1.4.4, 1.4.5, 1.4.10, 1.4.12, 1.4.13, 2.1.2, 2.1.4, 2.2.2, 2.3.1, 2.4.1 (through
landmarks), 2.4.2, 2.4.4, 2.4.5 (not applicable: single page), 2.4.6 (can be improved), 2.4.7,
2.5.1, 2.5.2, 2.5.3, 2.5.4, 2.5.7, 2.5.8, 3.1.1, 3.1.2, 3.2.1–3.2.4, 3.2.6, 3.3.1, 3.3.2 (can be
improved), 3.3.3, 3.3.4, 3.3.7, 3.3.8, 4.1.2. Not applicable: 1.2.x (no audio or video), 1.3.5 (no
personal data), 2.5.4 (no motion input).

**AAA assessed.** 1.4.6 (not met: A11Y-19), 1.4.8 (lines up to 960 px in the editor: partly),
2.1.3 (met), 2.2.3 (timed toasts: see A11Y-15), 2.3.3 (met), 2.4.10 (A11Y-28), 2.4.12 (met: no
fixed elements over the content, except the toast), 2.4.13 (A11Y-20), 2.5.5 (A11Y-24), 3.1.3–3.1.5
(Magic jargon suited to the audience; A11Y-29), 3.3.5 (hints present), 3.3.9 (not applicable).

## 6. Checks that need a person and real tools

These checks can't be done reliably in this environment and must be carried out by a person:

- **Screen readers:** NVDA + Firefox/Chrome and JAWS + Chrome on Windows, VoiceOver on macOS
  (Safari) and iOS, TalkBack on Android. To check above all: reading of toasts and announcements,
  ⋯ menu, `<select>` with `appearance: base-select`, dialogs, switches, +/− buttons.
- **Real Windows high contrast** (here only emulated with `forced-colors: active`).
- **Voice control** (Dragon, Windows/Android Voice Access, iOS Voice Control).
- **Text-only zoom** in Firefox at 200% and system magnification (Windows Magnifier, macOS Zoom).
- **Real touch devices**, with and without an external keyboard.
- **Safari**: support for `popover`, `<dialog>`, `field-sizing` and `:open`.
