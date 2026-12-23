# API 參考

**繁體中文** · [English](api-reference.en.md) · [简体中文](api-reference.zh-CN.md) · [日本語](api-reference.ja.md)

[開發者首頁](../README.md) · [宣告檔與套件](manifest.md) · [權限與版本](permissions.md) · [錯誤與上限](errors-and-limits.md)

這頁涵蓋 `@pawprint/plugin-sdk` 1.2.0 匯出的所有內容。簽章抄自 [sdk/types](../sdk/types/index.ts)，並由自動檢查確保兩邊一致。

## 匯入入口

| 從哪裡匯入 | 包含什麼 |
|---|---|
| `@pawprint/plugin-sdk` | `definePlugin` 和完整的 `Context`，以及 `Plugin`、`Handler`、`Disposable` 以外的所有型別 |
| `@pawprint/plugin-sdk/base` | `definePlugin` 和基本的 `Context`（`has`、`onCommand`、`onEvent`），以及型別 `Plugin`、`Handler`、`Disposable` |

## 總覽

| 成員 | 權限 | 最低 Host API | 入口 |
|---|---|---|---|
| [definePlugin](#defineplugin) | 無 | 1.0.0 | 兩者 |
| [ctx.has](#ctxhas) | 無 | 1.0.0 | 兩者 |
| [ctx.onCommand](#ctxoncommand) | 無 | 1.0.0 | 兩者 |
| [ctx.onEvent](#ctxonevent) | 依事件而定 | 1.0.0 | 兩者 |
| [ctx.workspace](#ctxworkspace) | `workspace.active` | 1.0.0 | 僅主入口 |
| [ctx.onWorkspaceChanged](#ctxonworkspacechanged) | `workspace.active` | 1.0.0 | 僅主入口 |
| [ctx.git.history](#ctxgithistory) | `workspace.active` 和 `git.history.read` | 1.1.0 | 僅主入口 |
| [ctx.git.commit](#ctxgitcommit) | `workspace.active` 和 `git.history.read` | 1.1.0 | 僅主入口 |
| [ctx.selection.read](#ctxselectionread) | `selection.read` | 1.2.0 | 僅主入口 |
| [ctx.card.propose](#ctxcardpropose) | `selection.read` 和 `card.propose` | 1.2.0 | 僅主入口 |

## 錯誤的共通規則

所有回傳 Promise 的方法，失敗時都會以 `Error` 拒絕，`message` 是簡短的代碼，例如 `denied`。這些方法都可能出現 `denied`、`cancelled`、`timeout`、`failed`、`invalid`、`busy` 或 `version`。下面各節只列額外的代碼和特殊意義。請看[所有代碼與處理方式](errors-and-limits.md#錯誤代碼)。

## definePlugin

```ts signature
export function definePlugin(plugin: Plugin<Context>)

export async function definePlugin(plugin: Plugin)
```

第一個是主入口的形式，第二個是 `@pawprint/plugin-sdk/base` 的形式。

登記外掛並啟動。在 `src/main.tsx` 最外層呼叫一次。

- **參數** `plugin`：含有 `activate` 的物件，需要時加上 `deactivate`。見 [Plugin](#plugin)。
- **回傳**一個 Promise，在 `activate` 結束後完成。`activate` 失敗時它也會完成，所以不能用來偵測錯誤。
- **錯誤**：`activate` 丟出錯誤或拒絕時，Desktop 會停止面板，停止代碼是 `activation_failed`。之後任何沒接住的錯誤或沒處理的拒絕也一樣。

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

查詢使用者有沒有給某個權限。

- **參數** `permission`：[權限名稱](permissions.md#權限清單)。
- **回傳** `true` 表示面板啟動時有拿到，而且面板仍在執行。其他情況都是 `false`，包括不認識的名稱。
- **錯誤**：無。

`true` 不保證下一次呼叫會成功。

```ts
if (ctx.has('workspace.active')) status.textContent = 'Allowed';
```

## ctx.onCommand

```ts signature
onCommand(id: string, handler: Handler): Disposable;
```

使用者按下指令時執行函式。

- **參數** `id`：`contributes.commands` 裡的指令 ID。`handler`：處理函式，可以是 `async`。
- **回傳** [Disposable](#disposable)。呼叫 `dispose()` 停止接收。
- **錯誤**：同一個 ID 已有處理函式時，丟出 `Duplicate command handler`。ID 不在 manifest 裡不會報錯，但函式永遠不會執行。

請在 `activate` 裡登記。如果是指令打開了面板，指令會在 `activate` 完成後送達。

按下指令時，團隊白板已經斷線，所以處理函式裡的 `ctx.selection.read()` 一定得到 `failed`。請改用面板裡的按鈕。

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

Desktop 送出事件時執行函式。

- **參數** `key`：事件名稱。`handler`：不帶參數的函式。同一事件可以有多個處理函式。
- **回傳** [Disposable](#disposable)。
- **錯誤**：無。不認識的事件永遠不會送達。

Host API 1.2.0 只定義一個事件 `workspace.changed`，需要 `workspace.active` 權限。**到目前為止，沒有任何 Desktop 版本會送出它**，請不要依賴。

```ts
ctx.onEvent('workspace.changed', () => {
  status.textContent = 'Workspace changed';
});
```

## ctx.workspace

```ts signature
workspace(): Promise<ActiveWorkspace>;
```

讀取 Desktop 目前開啟的工作區名稱。

- **回傳** [ActiveWorkspace](#activeworkspace)。只有拿到 `git.history.read` 時才有 `git` 欄位。
- **錯誤**：只有共通代碼。

使用者可以建立工作區，也可以改名。需要最新名稱時請重新呼叫。切換到別的工作區會停止面板。

```ts
const { name } = await ctx.workspace();
status.textContent = name;
```

## ctx.onWorkspaceChanged

```ts signature
onWorkspaceChanged(handler: Handler): Disposable;
```

等於 `ctx.onEvent('workspace.changed', handler)` 的簡寫，限制也相同：到目前為止沒有任何 Desktop 版本會送出這個事件。參數、回傳和錯誤與 [ctx.onEvent](#ctxonevent) 相同。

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

讀取一頁提交，新的在前，依拓撲順序排列，也就是每筆提交一定排在它的父提交之前。

- `workspace`：[ctx.workspace](#ctxworkspace) 回傳的 `git.workspace`，只在這個面板有效。
- `ref`：`HistoryPage.refs` 裡的完整名稱，例如 `refs/heads/main`。`main` 這種短名稱會得到 `invalid`。預設 `null` 會合併所有本機分支、遠端追蹤分支、標籤和 `HEAD`。
- `cursor`：上一頁的 `next`。預設 `null` 從頭開始。翻頁時 `ref` 和 `limit` 要保持相同。
- `limit`：1 到 50 筆，預設 50。
- **回傳** [HistoryPage](#historypage)。
- **錯誤**：`unknown_commit` 以外的所有 [GitError](#giterror)。`limit` 超出範圍時是 `invalid`。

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

讀取一筆提交的訊息和變更檔名。永遠不會回傳檔案內容或差異。

- `workspace`：同 [ctx.git.history](#ctxgithistory)。
- `version`：這筆提交所在歷史頁的 `version`。
- `sha`：這個面板已載入頁面裡的完整 SHA。其他 SHA 會得到 `unknown_commit`。
- `cursor`：上一頁的 `next`，或 `null`。
- **回傳** [CommitPage](#commitpage)。請把每一頁的 `message` 和 `files` 接起來。
- **錯誤**：`empty` 和 `unknown_ref` 以外的所有 [GitError](#giterror)。

變更是和第一個父提交比較。儲存庫的第一筆提交則和空樹比較。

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

讀取使用者允許的那一張團隊卡片。每次呼叫都會向團隊服務確認卡片沒有變。

- **回傳** [Selection](#selection)。同意仍有效時，重複呼叫會拿到相同的 `ticket`。
- **錯誤**：沒有允許任何卡片、卡片已變更，或使用者已登出時，都是 `failed`。代碼不會說明是哪一種。

```ts
const card = await ctx.selection.read();
status.textContent = card.kind === 'note' ? card.text : card.payload.title;
```

## ctx.card.propose

```ts signature
card: { propose(ticket: string, payload: CardPayload): Promise<{ status: 'pending' }> };
```

把草稿交給 Desktop，等使用者確認。

- `ticket`：最近一次 [ctx.selection.read](#ctxselectionread) 拿到的值。
- `payload`：符合[文字規則](card-contract.md#文字規則)的 [CardPayload](#cardpayload)。
- **回傳** `{ status: 'pending' }`。草稿正在等待，還沒有分享任何東西。
- **錯誤**：內容違反規則是 `invalid`。票券無效或已有草稿在等待是 `failed`。

來源是便利貼時，確認後會新增一張卡。來源是這個外掛做的卡時，確認後會更新那張卡。

```ts
const source = await ctx.selection.read();
await ctx.card.propose(source.ticket, { title: 'Decision', lines: ['Build a prototype'] });
```

## 型別

### Plugin

```ts signature
export interface Plugin<T = Context> {
  activate(context: T): void | Promise<void>;
  deactivate?(): void | Promise<void>;
}
```

`activate` 有 5 秒。`deactivate` 有 300 ms，執行時 `ctx` 已經失效。

### Context

傳給 `activate` 的物件，成員就是上面各個 `ctx` 項目。主入口的版本延伸自基本版本。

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

處理函式沒有參數。丟出錯誤或拒絕會停止面板，所以請在函式裡接住錯誤。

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

| 欄位 | 意義 |
|---|---|
| `name` | 工作區名稱，最多 100 個字元 |
| `git.workspace` | 傳給 `ctx.git` 的暫時值，不是路徑。 |
| `git.label` | 選定資料夾的名稱，最多 120 個字元。沒選資料夾時是空字串。 |

### Selection

```ts signature
export type Selection = { ticket: string; version: number } & (
  | { kind: 'note'; text: string }
  | { kind: 'plugin-card'; schemaVersion: 1; payload: CardPayload }
);
```

| 欄位 | 意義 |
|---|---|
| `ticket` | 代表這一次同意，不要存起來。 |
| `version` | 來源卡片的版本。移動卡片也可能讓它改變。 |
| `kind` | `note` 是便利貼，`plugin-card` 是這個外掛自己做的卡 |
| `text` | 便利貼的全部文字，可能有換行。 |
| `schemaVersion` | 卡片格式的版本，固定是 1，和外掛自己的版本無關。 |
| `payload` | 外掛卡的內容 |

### CardPayload

```ts signature
export interface CardPayload {
  title: string;
  lines: string[];
}
```

不能有其他欄位。見[文字規則](card-contract.md#文字規則)。

### GitReader

`ctx.git` 的型別，包含 `history` 和 `commit`。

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

| 欄位 | 意義 |
|---|---|
| `version` | 所有分支、標籤和 `HEAD` 的指紋。改變時請丟掉已載入的頁面。 |
| `head` | 目前簽出提交的 SHA，或 `null` |
| `branch` | 目前簽出分支的完整名稱，或 `null` |
| `refs` | 所有分支和標籤 |
| `rows` | 這一頁的提交 |
| `next` | 下一頁的游標，最後一頁是 `null` |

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

| 欄位 | 意義 |
|---|---|
| `parents` | 父提交的 SHA。第一筆提交是空陣列。 |
| `author` | 作者名稱，超過 120 個字元會截斷。不含電子郵件。 |
| `authoredAt` | 作者日期，單位是 Unix 秒。給 JavaScript `Date` 用要乘以 1000。 |
| `subject` | 訊息的主旨，超過 260 個字元會截斷 |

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

`A` 是新增，`M` 是修改，`D` 是刪除，`T` 是類型改變。改名會顯示成一個 `D` 加一個 `A`。`path` 是相對於儲存庫的路徑。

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

這些代碼會出現在 `Error.message`。見 [Git 代碼](errors-and-limits.md#git-代碼)。

## 支援的儲存庫

Desktop 用 `/usr/bin/git` 這個程式讀歷史。它離線運作，不會連到遠端。

選定的資料夾必須是一般、完整儲存庫的根目錄，裡面有真正的 `.git` 資料夾。以下情況會得到 `not_git`：

- 裸儲存庫、連結的工作樹、淺層複製、部分複製
- `.git` 裡有符號連結、Git 設定用了 `include` 或 `includeIf`，或向其他儲存庫借用物件
- `.git` 裡有 socket 檔，例如 Git 內建檔案監看留下的 `fsmonitor--daemon.ipc`。請執行 `git config core.fsmonitor false` 和 `git fsmonitor--daemon stop`，再選一次資料夾。
- `.git` 裡的項目超過 250,000 個

目前的 Desktop 原始碼會拒絕部分複製。Desktop 0.3.0 沒有檢查這一項。
