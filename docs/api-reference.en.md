# API reference

[繁體中文](api-reference.md) · **English** · [简体中文](api-reference.zh-CN.md) · [日本語](api-reference.ja.md)

[Developer home](../README.en.md) · [Manifest and packages](manifest.en.md) · [Permissions and versions](permissions.en.md) · [Errors and limits](errors-and-limits.en.md)

This page covers every export of `@pawprint/plugin-sdk` 1.2.0. The signatures are copied from [sdk/types](../sdk/types/index.ts), and an automatic check keeps them the same.

## Entry points

| Import from | Contains |
|---|---|
| `@pawprint/plugin-sdk` | `definePlugin` with the full `Context`, and all types except `Plugin`, `Handler` and `Disposable` |
| `@pawprint/plugin-sdk/base` | `definePlugin` with the basic `Context` (`has`, `onCommand`, `onEvent`), plus the types `Plugin`, `Handler` and `Disposable` |

## Overview

| Member | Permission | Minimum Host API | Entry point |
|---|---|---|---|
| [definePlugin](#defineplugin) | None | 1.0.0 | Both |
| [ctx.has](#ctxhas) | None | 1.0.0 | Both |
| [ctx.onCommand](#ctxoncommand) | None | 1.0.0 | Both |
| [ctx.onEvent](#ctxonevent) | Depends on the event | 1.0.0 | Both |
| [ctx.workspace](#ctxworkspace) | `workspace.active` | 1.0.0 | Main only |
| [ctx.onWorkspaceChanged](#ctxonworkspacechanged) | `workspace.active` | 1.0.0 | Main only |
| [ctx.git.history](#ctxgithistory) | `workspace.active` and `git.history.read` | 1.1.0 | Main only |
| [ctx.git.commit](#ctxgitcommit) | `workspace.active` and `git.history.read` | 1.1.0 | Main only |
| [ctx.selection.read](#ctxselectionread) | `selection.read` | 1.2.0 | Main only |
| [ctx.card.propose](#ctxcardpropose) | `selection.read` and `card.propose` | 1.2.0 | Main only |

## Errors in general

Every method that returns a promise rejects with an `Error`. Its `message` is a short code, such as `denied`. All of these methods can reject with `denied`, `cancelled`, `timeout`, `failed`, `invalid`, `busy` or `version`. The entries below list only extra codes and special meanings. See [all codes and what to do](errors-and-limits.en.md#error-codes).

## definePlugin

```ts signature
export function definePlugin(plugin: Plugin<Context>)

export async function definePlugin(plugin: Plugin)
```

The first form is the main entry point. The second is `@pawprint/plugin-sdk/base`.

Registers the plugin and starts it. Call it once, at the top level of `src/main.tsx`.

- **Parameter** `plugin`: an object with `activate` and, if needed, `deactivate`. See [Plugin](#plugin).
- **Returns** a promise that resolves after `activate` has finished. It also resolves when `activate` fails, so do not use it to detect errors.
- **Errors**: if `activate` throws or rejects, Desktop stops the panel with the stop code `activation_failed`. The same happens for any uncaught error or unhandled rejection later on.

```ts
import { definePlugin } from '@pawprint/plugin-sdk';

definePlugin({
  activate() {
    document.getElementById('root')!.textContent = 'Panel ready';
  },
});
```

## ctx.has

```ts signature
has(permission: string): boolean;
```

Tells you whether the user granted a permission.

- **Parameter** `permission`: a [permission name](permissions.en.md#permission-list).
- **Returns** `true` if it was granted when the panel started and the panel is still active. Otherwise `false`, also for unknown names.
- **Errors**: none.

`true` does not promise that the next call succeeds.

```ts
if (ctx.has('workspace.active')) status.textContent = 'Allowed';
```

## ctx.onCommand

```ts signature
onCommand(id: string, handler: Handler): Disposable;
```

Runs a function when the user clicks a command.

- **Parameters** `id`: a command ID from `contributes.commands`. `handler`: a function, which may be `async`.
- **Returns** a [Disposable](#disposable). Call `dispose()` to stop listening.
- **Errors**: throws `Duplicate command handler` if the ID already has a handler. An ID that is not in the manifest causes no error, but its handler never runs.

Register commands inside `activate`. A command that opens the panel is delivered after `activate` finishes.

The team board is already disconnected when a command arrives, so `ctx.selection.read()` in a command handler always gives `failed`. Use a button inside the panel instead.

```ts
const hello = ctx.onCommand('hello', () => {
  status.textContent = 'Hello';
});
hello.dispose();
```

## ctx.onEvent

```ts signature
onEvent(key: string, handler: Handler): Disposable;
```

Runs a function when Desktop sends an event.

- **Parameters** `key`: an event name. `handler`: a function without parameters. One event can have several handlers.
- **Returns** a [Disposable](#disposable).
- **Errors**: none. Unknown events never arrive.

Host API 1.2.0 defines one event, `workspace.changed`, which needs the permission `workspace.active`. **No Desktop version so far sends it.** Do not rely on it.

```ts
ctx.onEvent('workspace.changed', () => {
  status.textContent = 'Workspace changed';
});
```

## ctx.workspace

```ts signature
workspace(): Promise<ActiveWorkspace>;
```

Reads the name of the workspace that is open in Desktop.

- **Returns** an [ActiveWorkspace](#activeworkspace). The field `git` is present only if `git.history.read` was granted.
- **Errors**: general codes only.

Users can create and rename workspaces. Call the method again when you need the current name. Switching to another workspace stops the panel.

```ts
const { name } = await ctx.workspace();
status.textContent = name;
```

## ctx.onWorkspaceChanged

```ts signature
onWorkspaceChanged(handler: Handler): Disposable;
```

A shortcut for `ctx.onEvent('workspace.changed', handler)`. The same limit applies: no Desktop version so far sends this event. The parameter, return value and errors are the same as for [ctx.onEvent](#ctxonevent).

```ts
ctx.onWorkspaceChanged(() => {
  status.textContent = 'Workspace changed';
});
```

## ctx.git.history

```ts signature
history(
  workspace: string,
  ref?: string | null,
  cursor?: string | null,
  limit?: number,
): Promise<HistoryPage>;
```

Reads one page of commits, newest first in topological order. That means a commit always comes before its parents.

- `workspace`: the value of `git.workspace` from [ctx.workspace](#ctxworkspace). It is valid for this panel only.
- `ref`: a full name from `HistoryPage.refs`, such as `refs/heads/main`. A short name such as `main` gives `invalid`. The default `null` combines all local branches, remote-tracking branches, tags and `HEAD`.
- `cursor`: the value of `next` from the page before. The default `null` starts at the beginning. Keep `ref` and `limit` the same while you page.
- `limit`: 1 to 50 commits. The default is 50.
- **Returns** a [HistoryPage](#historypage).
- **Errors**: any [GitError](#giterror) except `unknown_commit`. A `limit` outside the range gives `invalid`.

```ts
const { git } = await ctx.workspace();
if (git) {
  const page = await ctx.git.history(git.workspace, null, null, 20);
  status.textContent = page.rows.map((row) => row.subject).join('\n');
}
```

## ctx.git.commit

```ts signature
commit(workspace: string, version: string, sha: string, cursor?: string | null): Promise<CommitPage>;
```

Reads the message and the changed file names of one commit. It never returns file contents or diffs.

- `workspace`: as in [ctx.git.history](#ctxgithistory).
- `version`: the `version` of the history page that contains the commit.
- `sha`: a full SHA from a page that this panel has loaded. Other SHAs give `unknown_commit`.
- `cursor`: the value of `next` from the page before, or `null`.
- **Returns** a [CommitPage](#commitpage). Join `message` and `files` from all pages.
- **Errors**: any [GitError](#giterror) except `empty` and `unknown_ref`.

Changes are compared with the first parent. The first commit of a repository is compared with an empty tree.

```ts
const { git } = await ctx.workspace();
if (git) {
  const page = await ctx.git.history(git.workspace);
  const detail = await ctx.git.commit(git.workspace, page.version, page.rows[0].sha);
  status.textContent = detail.files.map((file) => file.status + ' ' + file.path).join('\n');
}
```

## ctx.selection.read

```ts signature
selection: { read(): Promise<Selection> };
```

Reads the one team card that the user has allowed. Each call checks with the team service that the card has not changed.

- **Returns** a [Selection](#selection). While the approval lasts, repeated calls return the same `ticket`.
- **Errors**: `failed` if no card is allowed, the card has changed, or the user has signed out. The code does not say which.

```ts
const card = await ctx.selection.read();
status.textContent = card.kind === 'note' ? card.text : card.payload.title;
```

## ctx.card.propose

```ts signature
card: { propose(ticket: string, payload: CardPayload): Promise<{ status: 'pending' }> };
```

Hands Desktop a draft for the user to confirm.

- `ticket`: the value from the latest [ctx.selection.read](#ctxselectionread).
- `payload`: a [CardPayload](#cardpayload) that follows the [text rules](card-contract.en.md#text-rules).
- **Returns** `{ status: 'pending' }`. The draft is waiting. Nothing has been shared yet.
- **Errors**: `invalid` if the payload breaks a rule. `failed` if the ticket is not valid or a draft is already waiting.

If the source is a note, confirming creates a new card. If the source is a card made by this plugin, confirming updates that card.

```ts
const source = await ctx.selection.read();
await ctx.card.propose(source.ticket, { title: 'Decision', lines: ['Build a prototype'] });
```

## Types

### Plugin

```ts signature
export interface Plugin<T = Context> {
  activate(context: T): void | Promise<void>;
  deactivate?(): void | Promise<void>;
}
```

`activate` has 5 seconds. `deactivate` has 300 ms, and `ctx` no longer works when it runs.

### Context

The object passed to `activate`. Its members are the `ctx` entries above. In the main entry point it extends the basic one.

```ts signature
export interface Context {
  has(permission: string): boolean;
  onCommand(id: string, handler: Handler): Disposable;
  onEvent(key: string, handler: Handler): Disposable;
}

export interface Context extends Base {
  selection: { read(): Promise<Selection> };
  card: { propose(ticket: string, payload: CardPayload): Promise<{ status: 'pending' }> };
  workspace(): Promise<ActiveWorkspace>;
  onWorkspaceChanged(handler: Handler): Disposable;
  git: GitReader;
}
```

### Handler

```ts signature
export type Handler = () => void | Promise<void>;
```

Handlers take no parameters. A handler that throws or rejects stops the panel, so catch errors inside it.

### Disposable

```ts signature
export type Disposable = { dispose: () => void };
```

### ActiveWorkspace

```ts signature
export interface ActiveWorkspace {
  name: string;
  git?: { workspace: string; label: string };
}
```

| Field | Meaning |
|---|---|
| `name` | Workspace name, up to 100 characters |
| `git.workspace` | A temporary value to pass to `ctx.git`. It is not a path. |
| `git.label` | Name of the chosen folder, up to 120 characters. Empty if no folder is chosen. |

### Selection

```ts signature
export type Selection = { ticket: string; version: number } & (
  | { kind: 'note'; text: string }
  | { kind: 'plugin-card'; schemaVersion: 1; payload: CardPayload }
);
```

| Field | Meaning |
|---|---|
| `ticket` | Stands for this approval. Do not store it. |
| `version` | Version of the source card. Moving the card can also change it. |
| `kind` | `note` for a sticky note, or `plugin-card` for a card made by this same plugin |
| `text` | Full text of the note. It may contain line breaks. |
| `schemaVersion` | Version of the card format. Always 1. It is unrelated to the version of your plugin. |
| `payload` | Content of the plugin card |

### CardPayload

```ts signature
export interface CardPayload {
  title: string;
  lines: string[];
}
```

No other fields are allowed. See the [text rules](card-contract.en.md#text-rules).

### GitReader

The type of `ctx.git`. It contains `history` and `commit`.

```ts signature
export interface GitReader {
  history(
    workspace: string,
    ref?: string | null,
    cursor?: string | null,
    limit?: number,
  ): Promise<HistoryPage>;
  commit(workspace: string, version: string, sha: string, cursor?: string | null): Promise<CommitPage>;
}
```

### HistoryPage

```ts signature
export interface HistoryPage {
  kind: 'history';
  version: string;
  head: string | null;
  branch: string | null;
  refs: GitRef[];
  rows: GitRow[];
  next: string | null;
}
```

| Field | Meaning |
|---|---|
| `version` | Fingerprint of all branches, tags and `HEAD`. If it changes, drop the pages you have loaded. |
| `head` | SHA of the checked-out commit, or `null` |
| `branch` | Full name of the checked-out branch, or `null` |
| `refs` | All branches and tags |
| `rows` | The commits on this page |
| `next` | Cursor for the next page, or `null` on the last page |

### GitRef

```ts signature
export interface GitRef {
  name: string;
  sha: string;
}
```

### GitRow

```ts signature
export interface GitRow {
  sha: string;
  parents: string[];
  author: string;
  authoredAt: number;
  subject: string;
}
```

| Field | Meaning |
|---|---|
| `parents` | SHAs of the parent commits. Empty for the first commit. |
| `author` | Author name, cut at 120 characters. No email address is included. |
| `authoredAt` | Author date in Unix seconds. Multiply by 1000 for JavaScript `Date`. |
| `subject` | Subject of the message, cut at 260 characters |

### CommitPage

```ts signature
export interface CommitPage {
  kind: 'commit';
  version: string;
  sha: string;
  parents: string[];
  message: string;
  files: GitFile[];
  next: string | null;
}
```

### GitFile

```ts signature
export interface GitFile {
  status: 'A' | 'M' | 'D' | 'T';
  path: string;
}
```

`A` is added, `M` modified, `D` deleted and `T` a change of type. A rename appears as one `D` and one `A`. `path` is relative to the repository.

### GitError

```ts signature
export type GitError =
  | 'no_workspace'
  | 'not_git'
  | 'empty'
  | 'workspace_changed'
  | 'history_changed'
  | 'invalid_cursor'
  | 'unknown_ref'
  | 'unknown_commit'
  | 'too_large'
  | 'unavailable';
```

These codes arrive as `Error.message`. See [Git codes](errors-and-limits.en.md#git-codes).

## Supported repositories

Desktop reads history with the Git program at `/usr/bin/git`. It works offline and never contacts a remote.

The chosen folder must be the root of an ordinary, complete repository with a real `.git` folder. These give `not_git`:

- Bare repositories, linked worktrees, shallow clones and partial clones
- Repositories with symbolic links inside `.git`, with `include` or `includeIf` in their Git config, or that borrow objects from another repository
- Repositories with a socket file inside `.git`, such as `fsmonitor--daemon.ipc` from the file monitor built into Git. Run `git config core.fsmonitor false` and `git fsmonitor--daemon stop`, then choose the folder again.
- Repositories with more than 250,000 entries inside `.git`

Partial clones are rejected in current Desktop source code. Desktop 0.3.0 did not check for them.
