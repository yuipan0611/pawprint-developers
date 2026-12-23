# API リファレンス

[繁體中文](api-reference.md) · [English](api-reference.en.md) · [简体中文](api-reference.zh-CN.md) · **日本語**

[開発者ホーム](../README.ja.md) · [マニフェストとパッケージ](manifest.ja.md) · [権限とバージョン](permissions.ja.md) · [エラーと上限](errors-and-limits.ja.md)

`@pawprint/plugin-sdk` 1.2.0 がエクスポートするすべてを説明します。シグネチャは [sdk/types](../sdk/types/index.ts) から写したもので、両者が一致することを自動で検査しています。

## インポート元

| インポート元 | 内容 |
|---|---|
| `@pawprint/plugin-sdk` | `definePlugin`、完全な `Context`、および `Plugin`、`Handler`、`Disposable` 以外のすべての型 |
| `@pawprint/plugin-sdk/base` | `definePlugin`、基本の `Context`（`has`、`onCommand`、`onEvent`）、および型 `Plugin`、`Handler`、`Disposable` |

## 一覧

| メンバー | 権限 | 最低 Host API | インポート元 |
|---|---|---|---|
| [definePlugin](#defineplugin) | なし | 1.0.0 | 両方 |
| [ctx.has](#ctxhas) | なし | 1.0.0 | 両方 |
| [ctx.onCommand](#ctxoncommand) | なし | 1.0.0 | 両方 |
| [ctx.onEvent](#ctxonevent) | イベントによる | 1.0.0 | 両方 |
| [ctx.workspace](#ctxworkspace) | `workspace.active` | 1.0.0 | メインのみ |
| [ctx.onWorkspaceChanged](#ctxonworkspacechanged) | `workspace.active` | 1.0.0 | メインのみ |
| [ctx.git.history](#ctxgithistory) | `workspace.active` と `git.history.read` | 1.1.0 | メインのみ |
| [ctx.git.commit](#ctxgitcommit) | `workspace.active` と `git.history.read` | 1.1.0 | メインのみ |
| [ctx.selection.read](#ctxselectionread) | `selection.read` | 1.2.0 | メインのみ |
| [ctx.card.propose](#ctxcardpropose) | `selection.read` と `card.propose` | 1.2.0 | メインのみ |

## エラーの共通規則

Promise を返すメソッドは、失敗すると `Error` で拒否します。`message` は `denied` のような短いコードです。どのメソッドでも `denied`、`cancelled`、`timeout`、`failed`、`invalid`、`busy`、`version` が起こりえます。以下の各節では、追加のコードと特別な意味だけを書きます。[すべてのコードと対処](errors-and-limits.ja.md#エラーコード)をご覧ください。

## definePlugin

```ts signature
export function definePlugin(plugin: Plugin<Context>)

export async function definePlugin(plugin: Plugin)
```

一つ目はメインのインポート元、二つ目は `@pawprint/plugin-sdk/base` の形です。

プラグインを登録して開始します。`src/main.tsx` の最上位で一度だけ呼び出します。

- **引数** `plugin`：`activate` と、必要なら `deactivate` を持つオブジェクト。[Plugin](#plugin) を参照。
- **戻り値**：`activate` が終わると完了する Promise。`activate` が失敗しても完了するので、エラーの検出には使えません。
- **エラー**：`activate` がエラーを起こすか拒否すると、Desktop は停止コード `activation_failed` でパネルを止めます。その後の、捕捉されないエラーや処理されない拒否でも同じです。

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

ユーザーが権限を許可したかどうかを調べます。

- **引数** `permission`：[権限の名前](permissions.ja.md#権限の一覧)。
- **戻り値**：パネルの開始時に許可されていて、パネルがまだ動いていれば `true`。知らない名前を含め、それ以外はすべて `false`。
- **エラー**：なし。

`true` でも、次の呼び出しが成功するとは限りません。

```ts
if (ctx.has('workspace.active')) status.textContent = 'Allowed';
```

## ctx.onCommand

```ts signature
onCommand(id: string, handler: Handler): Disposable;
```

ユーザーがコマンドを押したときに関数を実行します。

- **引数** `id`：`contributes.commands` にあるコマンドの ID。`handler`：処理関数。`async` でもかまいません。
- **戻り値**：[Disposable](#disposable)。`dispose()` を呼び出すと受け取りをやめます。
- **エラー**：同じ ID の処理関数がすでにあると `Duplicate command handler` が発生します。マニフェストにない ID ではエラーになりませんが、関数は動きません。

`activate` の中で登録してください。コマンドでパネルが開いた場合、コマンドは `activate` が終わった後に届きます。

コマンドが届いた時点でチームボードとの接続は切れているため、処理関数の中の `ctx.selection.read()` は必ず `failed` になります。代わりにパネル内のボタンを使ってください。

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

Desktop がイベントを送ったときに関数を実行します。

- **引数** `key`：イベントの名前。`handler`：引数のない関数。一つのイベントに複数の関数を登録できます。
- **戻り値**：[Disposable](#disposable)。
- **エラー**：なし。知らないイベントは届きません。

Host API 1.2.0 が定めるイベントは `workspace.changed` だけで、`workspace.active` 権限が必要です。**これまでのどの Desktop も、このイベントを送りません**。頼らないでください。

```ts
ctx.onEvent('workspace.changed', () => {
  status.textContent = 'Workspace changed';
});
```

## ctx.workspace

```ts signature
workspace(): Promise<ActiveWorkspace>;
```

Desktop で開いているワークスペースの名前を読みます。

- **戻り値**：[ActiveWorkspace](#activeworkspace)。`git` は `git.history.read` が許可されたときだけあります。
- **エラー**：共通のコードだけ。

ユーザーはワークスペースを作ったり、名前を変えたりできます。最新の名前が必要なら、呼び出し直してください。別のワークスペースに切り替えると、パネルは止まります。

```ts
const { name } = await ctx.workspace();
status.textContent = name;
```

## ctx.onWorkspaceChanged

```ts signature
onWorkspaceChanged(handler: Handler): Disposable;
```

`ctx.onEvent('workspace.changed', handler)` の短い書き方です。同じ制限があり、これまでのどの Desktop もこのイベントを送りません。引数、戻り値、エラーは [ctx.onEvent](#ctxonevent) と同じです。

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

コミットを一ページ読みます。新しいものが先で、トポロジカル順に並びます。つまり、コミットは必ず自分の親より前に来ます。

- `workspace`：[ctx.workspace](#ctxworkspace) が返す `git.workspace`。このパネルだけで有効です。
- `ref`：`HistoryPage.refs` にある完全な名前。例：`refs/heads/main`。`main` のような短い名前は `invalid` になります。既定の `null` は、すべてのローカルブランチ、リモート追跡ブランチ、タグ、`HEAD` をまとめます。
- `cursor`：前のページの `next`。既定の `null` は最初から読みます。続きを読むときは `ref` と `limit` を同じにします。
- `limit`：1 から 50 件。既定は 50 です。
- **戻り値**：[HistoryPage](#historypage)。
- **エラー**：`unknown_commit` 以外のすべての [GitError](#giterror)。`limit` が範囲外なら `invalid`。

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

コミット一件のメッセージと、変更されたファイルの名前を読みます。ファイルの内容や差分は返りません。

- `workspace`：[ctx.git.history](#ctxgithistory) と同じ。
- `version`：このコミットがあった履歴ページの `version`。
- `sha`：このパネルが読み込んだページにある完全な SHA。他の SHA は `unknown_commit` になります。
- `cursor`：前のページの `next`、または `null`。
- **戻り値**：[CommitPage](#commitpage)。各ページの `message` と `files` をつなげてください。
- **エラー**：`empty` と `unknown_ref` 以外のすべての [GitError](#giterror)。

変更は最初の親コミットと比べたものです。リポジトリの最初のコミットは、空のツリーと比べます。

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

ユーザーが許可したチームカード一枚を読みます。呼び出すたびに、カードが変わっていないことをチームサービスに確かめます。

- **戻り値**：[Selection](#selection)。許可が有効な間は、何度呼び出しても同じ `ticket` です。
- **エラー**：許可されたカードがない、カードが変わった、ユーザーがサインアウトした場合は `failed`。どれなのかはコードからはわかりません。

```ts
const card = await ctx.selection.read();
status.textContent = card.kind === 'note' ? card.text : card.payload.title;
```

## ctx.card.propose

```ts signature
card: { propose(ticket: string, payload: CardPayload): Promise<{ status: 'pending' }> };
```

下書きを Desktop に渡し、ユーザーの確定を待ちます。

- `ticket`：最後の [ctx.selection.read](#ctxselectionread) で得た値。
- `payload`：[文字の規則](card-contract.ja.md#文字の規則)に合う [CardPayload](#cardpayload)。
- **戻り値**：`{ status: 'pending' }`。下書きは待っている状態で、まだ何も共有されていません。
- **エラー**：内容が規則に合わなければ `invalid`。チケットが無効か、下書きがすでに待っていれば `failed`。

元が付箋なら、確定すると新しいカードが加わります。元がこのプラグインのカードなら、確定するとそのカードが更新されます。

```ts
const source = await ctx.selection.read();
await ctx.card.propose(source.ticket, { title: 'Decision', lines: ['Build a prototype'] });
```

## 型

### Plugin

```ts signature
export interface Plugin<T = Context> {
  activate(context: T): void | Promise<void>;
  deactivate?(): void | Promise<void>;
}
```

`activate` の制限時間は 5 秒です。`deactivate` は 300 ms で、動くときには `ctx` はもう使えません。

### Context

`activate` に渡されるオブジェクトです。メンバーは、上の `ctx` の各項目です。メインのインポート元のものは、基本のものを拡張しています。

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

処理関数に引数はありません。エラーや拒否が起きるとパネルが止まるので、関数の中で捕捉してください。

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

| 項目 | 意味 |
|---|---|
| `name` | ワークスペースの名前。最大 100 文字 |
| `git.workspace` | `ctx.git` に渡す一時的な値。パスではありません。 |
| `git.label` | 選んだフォルダーの名前。最大 120 文字。フォルダーが選ばれていなければ空です。 |

### Selection

```ts signature
export type Selection = { ticket: string; version: number } & (
  | { kind: 'note'; text: string }
  | { kind: 'plugin-card'; schemaVersion: 1; payload: CardPayload }
);
```

| 項目 | 意味 |
|---|---|
| `ticket` | この許可を表す値。保存しないでください。 |
| `version` | 元のカードのバージョン。カードを動かしても変わることがあります。 |
| `kind` | `note` は付箋、`plugin-card` はこのプラグイン自身が作ったカード |
| `text` | 付箋の全文。改行を含むことがあります。 |
| `schemaVersion` | カード形式のバージョン。常に 1。プラグインのバージョンとは関係ありません。 |
| `payload` | プラグインカードの内容 |

### CardPayload

```ts signature
export interface CardPayload {
  title: string;
  lines: string[];
}
```

他の項目は使えません。[文字の規則](card-contract.ja.md#文字の規則)を参照。

### GitReader

`ctx.git` の型です。`history` と `commit` を含みます。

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

| 項目 | 意味 |
|---|---|
| `version` | すべてのブランチ、タグ、`HEAD` から作った値。変わったら、読み込んだページを捨ててください。 |
| `head` | チェックアウト中のコミットの SHA、または `null` |
| `branch` | チェックアウト中のブランチの完全な名前、または `null` |
| `refs` | すべてのブランチとタグ |
| `rows` | このページのコミット |
| `next` | 次のページのカーソル。最後のページでは `null` |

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

| 項目 | 意味 |
|---|---|
| `parents` | 親コミットの SHA。最初のコミットでは空です。 |
| `author` | 作者名。120 文字で切り詰めます。メールアドレスは含みません。 |
| `authoredAt` | 作成日時の Unix 秒。JavaScript の `Date` で使うには 1000 を掛けます。 |
| `subject` | メッセージの件名。260 文字で切り詰めます |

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

`A` は追加、`M` は変更、`D` は削除、`T` は種類の変更です。名前の変更は、`D` 一つと `A` 一つで表します。`path` はリポジトリからの相対パスです。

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

これらのコードは `Error.message` に入ります。[Git のコード](errors-and-limits.ja.md#git-のコード)を参照。

## 対応するリポジトリ

Desktop は `/usr/bin/git` にある Git で履歴を読みます。オフラインで動き、リモートには接続しません。

選ぶフォルダーは、本物の `.git` フォルダーを持つ、通常の完全なリポジトリのルートでなければなりません。次の場合は `not_git` になります。

- ベアリポジトリ、リンクされたワークツリー、浅いクローン、部分クローン
- `.git` の中にシンボリックリンクがある、Git の設定で `include` や `includeIf` を使っている、または他のリポジトリからオブジェクトを借りている
- `.git` の中にソケットファイルがある。例：Git 内蔵のファイル監視が作る `fsmonitor--daemon.ipc`。`git config core.fsmonitor false` と `git fsmonitor--daemon stop` を実行し、フォルダーを選び直します
- `.git` の中の項目が 250,000 個を超える

今の Desktop のソースコードは部分クローンを拒否します。Desktop 0.3.0 は検査していませんでした。
