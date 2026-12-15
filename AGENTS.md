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
- Commit only when asked to.
- Node is managed by the owner with nvm. Don't install Node or other system tools; if `node` isn't
  found, ask.
- When a rule doesn't settle a case, ask the owner rather than guess.
