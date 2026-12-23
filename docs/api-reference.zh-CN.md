# API 参考

[繁體中文](api-reference.md) · [English](api-reference.en.md) · **简体中文** · [日本語](api-reference.ja.md)

[开发者首页](../README.zh-CN.md) · [清单文件与插件包](manifest.zh-CN.md) · [权限与版本](permissions.zh-CN.md) · [错误与上限](errors-and-limits.zh-CN.md)

这页涵盖 `@pawprint/plugin-sdk` 1.2.0 导出的所有内容。签名抄自 [sdk/types](../sdk/types/index.ts)，并由自动检查确保两边一致。

## 导入入口

| 从哪里导入 | 包含什么 |
|---|---|
| `@pawprint/plugin-sdk` | `definePlugin` 和完整的 `Context`，以及 `Plugin`、`Handler`、`Disposable` 以外的所有类型 |
| `@pawprint/plugin-sdk/base` | `definePlugin` 和基本的 `Context`（`has`、`onCommand`、`onEvent`），以及类型 `Plugin`、`Handler`、`Disposable` |

## 总览

| 成员 | 权限 | 最低 Host API | 入口 |
|---|---|---|---|
| [definePlugin](#defineplugin) | 无 | 1.0.0 | 两者 |
| [ctx.has](#ctxhas) | 无 | 1.0.0 | 两者 |
| [ctx.onCommand](#ctxoncommand) | 无 | 1.0.0 | 两者 |
| [ctx.onEvent](#ctxonevent) | 依事件而定 | 1.0.0 | 两者 |
| [ctx.workspace](#ctxworkspace) | `workspace.active` | 1.0.0 | 仅主入口 |
| [ctx.onWorkspaceChanged](#ctxonworkspacechanged) | `workspace.active` | 1.0.0 | 仅主入口 |
| [ctx.git.history](#ctxgithistory) | `workspace.active` 和 `git.history.read` | 1.1.0 | 仅主入口 |
| [ctx.git.commit](#ctxgitcommit) | `workspace.active` 和 `git.history.read` | 1.1.0 | 仅主入口 |
| [ctx.selection.read](#ctxselectionread) | `selection.read` | 1.2.0 | 仅主入口 |
| [ctx.card.propose](#ctxcardpropose) | `selection.read` 和 `card.propose` | 1.2.0 | 仅主入口 |

## 错误的通用规则

所有返回 Promise 的方法，失败时都会以 `Error` 拒绝，`message` 是简短的代码，例如 `denied`。这些方法都可能出现 `denied`、`cancelled`、`timeout`、`failed`、`invalid`、`busy` 或 `version`。下面各节只列额外的代码和特殊意义。请看[所有代码与处理方式](errors-and-limits.zh-CN.md#错误代码)。

## definePlugin

```ts signature
export function definePlugin(plugin: Plugin<Context>)

export async function definePlugin(plugin: Plugin)
```

第一个是主入口的形式，第二个是 `@pawprint/plugin-sdk/base` 的形式。

注册插件并启动。在 `src/main.tsx` 最外层调用一次。

- **参数** `plugin`：含有 `activate` 的对象，需要时加上 `deactivate`。见 [Plugin](#plugin)。
- **返回**一个 Promise，在 `activate` 结束后完成。`activate` 失败时它也会完成，所以不能用来检测错误。
- **错误**：`activate` 抛出错误或拒绝时，Desktop 会停止面板，停止代码是 `activation_failed`。之后任何没接住的错误或没处理的拒绝也一样。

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

查询用户有没有给某个权限。

- **参数** `permission`：[权限名称](permissions.zh-CN.md#权限列表)。
- **返回** `true` 表示面板启动时有拿到，而且面板仍在运行。其他情况都是 `false`，包括不认识的名称。
- **错误**：无。

`true` 不保证下一次调用会成功。

```ts
if (ctx.has('workspace.active')) status.textContent = 'Allowed';
```

## ctx.onCommand

```ts signature
onCommand(id: string, handler: Handler): Disposable;
```

用户按下命令时运行函数。

- **参数** `id`：`contributes.commands` 里的命令 ID。`handler`：处理函数，可以是 `async`。
- **返回** [Disposable](#disposable)。调用 `dispose()` 停止接收。
- **错误**：同一个 ID 已有处理函数时，抛出 `Duplicate command handler`。ID 不在 manifest 里不会报错，但函数永远不会运行。

请在 `activate` 里注册。如果是命令打开了面板，命令会在 `activate` 完成后送达。

按下命令时，团队白板已经断线，所以处理函数里的 `ctx.selection.read()` 一定得到 `failed`。请改用面板里的按钮。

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

Desktop 发送事件时运行函数。

- **参数** `key`：事件名称。`handler`：不带参数的函数。同一事件可以有多个处理函数。
- **返回** [Disposable](#disposable)。
- **错误**：无。不认识的事件永远不会送达。

Host API 1.2.0 只定义一个事件 `workspace.changed`，需要 `workspace.active` 权限。**到目前为止，没有任何 Desktop 版本会发送它**，请不要依赖。

```ts
ctx.onEvent('workspace.changed', () => {
  status.textContent = 'Workspace changed';
});
```

## ctx.workspace

```ts signature
workspace(): Promise<ActiveWorkspace>;
```

读取 Desktop 目前打开的工作区名称。

- **返回** [ActiveWorkspace](#activeworkspace)。只有拿到 `git.history.read` 时才有 `git` 字段。
- **错误**：只有通用代码。

用户可以创建工作区，也可以改名。需要最新名称时请重新调用。切换到别的工作区会停止面板。

```ts
const { name } = await ctx.workspace();
status.textContent = name;
```

## ctx.onWorkspaceChanged

```ts signature
onWorkspaceChanged(handler: Handler): Disposable;
```

等于 `ctx.onEvent('workspace.changed', handler)` 的简写，限制也相同：到目前为止没有任何 Desktop 版本会发送这个事件。参数、返回和错误与 [ctx.onEvent](#ctxonevent) 相同。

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

读取一页提交，新的在前，依拓扑顺序排列，也就是每个提交一定排在它的父提交之前。

- `workspace`：[ctx.workspace](#ctxworkspace) 返回的 `git.workspace`，只在这个面板有效。
- `ref`：`HistoryPage.refs` 里的完整名称，例如 `refs/heads/main`。`main` 这种短名称会得到 `invalid`。默认 `null` 会合并所有本地分支、远程追踪分支、标签和 `HEAD`。
- `cursor`：上一页的 `next`。默认 `null` 从头开始。翻页时 `ref` 和 `limit` 要保持相同。
- `limit`：1 到 50 个，默认 50。
- **返回** [HistoryPage](#historypage)。
- **错误**：`unknown_commit` 以外的所有 [GitError](#giterror)。`limit` 超出范围时是 `invalid`。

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

读取一个提交的消息和变更文件名。永远不会返回文件内容或差异。

- `workspace`：同 [ctx.git.history](#ctxgithistory)。
- `version`：这个提交所在历史页的 `version`。
- `sha`：这个面板已加载页面里的完整 SHA。其他 SHA 会得到 `unknown_commit`。
- `cursor`：上一页的 `next`，或 `null`。
- **返回** [CommitPage](#commitpage)。请把每一页的 `message` 和 `files` 接起来。
- **错误**：`empty` 和 `unknown_ref` 以外的所有 [GitError](#giterror)。

变更是和第一个父提交比较。仓库的第一个提交则和空树比较。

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

读取用户允许的那一张团队卡片。每次调用都会向团队服务确认卡片没有变。

- **返回** [Selection](#selection)。同意仍有效时，重复调用会拿到相同的 `ticket`。
- **错误**：没有允许任何卡片、卡片已变更，或用户已退出登录时，都是 `failed`。代码不会说明是哪一种。

```ts
const card = await ctx.selection.read();
status.textContent = card.kind === 'note' ? card.text : card.payload.title;
```

## ctx.card.propose

```ts signature
card: { propose(ticket: string, payload: CardPayload): Promise<{ status: 'pending' }> };
```

把草稿交给 Desktop，等用户确认。

- `ticket`：最近一次 [ctx.selection.read](#ctxselectionread) 拿到的值。
- `payload`：符合[文字规则](card-contract.zh-CN.md#文字规则)的 [CardPayload](#cardpayload)。
- **返回** `{ status: 'pending' }`。草稿正在等待，还没有分享任何东西。
- **错误**：内容违反规则是 `invalid`。票据无效或已有草稿在等待是 `failed`。

来源是便签时，确认后会新增一张卡。来源是这个插件做的卡时，确认后会更新那张卡。

```ts
const source = await ctx.selection.read();
await ctx.card.propose(source.ticket, { title: 'Decision', lines: ['Build a prototype'] });
```

## 类型

### Plugin

```ts signature
export interface Plugin<T = Context> {
  activate(context: T): void | Promise<void>;
  deactivate?(): void | Promise<void>;
}
```

`activate` 有 5 秒。`deactivate` 有 300 ms，运行时 `ctx` 已经失效。

### Context

传给 `activate` 的对象，成员就是上面各个 `ctx` 项目。主入口的版本扩展自基本版本。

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

处理函数没有参数。抛出错误或拒绝会停止面板，所以请在函数里接住错误。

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

| 字段 | 意义 |
|---|---|
| `name` | 工作区名称，最多 100 个字符 |
| `git.workspace` | 传给 `ctx.git` 的暂时值，不是路径。 |
| `git.label` | 选定文件夹的名称，最多 120 个字符。没选文件夹时是空字符串。 |

### Selection

```ts signature
export type Selection = { ticket: string; version: number } & (
  | { kind: 'note'; text: string }
  | { kind: 'plugin-card'; schemaVersion: 1; payload: CardPayload }
);
```

| 字段 | 意义 |
|---|---|
| `ticket` | 代表这一次同意，不要存起来。 |
| `version` | 来源卡片的版本。移动卡片也可能让它改变。 |
| `kind` | `note` 是便签，`plugin-card` 是这个插件自己做的卡 |
| `text` | 便签的全部文字，可能有换行。 |
| `schemaVersion` | 卡片格式的版本，固定是 1，和插件自己的版本无关。 |
| `payload` | 插件卡的内容 |

### CardPayload

```ts signature
export interface CardPayload {
  title: string;
  lines: string[];
}
```

不能有其他字段。见[文字规则](card-contract.zh-CN.md#文字规则)。

### GitReader

`ctx.git` 的类型，包含 `history` 和 `commit`。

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

| 字段 | 意义 |
|---|---|
| `version` | 所有分支、标签和 `HEAD` 的指纹。改变时请丢掉已加载的页面。 |
| `head` | 目前检出提交的 SHA，或 `null` |
| `branch` | 目前检出分支的完整名称，或 `null` |
| `refs` | 所有分支和标签 |
| `rows` | 这一页的提交 |
| `next` | 下一页的游标，最后一页是 `null` |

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

| 字段 | 意义 |
|---|---|
| `parents` | 父提交的 SHA。第一个提交是空数组。 |
| `author` | 作者名称，超过 120 个字符会截断。不含电子邮件。 |
| `authoredAt` | 作者日期，单位是 Unix 秒。给 JavaScript `Date` 用要乘以 1000。 |
| `subject` | 消息的主题，超过 260 个字符会截断 |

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

`A` 是新增，`M` 是修改，`D` 是删除，`T` 是类型改变。改名会显示成一个 `D` 加一个 `A`。`path` 是相对于仓库的路径。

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

这些代码会出现在 `Error.message`。见 [Git 代码](errors-and-limits.zh-CN.md#git-代码)。

## 支持的仓库

Desktop 用 `/usr/bin/git` 这个程序读历史。它离线工作，不会连到远程。

选定的文件夹必须是普通、完整仓库的根目录，里面有真正的 `.git` 文件夹。以下情况会得到 `not_git`：

- 裸仓库、链接的工作树、浅克隆、部分克隆
- `.git` 里有符号链接、Git 设置用了 `include` 或 `includeIf`，或向其他仓库借用对象
- `.git` 里有 socket 文件，例如 Git 内置文件监视留下的 `fsmonitor--daemon.ipc`。请运行 `git config core.fsmonitor false` 和 `git fsmonitor--daemon stop`，再选一次文件夹。
- `.git` 里的项目超过 250,000 个

目前的 Desktop 源代码会拒绝部分克隆。Desktop 0.3.0 没有检查这一项。
