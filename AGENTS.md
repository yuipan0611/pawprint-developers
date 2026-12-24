# Instructions for AI coding agents

This repository contains the developer kit for **Pawprint Desktop plugins**: documentation, the SDK archive, templates, examples and tools. A plugin is TypeScript code that runs in a sandboxed sidebar panel of a Mac app.

Read this page first. Follow the links for details and do not guess: everything a plugin can do is in the [API reference](docs/api-reference.en.md). The index of all pages is [llms.txt](llms.txt).

## Decide first if the SDK fits

Stop and tell the user if the task needs any of these. No permission or workaround provides them.

- Network, AI services, remote images, camera, microphone, notifications or background work
- Lasting storage, file access or running programs
- Running on the web board, reading the whole board, or knowing who is online or who edited a card
- Writing to a board without the user's confirmation, or cards with anything other than text

The reasons are in [Concepts](docs/concepts.en.md#the-sandbox).

## Commands

Use Node.js 22.18 or newer. On Windows, use `npm.cmd` for `npm`.

Create a plugin from the root of this repository, then work inside the new folder:

```sh
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

| Command in a plugin project | Purpose |
|---|---|
| `npm run check` | Types, permission names and versions |
| `npm run build` | The same checks, then creates and checks the `.paw` file |
| `npm test` | Tests with the real SDK and a simulated Desktop |
| `npm run dev` | Rebuilds on change. It never ends, so do not wait for it. |

| Command in this repository | Purpose |
|---|---|
| `npm run check:docs` | Fast documentation checks. Nothing to install. |
| `npm run verify` | Full check. Takes a minute or more and needs the npm registry. |
| `npm run starter` | Creates the starter ZIP again. Raise the kit version first if the current one is published. |

## Files in a plugin project

| File | Edit it? |
|---|---|
| `manifest.json` | Yes. ID, version, commands, panels, permissions. [All fields](docs/manifest.en.md#fields) |
| `src/main.tsx` | Yes. The build always starts here. |
| `src/panel.html` | Yes. An HTML fragment with a `root` element and styles. No scripts. |
| `testing/` | Add your own tests here. `npm test` runs every file that ends in `.test.ts`. Keep `mock-host.ts` unchanged. If `test` in `package.json` lists single file names, the project is older than kit 1.2.2 and skips new tests, so [change that first](docs/testing.en.md#what-to-change-in-an-older-starter-or-project). |
| `tools/check-author.ts`, `*.tgz`, `package-lock.json` | No |
| `dist/`, `*.paw` | No. They are build output. |

## Hard limits

These are the ones most often broken. The full list is in [Errors and limits](docs/errors-and-limits.en.md#limits).

- `activate` must finish within 5 seconds, and each `ctx` call within 2.5 seconds.
- At most 8 calls at the same time.
- The panel is 360 CSS pixels wide.
- A card has a title of up to 80 characters and 1 to 12 lines of up to 160 characters, with no web addresses. See the [text rules](docs/card-contract.en.md#text-rules).

## Common mistakes

1. **Unhandled rejections.** One of them stops the whole panel. Wrap every `await` in an event handler in `try`/`catch`.
2. **Wrong entry point.** `@pawprint/plugin-sdk/base` has no `ctx.workspace`, `ctx.git`, `ctx.selection` or `ctx.card`. Import from `@pawprint/plugin-sdk` to use them.
3. **Calling `window.extension`.** It is internal. Use `ctx`. Only test files may touch it.
4. **Treating `pending` as shared.** `ctx.card.propose` only creates a draft. The plugin never learns the result.
5. **Sending a second draft after a timeout.** This can create a duplicate card. Ask the user to look at the main window.
6. **Storing a ticket or a cursor.** Both are temporary.
7. **Relying on `onWorkspaceChanged`.** No Desktop version sends it.
8. **Forgetting `hostApi`.** Git needs `^1.1.0` and cards need `^1.2.0`. See [permissions](docs/permissions.en.md#permission-list).
9. **Adding `<script>`, a CDN link or a form submit.** The sandbox blocks them.
10. **Running `npx pawplugin` without `--no-install`.** It could download an unrelated package.
11. **Reading or proposing a card in a command handler.** Desktop disconnects the team board before it delivers a command, so `ctx.selection.read` always gives `failed`. Use a button inside the panel. The mock host in projects older than kit 1.2.2 does not simulate this, so a passing test there proves nothing.
12. **Changing `ref` or `limit` after `too_large`.** The repository usually has too many branches and tags. Ask the user to remove some or to choose another repository.

## Before you say that you are done

For a plugin:

1. `npm run build` ends without an error and creates the `.paw` file.
2. `npm test` passes, and you added tests for your own logic. If you removed a behaviour that a test expects, update that test and say so.
3. The panel works when optional permissions are missing and when each call fails.
4. The package contains no keys or personal data. Everyone who has the file can read it.
5. Your report says what was not checked in Pawprint Desktop. The tests do not cover the sandbox, the layout or real sharing.

For changes to this repository:

1. `npm run verify` passes.
2. Each documentation page exists in four languages: `X.md` in Traditional Chinese, `X.en.md`, `X.zh-CN.md` and `X.ja.md`. Change all four together. This file and `llms.txt` are in English only.
3. Do not edit `sdk/`, `packages/` or the ZIP in `starters/` by hand. Their checksums are published. If you change `templates/dom/`, `testing/`, `tools/` or `starters/team.hello/` and `npm run verify` reports that the starter differs, follow [the steps for a new starter](docs/testing.en.md#check-this-repository).
4. This repository is public. Do not add names, email addresses, local paths, keys or private addresses.
