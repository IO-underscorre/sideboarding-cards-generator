# Testing

How the project is tested: what runs where, how to run part of it, how to write a test and how to
find out why one fails. Which tests a change needs, what must pass before a commit and the rule
never to weaken a check are in [`CONTRIBUTING.md`](CONTRIBUTING.md); what still needs a person is in
[`ACCESSIBILITY.md`](ACCESSIBILITY.md).

## At a glance

| Check            | Command                                           | What it runs                                                                    |
| ---------------- | ------------------------------------------------- | ------------------------------------------------------------------------------- |
| Unit tests       | `npm test`, or `npm run test:watch` while working | Vitest, in Node, on every `src/**/__tests__/*.spec.ts`                          |
| End-to-end tests | `npm run test:e2e`                                | Playwright, on the production build in a real browser, on every `e2e/*.spec.ts` |
| Type check       | `npm run typecheck`                               | vue-tsc, on the code and the tests                                              |
| Lint             | `npm run lint`                                    | ESLint, accessibility rules on every template included                          |
| Formatting       | `npm run format:check`                            | Prettier, on the code, the tests and the Markdown files                         |

**CI** (`.github/workflows/ci.yml`) runs them all on every push to `main` and every pull request:
type check, lint, formatting, unit tests, the build, then the end-to-end tests with Chromium. After
a push to `main` that passes every check, it publishes the site (see "Publishing" in
[`README.md`](README.md)).

**On Windows**, run the commands from PowerShell or the Command Prompt. From Git Bash the drive
letter reaches Vite in lower case (`d:`), modules get loaded twice, and every test fails at once
with misleading errors, such as Vitest's "Cannot read properties of undefined (reading 'config')" in
every suite. The project itself is fine.

## Unit tests

They run in Node, without a browser or a DOM, from `__tests__/` folders next to the code:

- `src/domain/`: the deck list parser, the plan's balance, two-faced cards, normalizing, backups,
  the text guide, the sample deck and the contrast of the card's colours.
- `src/render/`: what needs no canvas: text layout, paper sizes, the plan of the pages, the PDF file
  and the seeds of the frame patterns.
- `src/stores/`: the deck store and the undo history, with storage mocked and a fresh Pinia for
  every test (see `decks.spec.ts`).
- `src/composables/`: announcements for screen readers and toasts.
- `src/i18n/`: every language has every key, no empty message, and every placeholder and plural form
  of the English.
- `src/components/ui/`: the icons are Material Symbols downloads, all listed, and drawn only by
  `Icon`.
- `src/styles/`: the contrast of the theme colours.
- `src/__tests__/accessibility.spec.ts`: what neither ESLint nor axe can see, read from the source
  files: the page lets people zoom, styles keep the focus ring, less motion means no motion.
- `src/__tests__/docs.spec.ts`: the documents still match the repository: the files and links they
  name exist, the sections they cite have those headings, and the functions they place in a file are
  there.

To run part of them: `npx vitest run src/domain/__tests__/decklist.spec.ts`, or
`npx vitest run -t "<part of a test's name>"`.

## End-to-end tests

They build the app, serve it on port 4174 and use it in a real browser (`playwright.config.ts`):

- **The browser** is the Edge that comes with Windows, so there's nothing to download; CI installs
  Chromium instead.
- **The port** isn't 4173, so the tests never pick up an `npm run preview` left open with an old
  build, and the server starts with `--bypass-lock`, as Vite would otherwise refuse to run a second
  preview of the project beside that one ("Found another Vite preview process").
- **The language** of the browser is English, whatever the system's: the tests find elements by
  their English names. The language tests set their own.
- **The service worker** is blocked: its "Ready to work offline" toast would replace the ones the
  tests read. `offline.spec.ts` turns it back on.
- **Every test starts with empty browser storage**, so the app opens on the sample deck.

