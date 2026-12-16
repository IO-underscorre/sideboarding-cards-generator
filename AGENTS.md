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
  commit messages, PR titles or PR descriptions. The person you work for is the only author.
- Commit only when asked to. Never push or open a pull request unless asked: every push to `main`
  that passes CI publishes the site.
- Whatever language you speak with the person you work for, everything you write into the repository
  is in English (see "Code conventions" in `CONTRIBUTING.md`).
- Write helper scripts in Node, which the project already needs. Don't install Node or other system
  tools; if a command isn't found, ask.
- When a rule doesn't settle a case, ask rather than guess.
