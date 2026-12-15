## What and why

<!-- What changes for the people who use the site, and why. -->

## Accessibility

Required for every change to the interface (see "Accessibility" in `CONTRIBUTING.md`). Tick what
applies; explain any box left empty.

- [ ] Usable with the keyboard alone: every control reached with Tab, in a sensible order, with a
      visible focus; the focus never falls on the page after an action.
- [ ] Every control and image has a name that says what it does or shows; changes away from the
      focus are read out (`announce()` or a toast).
- [ ] Native HTML first; headings and landmarks still in order.
- [ ] Colours from `tokens.css` (new pairs added to `tokens.spec.ts`); nothing told by colour alone;
      states visible in high contrast mode (`forced-colors`).
- [ ] Works at 320 px, at 200% zoom and with larger text spacing; targets at least 24×24 px.
- [ ] Texts short and plain, the same words for the same actions, errors saying what to do; every
      field laid out as label (and "i"), control, hint; buttons and fields that change with the
      state keep their place, and disabled fields stay readable.
- [ ] Tests: the new state or interaction is covered in `e2e/accessibility.spec.ts`, or by an
      end-to-end test (each one ends with an axe scan).
- [ ] No axe rule, ESLint accessibility rule or test turned off or loosened. Any exception is
      explained in the code and listed in `ACCESSIBILITY.md`.

## Documents

- [ ] `ARCHITECTURE.md`, `DESIGN.md` and `TESTING.md` still describe the project as this change
      leaves it, the pictures are made again (`npm run docs:images`) if the site or the card looks
      different, and any new text is in its home (see "Where things are written" in
      `CONTRIBUTING.md`).
