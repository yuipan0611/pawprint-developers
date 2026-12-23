# 操作ガイド

[繁體中文](guides.md) · [English](guides.en.md) · [简体中文](guides.zh-CN.md) · **日本語**

[開発者ホーム](../README.ja.md) · [クイックスタート](quickstart.ja.md) · [API リファレンス](api-reference.ja.md) · [テストと配布](testing.ja.md)

一つの節で一つの作業を説明します。[作成ツール](quickstart.ja.md#5-自分の-id-でプラグインを作る)でプロジェクトを作ってあることを前提とします。`import` で始まるもの以外、コードは `activate(ctx)` の中に書きます。

## コマンドを追加する

コマンドはプラグイン一覧に並ぶボタンです。押すと最初のパネルが開き、処理関数が呼ばれます。

コマンドを押すと、Desktop は先にチームボードとの接続を切ります。そのため、コマンドの処理関数ではチームのカードを読めず、下書きも出せません。どちらもパネル内のボタンで行ってください。

1. `manifest.json` の `contributes.commands` で宣言します。

   ```json
   { "id": "refresh", "title": "Refresh" }
   ```

2. `activate` で処理します。両方の ID を同じにしてください。処理関数のないコマンドは、押しても何も起きません。

   ```ts
   ctx.onCommand('refresh', () => {
     status.textContent = 'Refreshed at ' + new Date().toLocaleTimeString();
   });
   ```

3. `npm run build` を実行します。`pawplugin dev` が動いている場合は再起動してください。マニフェストは一度しか読まれません。

## 任意の権限を使う

権限を `optionalPermissions` に書きます。そして、許可された場合、されなかった場合、待っている間に失った場合の三つを処理します。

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

## Git の履歴を読む

プラグインは、ユーザーが Desktop で選んだフォルダー一つのコミットを読めます。ファイルの内容を読む、何かを変更する、リモートに接続することはできません。

1. `manifest.json` で Host API の最低バージョンと、必須の権限を二つ設定します。同じ権限は一度しか書けないので、`optionalPermissions` は削除してください。

   ```json
   {
     "hostApi": "^1.1.0",
     "permissions": ["workspace.active", "git.history.read"]
   }
   ```

2. 最初のページを読み、`next` が `null` になるまで続けます。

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

3. コミット一件の詳細を読みます。長いメッセージやファイル一覧もページに分かれます。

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

4. エラーを処理します。コードが `history_changed` なら、読んでいる間にリポジトリが変わっています。古い行を消し、最初のページから読み直してください。

   ```ts
   try {
     await loadHistory();
   } catch (error) {
     const code = error instanceof Error ? error.message : 'failed';
     status.textContent = code === 'history_changed' ? 'History changed. Reload.' : 'Git: ' + code;
   }
   ```

ユーザーには、先に Desktop で `選取 Git 資料夾`（Git フォルダーを選択）を押し、リポジトリのルートを選んでから、プラグインに同意してもらいます。後からフォルダーを選ぶとプラグインは無効になり、もう一度同意が必要です。[対応するリポジトリ](api-reference.ja.md#対応するリポジトリ)をご覧ください。完全な例は [GitGraph](../examples/gitgraph/README.ja.md) です。

## テキストカードをチームと共有する

ユーザーがチームボードのカードを一枚許可します。パネルがそれを下書きにし、ユーザーが Desktop で確定します。先に[共有の仕組み](concepts.ja.md#team-card-flow)を読んでください。

1. `manifest.json` に次の項目を設定します。`optionalPermissions` は削除します。処理するコマンドがなければ、`contributes.commands` を `[]` にします。カードの読み取りと下書きの提出は、コマンドではなくパネル内のボタンから始めます。コマンドが届いた時点で、チームボードとの接続はもう切れています。

   ```json
   {
     "hostApi": "^1.2.0",
     "permissions": ["selection.read", "card.propose"]
   }
   ```

2. プロジェクトに入っているサンプルでパネルを置き換えます。Windows のコマンドプロンプトでは、一行目の代わりに `copy testing\team-card-panel.tsx src\main.tsx` を実行します。

   ```sh
   cp testing/team-card-panel.tsx src/main.tsx
   npm run build
   npm test
   ```

3. この[サンプルパネル](../testing/team-card-panel.tsx)を変更します。中心となる部分は短いコードです。

   ```ts
   const card = await ctx.selection.read();
   const draft: CardPayload = card.kind === 'note'
     ? { title: 'Tasks', lines: card.text.split('\n').map((line) => line.trim()).filter(Boolean) }
     : card.payload;
   await ctx.card.propose(card.ticket, draft);
   status.textContent = 'Draft sent. Confirm it in the main window.';
   ```

4. 提案する前に文字を検査します。[card-payload.ts](../testing/card-payload.ts) の `isCardPayload()` は Desktop と同じ規則を使います。合わない場合はユーザーに直してもらい、黙って切り詰めないでください。
5. `propose` の後、画面に「共有しました」と書かないでください。プラグインは結果を知りません。メイン画面を見るようユーザーに伝えます。

Desktop でのユーザーの操作：

> Pawprint Desktop とチームが必要です。Desktop のソースコードと照合しましたが、この版ではアプリで実際に操作していません。

1. パネルを開き、チームボードの完全な URL を貼り付けて、`開啟團隊白板`（チームボードを開く）を押します。URL は `https://your-host/teams/<team-id>/board` のような形です。
2. 新しいウィンドウでサインインし、開いたままにします。
3. `讀取團隊卡片`（チームのカードを読む）を押し、カードを一枚選び、`允許讀取這張卡`（このカードの読み取りを許可）を押します。
4. パネルで下書きを作ります。
5. 全文を確かめ、`確認分享`（共有を確定）か `取消分享`（共有を取り消す）を押します。

完全な例は[タスクリスト](../examples/field-tasks/README.ja.md)です。

## React を使う

プロジェクトを作るとき、`dom` の代わりに `react` を指定します。テンプレートは `@pawprint/plugin-sdk/base` からインポートしていて、ここには Pawprint のデータを扱うメソッドがありません。`ctx.workspace()`、`ctx.git`、`ctx.selection`、`ctx.card` を使うには、`@pawprint/plugin-sdk` からインポートしてください。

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

## 既存のプロジェクトに SDK を加える

作成ツールを使えない場合の方法です。[SDK アーカイブ](../sdk/pawprint-plugin-sdk-1.2.0.tgz)を空のフォルダーにコピーし、そこで実行します。

```sh
npm init -y
npm pkg set type=module
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz typescript@5.9.3
npx --no-install pawplugin init demo.hello dom
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.hello.paw
```

- フォルダーに `manifest.json`、`src`、`dist` のどれかがあると、`pawplugin init` は止まります。その場合は[テンプレート](../templates/dom/README.ja.md)から手作業でファイルをコピーします。
- `pawplugin` は型を検査しません。[tsconfig.json](../templates/dom/tsconfig.json) をコピーし、`npx --no-install tsc --noEmit` を実行してください。
- `pawplugin` は権限の名前を検査しません。[check-author.ts](../tools/check-author.ts) をコピーし、`node check-author.ts manifest.json` を実行してください。プロジェクトに `type=module` が必要ですが、上のコマンドで設定済みです。
- `--no-install` は必ず付けてください。ないと、`npx` が同じ名前の無関係なパッケージをダウンロードするおそれがあります。

## 変更しながら確かめる

> フォルダーの読み込みには Pawprint Desktop が必要です。Desktop のソースコードと照合しましたが、この版ではアプリで実際に操作していません。

1. `npm run dev` を実行します。ソースファイルが変わるたびに `dist` を作り直します。型の検査、ウィンドウの表示、`.paw` の作成はしません。Ctrl+C で止めます。
2. Desktop の右側のプラグイン一覧で `開發者模式`（開発者モード）を押し、`manifest.json` のあるフォルダーを選びます。一覧が見えないときだけ `外掛`（プラグイン）を押します。
3. ビルドのたびに `重新載入`（再読み込み）を押し、新しい版に同意します。それまで Desktop は古いコピーを使い続けます。
4. `manifest.json` を変えたら、先に `npm run dev` を再起動します。

パネルではブラウザーの開発者ツールを使えません。デバッグするときは、メッセージを自分のパネルに表示してください。開発者モードでは、プラグイン一覧の `最近請求`（最近のリクエスト）にも最後の呼び出しと結果が表示されます。

一つのプラグイン ID の入手元は一つだけです。フォルダーと同じ ID の `.paw` を切り替えるときは、先にインストール済みのものを削除してください。
