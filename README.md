# Sideboarding Cards Generator

Your sideboard plan for every matchup, printed as a 63×88 mm card.

**Use it at
[io-underscorre.github.io/sideboarding-cards-generator](https://io-underscorre.github.io/sideboarding-cards-generator/).**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/app-dark.png">
  <img src=".github/images/app-light.png" alt="The site on a wide screen, showing the Boros Burn sample deck: the card for the Izzet Prowess matchup on the mat on the left, the matchup tabs and the editor on the right.">
</picture>

Paste a deck list, pick the cards that come in and go out against each opponent, and print every
plan as a card, or all of them on sheets of paper. Two matchups can share a card, such as on the
play and on the draw, or two similar decks: double-faced, one on each side, or split, side by side
on the front.

It's an installable web app (PWA) that also works offline. Decks stay in the browser of whoever uses
it (IndexedDB): there's no server and no account. To move them from one device to another, use
**Export / Import backup** in Settings (⚙). It speaks English, German, Spanish, French, Italian and
Brazilian Portuguese.

## Documentation

| File                                                       | What's in it                                                                                                             |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [`ARCHITECTURE.md`](ARCHITECTURE.md)                       | how the code is laid out and how data moves through it                                                                   |
| [`DESIGN.md`](DESIGN.md)                                   | how the site and the card look and behave, and why                                                                       |
| [`TESTING.md`](TESTING.md)                                 | the tests: what runs where, how to write one, what to do when one fails                                                  |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)                       | the rules every change follows, and where each kind of text goes                                                         |
| [`ACCESSIBILITY.md`](ACCESSIBILITY.md)                     | the automated checks, the register of accepted exceptions, the known limitations and the checks that still need a person |
| [`AGENTS.md`](AGENTS.md)                                   | what AI agents must do on top of `CONTRIBUTING.md`                                                                       |
| [`src/i18n/README.md`](src/i18n/README.md)                 | the glossary of each language, and how to add one                                                                        |
| [`src/assets/icons/README.md`](src/assets/icons/README.md) | how to add an icon                                                                                                       |

Accessibility is a requirement of the project, not an occasional pass: every change must meet WCAG
2.2 AA, plus the AAA criteria that can be reached without changing what the site is.

## Requirements

- Node 22 or later (developed with Node 26 LTS)

## Commands

| Command                           | What it does                                                                              |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| `npm install`                     | installs the dependencies                                                                 |
| `npm run dev`                     | development server with hot reload, at http://localhost:5173                              |
| `npm run build`                   | type check + production build in `dist/`                                                  |
| `npm run preview`                 | serves `dist/` at http://localhost:4173; here, not in `dev`, the service worker is active |
| `npm test` / `test:watch`         | unit tests (Vitest): once / again at every change                                         |
| `npm run test:e2e`                | end-to-end tests in the browser (Playwright), on the production build                     |
| `npm run typecheck`               | type check (vue-tsc)                                                                      |
| `npm run lint` / `lint:fix`       | ESLint                                                                                    |
| `npm run format` / `format:check` | Prettier on the code, the tests and the Markdown files: fixes / only checks               |
| `npm run icons`                   | regenerates the PWA icons and favicon from `public/logo.svg`                              |
| `npm run docs:images`             | makes the pictures of the documents again, in `.github/images/`                           |

## Publishing

The site lives on **GitHub Pages** and publishes itself: the CI's `deploy` job builds and uploads it
after every push to `main` that passes the checks. The first time:

1. make the repository public (on GitHub's free plan, Pages only works for public repositories);
2. in **Settings → Pages**, under _Source_, choose **GitHub Actions**;
3. push to `main`. The site is at `https://<user>.github.io/sideboarding-cards-generator/`.

The job builds with `BASE_PATH=/<repository name>/`, because a project site lives in that subfolder.
With a custom domain the site sits at the root: in that case remove `BASE_PATH` from the job.

`dist/` is still a static site, which can be published elsewhere too. If the site isn't at the root
of its domain, give the path when building:

```sh
BASE_PATH=/sideboarding-cards-generator/ npm run build
```

On Windows with PowerShell: `$env:BASE_PATH='/sideboarding-cards-generator/'; npm run build`.

The service worker needs HTTPS, or `localhost`.

The build also puts `licenses.txt` in `dist/`, with the full text of the licences of every
dependency in the bundle and of the icons: the credits in About & privacy link to it.

The privacy notice names GitHub Pages as the host: publishing the site elsewhere changes it (see
"Privacy and Fan Content" in `CONTRIBUTING.md`).

## Legal notes

- **Licence.** The code is under the MIT licence (`LICENSE`). The licence doesn't cover what belongs
  to Wizards of the Coast: Magic: The Gathering and card names, including those in the sample deck.
  Fonts and icons have their own licences (SIL Open Font License, Apache 2.0).
- **Fan Content.** The site is unofficial Fan Content under Wizards'
  [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy): it's free, shows the
  notice the policy asks for in About & privacy, and uses none of Wizards' official assets.
- **Privacy notice.** It lists what stays in the browser, says no data leaves it and names the host.
- **About & privacy** (`components/app/AboutDialog.vue`) opens from the ⓘ button in the site bar,
  and also from an address ending in `#about` or `#privacy`: the notice can be linked from outside
  as `<site address>/#privacy`.
- Name, contact email and repository address are in `src/site.ts`.

What the Fan Content Policy and the privacy notice ask of every change is in "Privacy and Fan
Content" in `CONTRIBUTING.md`.

## Data from the previous version

Backups exported from the original single-file version (format `v1`) import unchanged: use **Export
backup** in the old app and **Import backup** in this one.
