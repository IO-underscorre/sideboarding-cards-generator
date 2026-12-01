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

See `README.md` for commands and project structure.
