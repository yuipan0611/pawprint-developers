# Testing and delivery

[繁體中文](testing.md) · **English** · [简体中文](testing.zh-CN.md) · [日本語](testing.ja.md)

[Developer home](../README.en.md) · [Quickstart](quickstart.en.md) · [Guides](guides.en.md) · [Troubleshooting](troubleshooting.en.md)

You can test most of a plugin without Desktop. Permissions, sharing and appearance still need a check in the real app.

| Level | Needs | What it shows |
|---|---|---|
| Automatic tests | Node.js | Your logic works with the real SDK and a simulated Desktop |
| One Mac | Desktop | Installing, approving, the sandbox and the layout work |
| Two people | Desktop, a team and a second device | Sharing works, and a teammate without the plugin sees the right text |

## Automatic tests

```sh
npm run build
npm test
```

`npm test` runs every file in `testing` whose name ends in `.test.ts`, including files that you add. They load the real SDK and replace Desktop with a simulated one, [mock-host.ts](../testing/mock-host.ts). It holds made-up data in memory and connects to nothing.

| Control | What it simulates |
|---|---|
| `createMockHost(permissions)` | Starts with these permissions granted. The default is `selection.read` and `card.propose`. |
| `host.allowNote(text, version)` | The user allows a sticky note |
| `host.allowCard(payload, version)` | The user allows a card made by your plugin |
| `host.changeSource()` | Someone changes the source card |
| `host.failNext(operation, code)` | The next `selection.read` or `card.propose` fails with this code |
| `host.preview` | The waiting draft, or `undefined` |
| `host.confirm()` | The user confirms. Returns `created`, `updated`, `conflict` or `no-draft`. |
| `host.cancel()` | The user cancels |
| `host.publications` | Everything confirmed so far |
| `host.command(id)` | The user clicks a command. As in Desktop, this first clears the allowed card and the draft. |
| `host.stop()` | Desktop stops the panel |

[author-support.test.ts](../testing/author-support.test.ts) shows how to connect it to the SDK. Use `window.extension` only in tests, as this file does. Plugin code must use `ctx`.

The simulated Desktop does not cover Git history, which always gives `denied`. It also does not cover the sandbox, size and time limits, or layout. Test a Git plugin as shown below.

### Test your own code

Put your logic in its own file in `src`, as a function that receives `ctx`. In the test, pass a made-up `ctx`. This also works for plugins that read Git.

`src/authors.ts`:

```ts
import type { Context } from '@pawprint/plugin-sdk';

export async function countAuthors(ctx: Context) {
  const { git } = await ctx.workspace();
  if (!git) return 0;
  const page = await ctx.git.history(git.workspace);
  return new Set(page.rows.map((row) => row.author)).size;
}
```

`testing/authors.test.ts`:

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countAuthors } from '../src/authors.ts';

