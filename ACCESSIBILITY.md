# Accessibility

Accessibility is a requirement of the project, like the type check: WCAG 2.2 level AA for every
change, AAA where reasonable. The binding rules for whoever changes the code, people or agents, are
in "Accessibility" in [`CONTRIBUTING.md`](CONTRIBUTING.md). This file holds the automated checks,
the register of accepted exceptions, the known limitations and the manual checks.

The initial audit and remediation report (1 December 2026, 31 issues, all addressed) are in the git
history, removed in the commit that created this file.

## Automated checks

They block every regression: they fail locally and in CI (`.github/workflows/ci.yml`), which
publishes the site only when they pass.

| Check                                       | Where                                 | What it stops                                                                                                                                                                                                  |
| ------------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint, `eslint-plugin-vuejs-accessibility` | `npm run lint`, `eslint.config.ts`    | in templates: missing labels, clicks on non-interactive elements, positive `tabindex`, invalid ARIA, focus on hidden elements                                                                                  |
| ESLint, rules on tests                      | `eslint.config.ts`                    | axe imported outside `e2e/axe.ts`; narrowed scans (`disableRules`, `exclude`, `withRules`, `options`)                                                                                                          |
| axe at the end of every e2e test            | `e2e/fixtures.ts`, `e2e/axe.ts`       | any WCAG A/AA or best-practice violation in the state each test leaves the app in                                                                                                                              |
| Accessibility tests                         | `e2e/accessibility.spec.ts`           | axe on every state, focus, announcements, high contrast, reflow at 320 px, text spacing, target size; every language with axe, at 320 px (dialogs included, no text overflowing buttons) and with text spacing |
| Theme contrasts                             | `src/styles/__tests__/tokens.spec.ts` | colours under 7:1, 4.5:1 or 3:1, depending on use                                                                                                                                                              |
| Static guards                               | `src/__tests__/accessibility.spec.ts` | page language, blocked zoom, removed focus outlines, motion under `prefers-reduced-motion`                                                                                                                     |

## Register of exceptions

Every accepted departure from a rule or criterion. Adding one needs the repository owner's consent
and a comment in the code explaining why.

| Where                                                                                       | Rule or criterion                                                | Why it's accepted                                                                                                                                                            |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CardPicker.vue`, click on the card name                                                    | `click-events-have-key-events`, `no-static-element-interactions` | a mouse shortcut; the + button does the same from the keyboard and with screen readers, and a second tab stop per card would only be noise                                   |
| `AppDialog.vue`, click on the backdrop                                                      | same rules                                                       | closes the dialog with the mouse; from the keyboard there are Esc and Close                                                                                                  |
| `MenuButton.vue`, click on the menu                                                         | `no-static-element-interactions`                                 | delegation: closes the menu after a click on an item, which is a button                                                                                                      |
| `ToastHost.vue`, pointer and focus                                                          | `no-static-element-interactions`                                 | pauses the toast while it's being read; doesn't make it a control                                                                                                            |
| `App.vue`, `.editor:focus`                                                                  | outline removed (`src/__tests__/accessibility.spec.ts`)          | it's the target of the skip link, and of the focus when the toast closes and the place it came from is gone; the next Tab goes to the first control, which has its own focus |
| Bronze, IN green, OUT red, orange                                                           | WCAG 1.4.6 (AAA)                                                 | identity colours between 5.3 and 6.6:1: full AA, 7:1 would change their character                                                                                            |
| "W U B R G" colour buttons                                                                  | WCAG 2.5.3                                                       | the letters are mana symbols; the full name ("White") serves voice control better too                                                                                        |
| Toasts that close by themselves                                                             | WCAG 2.2.3 (AAA)                                                 | they pause under the pointer or focus, Esc closes them, Undo stays in the bar and on Ctrl+Z                                                                                  |
| Switches 32 px tall, the "i" after a label 32 × 32 px (`InfoTip.vue`), select options 40 px | WCAG 2.5.5 (AAA)                                                 | full AA (24 px); 44 px would change the layout of the fields, and would make the "i", a small sign beside its label, look like one more control (the owner's choice)         |

## Known limitations

- **Undo button in the toast:** from the keyboard it can't be reached before the toast disappears.
  Undo in the bar and Ctrl+Z stay always available, and are listed in About.
- **"Add a card" placeholder truncated at 320 px** ("Other card, e.g. 2 Dure…"): it's only an
  example, the accessible name is complete.
- **New version banner:** checked in the code, not in a real update (it needs two published
  versions).
- **Exported cards (PNG/PDF):** they're images without text; the alternative is "Copy guide as
  text".

## Manual checks

To do before publishing a visible change to the interface, in a few minutes:

1. **Keyboard:** the whole path with Tab, Shift+Tab, Enter, Space, arrows and Esc, no mouse; the
   focus is always visible and never ends up on the page.
2. **Zoom:** 200% and 400% (equivalent to 320 px), in portrait and landscape.
3. **Themes:** light, dark and Windows high contrast (or the developer tools' `forced-colors`
   emulation).
4. **Screen reader**, at least one: NVDA on Windows or VoiceOver on macOS/iOS. Name of every new
   control, announcements after actions, dialogs.

## Checks that need a person

Not done yet. To do before declaring the site accessible to assistive technology users, then once a
year and after big changes, with up-to-date browser and screen reader versions:

1. **NVDA + Firefox and Chrome, JAWS + Chrome (Windows):** reading of announcements (copies and
   balance after +/−, "Moved to position…", "Card 3 of 4…", "Last change undone."), reading of
   toasts, ⋯ menu in focus mode, "On the card" switches, `<select>` with `appearance: base-select`,
   card descriptions, the shortcuts section.
2. **VoiceOver on macOS (Safari) and iOS:** the same points, plus `popover`, `<dialog>` and
   `field-sizing`, which Safari supports differently; the rotor for headings and landmarks.
3. **TalkBack on Android:** +/− steppers, full-screen dialogs, scrolling gestures.
4. **Real Windows high contrast**, light and dark themes: so far only emulated.
5. **Voice control** (Voice Access, Dragon, Voice Control): "click One more Kor Firewalker", "click
   Red", "click Add".
6. **Text-only zoom** in Firefox at 200% and system magnifiers.
7. **User testing**, including people with cognitive disabilities, on the "paste the list → pick the
   cards → print" flow.
