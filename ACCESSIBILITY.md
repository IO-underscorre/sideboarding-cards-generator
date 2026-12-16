# Accessibility

Accessibility is a requirement of the project, like the type check: WCAG 2.2 level AA for every
change, AAA where reasonable. The rules for whoever changes the code, people or agents, are in
"Accessibility" in [`CONTRIBUTING.md`](CONTRIBUTING.md), and the automated checks that guard them in
"Accessibility checks" in [`TESTING.md`](TESTING.md). This file is the record: the accepted
exceptions, the known limitations and the audits by a person.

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

## Audits by a person

The checks every change to the interface gets by hand are in "Tests and review" in
`CONTRIBUTING.md`. An audit goes further, with the assistive technologies and the people no test can
stand in for. Do one before declaring the site accessible to assistive technology users, then once a
year and after big changes, with up-to-date browser and screen reader versions, and add a row to the
log at the end.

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

### Log

| Date | Who | What was checked, and with what | Result |
| ---- | --- | ------------------------------- | ------ |
| —    | —   | No audit yet                    | —      |