| File                    | What it covers                                                                                                          |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `about.spec.ts`         | About & privacy, the Fan Content notice, the `#privacy` link, the licences, no requests to other sites                  |
| `accessibility.spec.ts` | axe on every state, keyboard and focus, announcements, high contrast mode, small screens and large text, every language |
| `decks.spec.ts`         | new and deleted decks, the deck menu, the sample deck and its note                                                      |
| `files.spec.ts`         | the PNG, the PDF, exporting and importing backups                                                                       |
| `languages.spec.ts`     | the first language, changing it, the Fan Content notice staying in English                                              |
| `layout.spec.ts`        | wide screens and phones, what scrolls, dialogs taller than the window                                                   |
| `matchups.spec.ts`      | adding, moving, deleting and undoing; saving across a reload and the warning when it fails; the "On the card" switches  |
| `offline.spec.ts`       | working offline once the service worker is ready                                                                        |
| `pairs.spec.ts`         | double-faced and split cards                                                                                            |
| `plans.spec.ts`         | picking the cards coming in and going out from the deck list                                                            |
| `print.spec.ts`         | Print options and the PDF they make, the index card, the backs of double-faced cards                                    |
| `theme.spec.ts`         | automatic, chosen and saved themes, the browser bar's colour                                                            |

To run part of them: `npx playwright test e2e/print.spec.ts`, or `-g "<part of a test's name>"`; add
`--headed` to watch the browser, or use `--ui` to step through the tests. Every run builds the app
first.

## Accessibility checks

Every kind of check guards accessibility, each catching what the others can't see:

- **ESLint** (`eslint.config.ts`) runs `eslint-plugin-vuejs-accessibility` on every template, every
  rule an error: missing labels, clicks on elements that aren't controls, positive `tabindex`,
  invalid ARIA, focus on hidden elements. On the tests, it lets no file but `e2e/axe.ts` import axe,
  and no file narrow a scan (`disableRules`, `exclude`, `withRules`, `options`).
- **axe** scans the state every end-to-end test leaves the app in (`e2e/fixtures.ts`), through
  `expectNoAxeViolations` in `e2e/axe.ts`: every WCAG 2.0 to 2.2 rule of levels A and AA, and the
  best practices, on the whole page.
- **`e2e/accessibility.spec.ts`** covers what a test of a feature doesn't: axe on every state of the
  app, where the focus goes, what screen readers hear, high contrast mode, reflow at 320 px, text
  spacing and target sizes, and every language with axe, at 320 px (dialogs included, no text
  overflowing buttons) and with text spacing.
- **Unit tests** check what needs no browser: the contrast of every pair of theme colours
  (`src/styles/__tests__/tokens.spec.ts`: 7:1, 4.5:1 or 3:1, depending on use) and of the card's
  colours (`src/domain/__tests__/colors.spec.ts`), and, read from the source files, that the page
  lets people zoom, styles keep the focus ring and less motion means no motion
  (`src/__tests__/accessibility.spec.ts`).

## Writing a test

**A unit test** goes in the `__tests__/` folder next to the code it tests, named after its file
(`decklist.ts` → `__tests__/decklist.spec.ts`). Code in `src/domain/` is tested directly; for the
store, follow `src/stores/__tests__/decks.spec.ts`, which mocks storage and creates a Pinia for
every test.

**An end-to-end test** imports `test` and `expect` from `e2e/fixtures.ts`, never from
`@playwright/test`. That `test` fails any test during which the page throws or logs an error, and
ends every test that passed with an axe scan of the state it leaves the app in. The fixtures file
also has the helpers the tests share: `openApp`, which every test starts with, `button`, `chip`,
`tabs`, `openSettings`, `openPrintOptions` and others, each with its JSDoc.

- Find elements by role and name (`getByRole`, `button(page, 'Undo')`): it also checks that the
  names are right. For another language, take the names from `MESSAGES`.
- Saving waits for a pause in the edits: before a reload, wait for the save with
  `await expect.poll(() => savedMatchups(page)).toEqual(…)`.
- For a download, start waiting before the click: `const download = page.waitForEvent('download')`.
- To check accessibility in the middle of a test, call `expectNoAxeViolations` from `e2e/axe.ts`,
  the only place that runs axe, always with every rule.

## When a test fails

- **Unit tests** print the difference between what was expected and what came.
- **End-to-end tests** keep a trace of every failed test in `test-results/`:
  `npx playwright show-trace test-results/<test>/trace.zip` shows step by step what happened, with
  the page at each step.
- **In CI** a failed test is tried once more, and the Playwright report is kept for 7 days as an
  artifact of the run (`playwright-report`). A `test.only` left in the code fails the run.
- **An axe failure** names the rule, its impact and the element: fix the code, never the scan (see
  "Guards" in `CONTRIBUTING.md`).
