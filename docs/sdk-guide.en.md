# Pawprint Plugin SDK 1.2

[繁體中文](sdk-guide.md) · **English** · [简体中文](sdk-guide.zh-CN.md)

[Developer home](../README.en.md) · [Permissions and compatibility](permissions.en.md) · [Installation and testing](testing.en.md)

Use Node.js 22.18 or later and the [SDK 1.2.0 archive](../sdk/pawprint-plugin-sdk-1.2.0.tgz). For the Desktop steps, use Pawprint Desktop 0.3.0. The SDK is distributed as a local archive. For each example below, copy the archive into a separate empty directory and run the commands from that directory. To start with a ready-made lockfile and a build script, use the [starter generator](../README.en.md#build-your-first-plugin).

## Plain DOM

```sh
npm init -y
npm install --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz
npx --no-install pawplugin init demo.hello dom
npx --no-install pawplugin build
npx --no-install pawplugin check
```

In Desktop, choose **Plugins (外掛) → Developer Mode (開發者模式)** and select the folder containing `manifest.json`. Review the plugin name, workspace, and permissions. The sample shows `Panel ready` with the optional permission declined. Grant it to show the workspace name. Choose **Say Hello (打聲招呼)** to test the command.

## React

```sh
npm init -y
npm install --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz react@19.3.1 react-dom@19.3.1
npm install --ignore-scripts --save-dev typescript@5.9.3 @types/react@19.3.3 @types/react-dom@19.3.0
npx --no-install pawplugin init demo.react react
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.react.paw
```

The React template imports only `@pawprint/plugin-sdk/base`. A host with compatible command and panel support can load this build. The kit's React build has been tested with the Pawprint adapter and a minimal test adapter. Integration with other products remains to be verified.

## Edit and deliver

- Edit `src/main.tsx` and `src/panel.html`. Run `npx --no-install pawplugin dev` to rebuild on changes. Restart the watcher after editing the manifest. Once the build finishes, choose **Reload (重新載入)** in Desktop and review the package and permissions again. Cancelling keeps the previous snapshot. In Developer Mode you can see the latest workspace request result and error code.
- `npx --no-install pawplugin pack` rebuilds and writes `<id>.paw`. Run `pawplugin check` with no filename to check the built folder, or pass a filename to check the package. Users can select the file with **Install Package (安裝套件)**. Remove an existing entry before switching the source of the same ID. A SHA-256 checksum identifies file contents. The author's identity must be verified separately.
- A `.paw` is UTF-8 JSON with `manifest`, `files`, and `digest`, capped at 4 MiB. It contains one `dist/*.js` entry and 1–12 sidebar HTML files. Use letters, digits, underscores, and hyphens in asset names. Bundle all JavaScript dependencies and include styles in the HTML or bundled code. The host restricts access to external networks, install scripts, arbitrary files, and terminals. Keep credentials outside the frontend bundle.

## API

`definePlugin({ activate, deactivate })` calls `activate(ctx)` on panel open. Commands open the first panel. Each plugin keeps one panel open at a time. **Plugin List (外掛清單)** leaves the panel running. **Close Panel (關閉面板)** closes its channel. Disabling, switching workspaces, or removing a plugin revokes its access. `deactivate` has up to 300 ms for cleanup. Handle unexpected termination as well.

| API | Behavior |
|---|---|
| `ctx.has(key)` | Returns true when the host supports the capability and the user has granted it. |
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

Use Desktop 0.3.0 and a team service that supports text cards. The plugin needs this SDK, your code, and standard build tools. Start with the plain DOM template. Set `"hostApi": "^1.2.0"` and `"permissions": ["selection.read","card.propose"]`, and remove the template's `optionalPermissions` field. Keep the existing entry and sidebar, and replace `src/main.tsx` with this minimal example.

```ts
import { definePlugin } from '@pawprint/plugin-sdk';

definePlugin({
  activate(ctx) {
    const button = document.createElement('button');
    const status = document.createElement('p');
    button.textContent = 'Preview task card';
    document.getElementById('root')!.append(button, status);
    button.onclick = async () => {
      try {
        const selected = await ctx.selection.read();
        const payload = selected.kind === 'note'
          ? { title: 'Tasks', lines: [selected.text.trim()] }
          : selected.payload;
        await ctx.card.propose(selected.ticket, payload);
        status.textContent = 'Confirm sharing in the Desktop main window.';
      } catch {
        status.textContent = 'Authorize one short, single-line note and check its length.';
      }
    };
  },
});
```

Run `npx --no-install pawplugin pack`, then `npx --no-install pawplugin check demo.hello.paw`. Use the filename corresponding to your plugin ID.

1. In **Install Package (安裝套件)**, inspect the permissions and open the panel. Enter a trusted team board URL such as `https://your-host/teams/team-id/board` in Desktop and sign in in the separate window. For testing, an HTTP loopback URL is supported. Keep that window open.
2. In the main window, choose **Read Team Card (讀取團隊卡片)**, select a sticky note, review its text, and choose **Allow Reading This Card (允許讀取這張卡)**. This example uses a single line of plain text within 160 UTF-16 code units. Select a compatible card belonging to the same plugin on the same board to update it.
3. Choose **Preview task card** in the plugin. Review the account, board, plugin, source, and all shared text in the main window. Cancelling leaves the board as it was. On confirmation, the team service checks access before writing. Another member can view and move the card from the web team board.
4. Select the card again after changing workspaces or closing the connection or panel. Recheck permissions when changing the permissions or version or reinstalling. Cover unauthorized reads, cancelled sharing, source version changes, retries, and reopening after a member without the plugin moves the card.

| API | Public contract |
|---|---|
| `ctx.selection.read()` | Asynchronously returns `ticket`, `version`, and the selected card. A sticky note supplies `kind: 'note'` and `text`. A plugin card supplies `kind: 'plugin-card'`, `schemaVersion: 1`, and `payload`. Account, team, credentials, other cards, and replies stay in the host. JSON-encoded sticky-note text is limited to 8,000 bytes. |
| `ctx.card.propose(ticket, payload)` | Proposes a single draft. `{ status: 'pending' }` means the draft awaits user confirmation. The host controls the author, board, position, target ID, and confirmation. On failure, review the current selection and version. |
| `CardPayload` | Contains only `{ title: string, lines: string[] }`. The title is 1–80 UTF-16 code units. Supply 1–12 lines of 1–160 units each. The host trims leading and trailing whitespace on each line and rejects control characters, angle brackets, URLs, and additional fields. It joins all fields with line breaks to create the static preview. |

Render selected text with `textContent`. Data already passed to a plugin may remain in its panel memory. Close the panel before handling another sensitive card and only use trusted plugins. On errors such as `denied`, `cancelled`, `failed`, `timeout`, or `invalid`, preserve unsent changes and let the user retry. If an older host lacks a capability, keep the corresponding feature disabled.
