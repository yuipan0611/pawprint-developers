# Guides

[繁體中文](guides.md) · **English** · [简体中文](guides.zh-CN.md) · [日本語](guides.ja.md)

[Developer home](../README.en.md) · [Quickstart](quickstart.en.md) · [API reference](api-reference.en.md) · [Testing and delivery](testing.en.md)

Each guide solves one task. They assume that you have created a project with [the generator](quickstart.en.md#5-create-a-plugin-with-your-own-id). Code samples go inside `activate(ctx)` unless they start with `import`.

## Add a command

A command is a button in the plugin list. Clicking it opens your first panel and calls your handler.

When the user clicks a command, Desktop first disconnects the team board. A command handler therefore cannot read a team card or propose a draft. Use a button inside your panel for that.

1. Declare it in `manifest.json`, inside `contributes.commands`.

   ```json
   { "id": "refresh", "title": "Refresh" }
   ```

2. Handle it in `activate`. The IDs must match. A command without a handler does nothing.

   ```ts
   ctx.onCommand('refresh', () => {
     status.textContent = 'Refreshed at ' + new Date().toLocaleTimeString();
   });
   ```

3. Run `npm run build`. If `pawplugin dev` is running, restart it, because it reads the manifest only once.

## Work with an optional permission

List the permission under `optionalPermissions`. Then handle three cases: granted, not granted, and lost while you wait.

```ts
async function showWorkspace() {
  if (!ctx.has('workspace.active')) {
    status.textContent = 'Workspace name not shared';
    return;
  }
  try {
    status.textContent = (await ctx.workspace()).name;
  } catch {
    status.textContent = 'Workspace name is unavailable';
  }
}
await showWorkspace();
```

## Read Git history

The plugin can read commits from one folder that the user picks in Desktop. It cannot read file contents, change anything, or contact a remote.

1. In `manifest.json`, set the minimum Host API and the two required permissions. Remove `optionalPermissions`, because a permission may appear only once.

   ```json
   {
     "hostApi": "^1.1.0",
     "permissions": ["workspace.active", "git.history.read"]
   }
   ```

2. Load the first page, then follow `next` until it is `null`.

   ```ts
   async function loadHistory() {
     const { git } = await ctx.workspace();
     if (!git) return [];
     const rows: GitRow[] = [];
     let cursor: string | null = null;
     do {
       const page: HistoryPage = await ctx.git.history(git.workspace, null, cursor, 50);
       rows.push(...page.rows);
       cursor = page.next;
     } while (cursor && rows.length < 500);
     return rows;
   }
   ```

3. Load the details of one commit. Long messages and file lists also come in pages.

   ```ts
   async function loadCommit(workspace: string, version: string, sha: string) {
     let message = '';
     const files: GitFile[] = [];
     let cursor: string | null = null;
     do {
       const page: CommitPage = await ctx.git.commit(workspace, version, sha, cursor);
       message += page.message;
       files.push(...page.files);
       cursor = page.next;
     } while (cursor);
     return { message, files };
   }
   ```

4. Handle errors. If the code is `history_changed`, the repository changed while you were reading. Clear the old rows and start from the first page.

   ```ts
   try {
     await loadHistory();
   } catch (error) {
     const code = error instanceof Error ? error.message : 'failed';
     status.textContent = code === 'history_changed' ? 'History changed. Reload.' : 'Git: ' + code;
   }
   ```

Ask the user to click `選取 Git 資料夾` (Select Git folder) in Desktop and choose the root folder of a repository before they approve the plugin. Choosing a folder later turns the plugin off, and the user must approve it again. See [supported repositories](api-reference.en.md#supported-repositories). A complete example is [GitGraph](../examples/gitgraph/README.en.md).

## Share a text card with the team

The user allows one card from the team board. Your panel turns it into a draft. The user confirms the draft in Desktop. Read [how sharing works](concepts.en.md#team-card-flow) first.

1. In `manifest.json`, set these fields. Remove `optionalPermissions`, and set `contributes.commands` to `[]` unless you handle a command. Start reading and proposing from a button inside your panel, not from a command. The team board is already disconnected when a command arrives.

   ```json
   {
     "hostApi": "^1.2.0",
     "permissions": ["selection.read", "card.propose"]
   }
   ```

2. Replace the panel with the sample that every generated project includes. On Windows Command Prompt, run `copy testing\team-card-panel.tsx src\main.tsx` instead of the first line.

   ```sh
   cp testing/team-card-panel.tsx src/main.tsx
   npm run build
   npm test
   ```

3. Adapt the [sample panel](../testing/team-card-panel.tsx). The core of it is short.

   ```ts
   const card = await ctx.selection.read();
   const draft: CardPayload = card.kind === 'note'
     ? { title: 'Tasks', lines: card.text.split('\n').map((line) => line.trim()).filter(Boolean) }
     : card.payload;
   await ctx.card.propose(card.ticket, draft);
   status.textContent = 'Draft sent. Confirm it in the main window.';
   ```

4. Check the text before you propose. `isCardPayload()` in [card-payload.ts](../testing/card-payload.ts) applies the same rules as Desktop. If the text does not fit, let the user edit it. Do not cut it silently.
5. Never write "shared" in your interface after `propose`. The plugin does not know the result. Ask the user to look at the main window.

What the user does in Desktop:

> Needs Pawprint Desktop and a team. Checked against the Desktop source code, not run in the app for this edition.

1. Open your panel. Paste the full address of the team board and click `開啟團隊白板` (Open team board). The address looks like `https://your-host/teams/<team-id>/board`.
2. Sign in to the new window and keep it open.
3. Click `讀取團隊卡片` (Read team cards), choose one card, and click `允許讀取這張卡` (Allow reading this card).
4. Use your panel to create the draft.
5. Check the full text, then click `確認分享` (Confirm sharing) or `取消分享` (Cancel sharing).

A complete example is [Task list](../examples/field-tasks/README.en.md).

## Use React

Create the project with `react` instead of `dom`. The template imports from `@pawprint/plugin-sdk/base`, which has no Pawprint data methods. To use `ctx.workspace()`, `ctx.git`, `ctx.selection` or `ctx.card`, import from `@pawprint/plugin-sdk`.

```tsx
import { definePlugin } from '@pawprint/plugin-sdk';
import { createRoot } from 'react-dom/client';

const view = createRoot(document.getElementById('root')!);

definePlugin({
  activate(ctx) {
    const draw = (name: string) => view.render(<main>{name}</main>);
    draw('Panel ready');
    if (ctx.has('workspace.active')) {
      ctx.workspace().then((workspace) => draw(workspace.name), () => draw('Unavailable'));
    }
  },
  deactivate() {
    view.unmount();
  },
});
```

## Add the SDK to an existing project

Use this if you cannot start from the generator. Copy [the SDK archive](../sdk/pawprint-plugin-sdk-1.2.0.tgz) into an empty folder and run these commands there.

```sh
npm init -y
npm pkg set type=module
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz typescript@5.9.3
npx --no-install pawplugin init demo.hello dom
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.hello.paw
```

- `pawplugin init` stops if the folder already has `manifest.json`, `src` or `dist`. In that case, copy the files from [a template](../templates/dom/README.en.md) by hand.
- `pawplugin` does not check types. Copy [tsconfig.json](../templates/dom/tsconfig.json) and run `npx --no-install tsc --noEmit`.
- `pawplugin` does not check permission names. Copy [check-author.ts](../tools/check-author.ts) and run `node check-author.ts manifest.json`. The project needs `type=module`, which the commands above set.
- Keep `--no-install`. Without it, `npx` could download an unrelated package with the same name.

## Develop with live reload

> Loading the folder needs Pawprint Desktop. Checked against the Desktop source code, not run in the app for this edition.

1. Run `npm run dev`. It rebuilds `dist` whenever a source file changes. It does not check types, open a window, or create a `.paw` file. Press Ctrl+C to stop it.
2. In the plugin list on the right side of Desktop, click `開發者模式` (Developer mode) and choose the folder that contains `manifest.json`. Click `外掛` (Plugins) only if you do not see the list.
3. After each rebuild, click `重新載入` (Reload) and approve the new version. Desktop keeps using the old copy until you do.
4. After you change `manifest.json`, restart `npm run dev` first.

Developer tools are turned off in panels. To debug, write messages into your own panel. In developer mode, the plugin list also shows the last call and its result under `最近請求` (Last request).

A plugin ID can come from one place only. Before you switch between a folder and a `.paw` file with the same ID, remove the installed one.
