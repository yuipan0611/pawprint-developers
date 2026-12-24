# Changelog

[繁體中文](CHANGELOG.md) · **English** · [简体中文](CHANGELOG.zh-CN.md) · [日本語](CHANGELOG.ja.md)

[Developer home](README.en.md) · [Compatibility](docs/permissions.en.md#compatibility)

This lists changes to the kit: documentation, templates, examples and tools. The SDK has its own version.

## 1.2.2, 2026-12-24

The SDK stays at 1.2.0 and the Host API at 1.2.0. A finished `.paw` keeps working. If your code started from the DOM template, we suggest that you add the error handling for `ctx.workspace()` described under Tools.

### Starter project

- The new starter is [pawprint-team-starter-1.2.2.zip](starters/pawprint-team-starter-1.2.2.zip). It replaces `pawprint-team-starter-sdk-1.2.0.zip`, which was offered on 2026-12-20, after release 1.2.1, and was not part of any release.
- Why it was replaced: in the old file, tests that you add do not run, but the result says that they passed. If the user granted `workspace.active`, one timeout also stops the panel.
- It has a new name because the checksum of the old file is public. The old file is removed from the repository and remains only in the Git history.
- If you downloaded the old file, see [what to change](docs/testing.en.md#what-to-change-in-an-older-starter-or-project).
- `npm run starter` now creates the ZIP from the templates. `npm run verify` fails if the two differ.

### Documentation

- Rewritten for readers who are new to Pawprint, with a quickstart, concepts, guides, a full API reference, troubleshooting and a glossary.
- Added [AGENTS.md](AGENTS.md) and [llms.txt](llms.txt) for AI coding agents.
- The old pages `sdk-guide` and `author-tooling` now only point to the new ones.

### Corrected

- `workspace.changed` was described as a working event. No Desktop version sends it.
- One uncaught error or unhandled promise rejection stops the panel. This was missing.
- Returning to the plugin list disconnects the team board and drops the draft. This was missing.
- Clicking a command also disconnects the team board, so a command cannot read a card or propose a draft. This was missing.
- The Git code `too_large` usually means too many branches and tags. The earlier advice to change `ref` or `limit` does not help.
- The plugin list is open by default. The earlier steps began with `外掛`, which closes it.

### Changes in Desktop that affect plugins

Found by comparing the source code of Desktop 0.8.0-beta.2 with 0.3.0:

- Partial Git clones are now rejected with `not_git`.
- Users can create and name their own workspaces.
- On the web board, the person who first created a plugin card can withdraw it, if the team service supports this.

### Tools

- `npm run verify` also checks the documentation and runs the project builds side by side.
- Added `npm run check:docs`.
- In generated projects, `npm test` runs every test file in `testing`. Before, it ran one fixed file, and tests that you added were skipped while the result still passed.
- The DOM template catches errors from `ctx.workspace()`. Before, one timeout stopped the panel.
- The templates allow `.ts` in import paths. The simulated Desktop clears the allowed card when a command is clicked.

## 1.2.1, 2026-12-19

- Added the permission checker, the simulated Desktop, author tests and the sample panel for team cards.
- Added the card contract and a fourth documentation language.

## 1.2.0, 2026-12-16

- First public kit: SDK 1.2.0, two templates and two examples.
