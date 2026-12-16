# Agent instructions

For AI coding agents (Claude Code, Codex, Copilot, …) working in this repository.

**Read [`CONTRIBUTING.md`](CONTRIBUTING.md) in full before any change, and follow it.** Its rules
(commits, checks, code conventions, translations, accessibility) bind agents exactly as they bind
people, and its first section says where each kind of text goes. This file holds only what agents
must do on top of it.

Before changing a part of the project, also read what describes it:
[`ARCHITECTURE.md`](ARCHITECTURE.md) for the code, [`DESIGN.md`](DESIGN.md) for the interface and
the card, [`TESTING.md`](TESTING.md) for the tests. They aren't loaded with this file.

- **Never add AI attribution.** No `Co-Authored-By: Claude …` trailers (or any other AI/bot
  co-author), no "Generated with Claude Code" or 🤖 lines, no mention of the agent anywhere in
  commit messages, PR titles or PR descriptions. The repository owner is the only author.
- Commit only when asked to. The owner works on `main`: commit there unless asked for a branch.
  Never push or open a pull request unless asked: every push to `main` that passes CI publishes the
  site.
- Talk to the owner in Italian. Everything written into the repository stays in English (see "Code
  conventions" in `CONTRIBUTING.md`); Italian goes only in `src/i18n/locales/it.ts`, like any other
  language.
- The owner's machine is Windows, with PowerShell and Git Bash; Python isn't installed, so write
  helper scripts in Node. Run the npm scripts from PowerShell ("At a glance" in `TESTING.md` says
  why). In Windows PowerShell 5.1 a commit message with double quotes, passed with `-m`, is split
  into several arguments: write it to a file and use `git commit -F`.
- Node is managed by the owner with nvm. Don't install Node or other system tools; if `node` isn't
  found, ask.
- When a rule doesn't settle a case, ask the owner rather than guess.
