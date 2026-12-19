# Pawprint Plugin SDK 1.2

[繁體中文](sdk-guide.md) · **English** · [简体中文](sdk-guide.zh-CN.md) · [日本語](sdk-guide.ja.md)

[Developer home](../README.en.md) · [Permissions and compatibility](permissions.en.md) · [Installation and testing](testing.en.md) · [Author tools and acceptance](author-tooling.en.md) · [Team-card contract](card-contract.en.md)

Use Node.js 22.18 or later and the [SDK 1.2.0 archive](../sdk/pawprint-plugin-sdk-1.2.0.tgz). For the Desktop steps, use Pawprint Desktop 0.3.0. The SDK is distributed as a local archive. For each example below, copy the archive into a separate empty directory and run the commands from that directory. To start with a ready-made lockfile and a build script, use the [starter generator](../README.en.md#build-your-first-plugin).

## Plain DOM

Prefer the [kit creator](../README.en.md#build-your-first-plugin), including type configuration and verification tools. If you have only the SDK archive, use an empty directory and save the [DOM tsconfig.json](../templates/dom/tsconfig.json) at the project root.

```sh
npm init -y
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz typescript@5.9.3
npx --no-install pawplugin init demo.hello dom
npx --no-install tsc --noEmit
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.hello.paw
```

Run the additional manifest capability check in [author tooling](author-tooling.en.md). In Desktop, choose Plugins (外掛) → Developer Mode (開發者模式) and select the folder containing `manifest.json`. The sample shows `Panel ready` with optional permission declined. Grant it to show the workspace name. Choose Say Hello (打聲招呼) to test the command.

## React

Use another empty directory with the SDK archive and [React tsconfig.json](../templates/react/tsconfig.json).

```sh
npm init -y
npm install --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz react@19.3.1 react-dom@19.3.1
npm install --ignore-scripts --save-dev typescript@5.9.3 @types/react@19.3.3 @types/react-dom@19.3.0
npx --no-install pawplugin init demo.react react
npx --no-install tsc --noEmit
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.react.paw
```

The React template imports only `@pawprint/plugin-sdk/base`. It has been tested with the minimal test adapter and Pawprint adapter. Integration with other products remains unverified.

## Edit and deliver

- Edit `src/main.tsx` and `src/panel.html`. Run `npx --no-install pawplugin dev` to rebuild on changes. Restart the watcher after editing the manifest. Once the build finishes, choose **Reload (重新載入)** in Desktop and review the package and permissions again. Cancelling keeps the previous snapshot. In Developer Mode you can see the latest workspace request result and error code.
- `npx --no-install pawplugin pack` rebuilds and writes `<id>.paw`. Run `npx --no-install pawplugin check` with no filename to check the built folder, or pass a filename to check the package. Users can select the file with **Install Package (安裝套件)**. Remove an existing entry before switching the source of the same ID. A SHA-256 checksum identifies file contents. The author's identity must be verified separately.
- A `.paw` is UTF-8 JSON with `manifest`, `files`, and `digest`, capped at 4 MiB. It contains one `dist/*.js` entry and 1–12 sidebar HTML files. Use letters, digits, underscores, and hyphens in asset names. Bundle all JavaScript dependencies and include styles in the HTML or bundled code. The host restricts access to external networks, install scripts, arbitrary files, and terminals. Keep credentials outside the frontend bundle.

## API

`definePlugin({ activate, deactivate })` calls `activate(ctx)` on panel open. Commands open the first panel. Each plugin keeps one panel open at a time. **Plugin List (外掛清單)** leaves the panel running. **Close Panel (關閉面板)** closes its channel. Disabling, switching workspaces, or removing a plugin revokes its access. `deactivate` has up to 300 ms for cleanup. Handle unexpected termination as well.

| API | Behavior |
|---|---|
| `ctx.has(key)` | Reports the capability granted at activation. Later calls can still fail after revocation. |
| `ctx.onCommand(id, fn)` | Handles a declared command. Call `dispose()` on the returned subscription to unbind it. |
| `ctx.onEvent(key, fn)` | Subscribes to an event allowed by the product adapter. Each subscription can be disposed separately. |
| `ctx.workspace()` from `@pawprint/plugin-sdk` | Requires `workspace.active`. Returns `{name}` and, with authorized Git access, an additional `git` object. Handle rejected promises for denied or revoked access. |
| `ctx.onWorkspaceChanged(fn)` | Prompts the plugin to read again when the workspace name changes. The two local workspace names are fixed in this preview. Switching workspaces closes the old panel and requires renewed approval. |

Use a `publisher.name` plugin ID. Segments start with a lowercase letter and can contain lowercase letters, digits, and hyphens. `hostApi` accepts an exact stable version or a caret range such as `^1.2.0`. Add essential capabilities to `permissions` and capabilities the plugin can run without to `optionalPermissions`. Share unsigned packages with trusted testers for local trials.

## Read-only local Git

In the manifest, set `"hostApi": "^1.1.0"` and request both `workspace.active` and `git.history.read`. The user picks a Git root in Desktop and approves access. Ask for fresh approval after a directory or workspace change, or a restart. The host supplies a folder label and a token for the current grant. The plugin has no path or command input.

```ts
const active = await ctx.workspace();
if (active.git) {
  const { workspace } = active.git;
  const page = await ctx.git.history(workspace, null, null, 50);
  if (page.rows.length) {
    const detail = await ctx.git.commit(workspace, page.version, page.rows[0].sha);
  }
}
```

- `history(workspace, ref, cursor, limit)` accepts a full ref name returned by the host. With a null ref, it reads across local branches, remote-tracking refs, tags, and HEAD. The limit is 1–50. Keep the other arguments fixed and pass `next` as the cursor for the next page. Timestamps are Unix seconds. Discard old pages when the version, target, or grant changes.
- `commit(workspace, version, sha, cursor)` accepts a full SHA from the currently loaded data. Use `next` to assemble the message and file names across pages until it is null. Merge commits compare against the first parent, and root commits against the empty tree. File statuses A, D, M, and T mean added, deleted, modified, and type changed. A rename appears as a deletion and addition. The API returns file names only.
- Calls reject with a [GitError](../sdk/types/git.ts) or host error code in `Error.message`. Clear stale data on `history_changed`, `workspace_changed`, or `cancelled`, then read again or ask for fresh approval. An empty repo, missing selection, or unsupported folder reports `empty`, `no_workspace`, or `not_git`, respectively.
- Select a trusted, complete local Git working directory. The macOS preview uses `/usr/bin/git` and was tested with Git 2.54. Linked worktrees, bare or shallow clones, symlinked metadata, extra config includes, and external object stores are unsupported. Limits are 1,024 refs, 128 KiB of ref data, 250,000 metadata directory entries, 4 MiB of Git output per invocation, 256 KiB per response, and the most recent 256 cursors per panel. Handle requests that exceed these limits. The API supports local reads only.

## Team text cards

Read the [complete card contract](card-contract.en.md) for tickets, `pending`, errors, source version, text format and recovery after cancellation. Create a DOM project at the kit root.

```sh
node tools/create.ts dom my.tasks
cd my.tasks
npm ci --ignore-scripts
```

Change these fields in `manifest.json`, keeping the existing entry and panels. Set `contributes.commands` to `[]` and remove `optionalPermissions`.

```json
{
  "hostApi": "^1.2.0",
  "permissions": ["selection.read", "card.propose"]
}
```

Copy the included [minimal text-card panel](../testing/team-card-panel.tsx) over the new project's `src/main.tsx` using `cp testing/team-card-panel.tsx src/main.tsx`. It relies on the SDK and public card validator, reads an authorized note or the plugin's compatible card, allows editing, validates the text lines, rechecks the source before proposing and keeps the draft. It prompts the user to inspect the main window on an uncertain result. Run:

```sh
npm run build
npm test
```

Install `my.tasks.paw` using Plugins (外掛) → Install Package (安裝套件). Connect to a trusted team main-board URL from Desktop (`https://your-host/teams/team-id/board`; local testing may use HTTP loopback), sign in to the separate window and keep it open. Read team cards, select one and click Allow this card (允許讀取這張卡). Click Load authorized card in the panel, review the contents, click Send draft for preview, then confirm or cancel in the main window. After confirmation, inspect the Web board. Selecting the plugin's compatible card permits an update. Proposing from a note creates a new card.

[Author tools and testing](author-tooling.en.md) covers fixed downloads, Desktop preview requests, panel restrictions, the mock host and two-device acceptance.