test('counts each author once', async () => {
  const rows = [{ author: 'A' }, { author: 'B' }, { author: 'A' }];
  const ctx = {
    workspace: async () => ({ name: 'Demo', git: { workspace: 'w1', label: 'demo' } }),
    git: { history: async () => ({ rows, next: null }) },
  };
  assert.equal(await countAuthors(ctx), 2);
});
```

- Write the `.ts` ending when your own files import each other. Node.js cannot find them without it.
- To test the whole panel, load the built `dist/main.js` with a made-up page. [starter-panel.test.ts](../starters/team.hello/testing/starter-panel.test.ts) from the starter project is a complete example.

### What to change in an older starter or project

This section is only for these older files. The starter and the generator of 1.2.2 are fixed and need no change.

- The starter ZIP `pawprint-team-starter-sdk-1.2.0.zip`, offered from 2026-12-20 to 2026-12-24.
- Projects created with kit 1.2.1 or earlier.

You have an older one if `test` in `package.json` lists single file names. If you have not changed anything yet, simply [download the new starter](../starters/pawprint-team-starter-1.2.2.zip). Otherwise, change these points:

- `npm test` runs only the files listed in `package.json`. A test that you add does not run, and the result still says that everything passed. Change `test` to this and keep the other fields:

  ```json
  { "scripts": { "test": "node --test \"testing/**/*.test.ts\"" } }
  ```

- An import path with `.ts` gives `TS5097`. In `tsconfig.json`, add `"allowImportingTsExtensions": true` to `compilerOptions`.
- `src/main.tsx` from the DOM template does not catch errors from `ctx.workspace()`. If the user granted `workspace.active`, one timeout stops the panel. Wrap the call in `try`/`catch` as in the [guide](guides.en.md#work-with-an-optional-permission).
- The simulated Desktop keeps the allowed card after a command. The real Desktop does not. Do not use it as proof that a command can read a card or propose a draft.

## Get access to Desktop

There is no public download yet. Preview builds run on Macs with Apple silicon only. There is no Windows version. You can write, build and test plugins on any system.

1. Open a [preview request](https://github.com/yuipan0611/pawprint-developers/issues/new?template=desktop-preview.md). The issue is public, so do not include personal data, team addresses or real board content.
2. The maintainer replies whether a build is available, and arranges a test team if you need one. A reply date is not promised.
3. Until then, deliver your `.paw` with your test results and mark the Desktop checks as not done.

## Check downloaded files

A checksum shows that a file has not changed since it was published. Run this in the root of this repository.

```sh
shasum -a 256 -c checksums.sha256
```

Every line should end in `OK`. On Windows, run `Get-FileHash -Algorithm SHA256 <file>` in PowerShell and compare the result with [checksums.sha256](../checksums.sha256). The starter ZIP has [its own checksum](../starters/pawprint-team-starter-1.2.2.zip.sha256).

## Deliver a plugin

1. Increase `version` in `manifest.json`.
2. Run `npm run build` and `npm test`.
3. Send the `.paw` file, its SHA-256 checksum, and a short list of what you tested. Say what you did not test. Compute the checksum with the command below. It is not the `digest` that the build prints. On Windows, run `Get-FileHash -Algorithm SHA256 my.hello.paw` in PowerShell.

   ```sh
   shasum -a 256 my.hello.paw
   ```

4. If you also send the source, include `package-lock.json` and the SDK `.tgz` file.

There is no plugin store and no automatic update. The receiver installs each version by hand and approves it again.

To update, the receiver replaces the old file with the new one, in the same folder and with the same name, and installs it again. Desktop treats a file at another path as another source and refuses it with `Invalid source mismatch`. In that case, remove the old plugin first.

## Checks in Desktop

> Needs Pawprint Desktop. Checked against the Desktop source code, not run in the app for this edition.

Use made-up data.

| Do this | Expect this |
|---|---|
| Install the `.paw` and look at the approval page | The ID, version and permissions are correct |
| Enable it without the optional permissions | The panel opens and explains what is missing |
| Click every command | The first panel reacts |
| Disable, enable again, and remove | No old data appears. No error is shown. |
| Make the window as small as possible | Everything can be reached by scrolling |
| For Git: choose a folder, change branch, add a commit | Old rows are cleared and the new ones load |

## Checks with two people

> Needs Pawprint Desktop and a team. Checked against the Desktop source code, not run in the app for this edition.

Person A uses Desktop with your plugin. Person B uses a browser on another device and does not install anything. Both are members of the same test team.

| Do this | Expect this |
|---|---|
| A allows one of two notes | The panel shows only that note |
| A proposes a draft, then cancels | B sees no new card |
| A proposes a draft. B moves the source note. A confirms. | Desktop refuses and asks A to read the card again |
| A proposes and confirms | B sees one new card with the full text |
| B moves the card and opens the board again | The position is kept and the text is unchanged |
| A allows that plugin card, edits it and confirms | B sees the same card with new text, in the same place |

## Check this repository

For changes to this repository itself, run this in its root. It needs the npm registry.

```sh
npm run verify
```

It compares the checksums, rebuilds both templates and both examples, creates two new projects and runs their tests. It also confirms that the starter ZIP matches its sources, then extracts, builds and tests it. It then checks the documentation: links, the four languages, the API reference, the manifest rules and the code samples. `npm run check:docs` runs only the documentation checks that need no installation.

`npm run starter` creates the starter ZIP. Do not edit it by hand. It contains `templates/dom`, `testing`, `tools/check-author.ts`, the SDK and `starters/team.hello`. If you change any of these, create it again. A published file name must keep its content, so first raise the version in `package.json` and in the README files in `starters/team.hello`, and remove the old ZIP.

## What has been tested

- Automatic: everything that `npm run verify` covers, plus the starter project and a generated project on Windows.
- By hand, in Desktop 0.3.0 on one Mac with Apple silicon: both example plugins and sharing between two made-up accounts.
- Not yet: use on two real devices, sign-in to the production service, and the packages in Desktop 0.8.0-beta.2.
