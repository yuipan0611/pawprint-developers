# Pawprint プラグイン SDK 1.2

[繁體中文](sdk-guide.md) · [English](sdk-guide.en.md) · [简体中文](sdk-guide.zh-CN.md) · **日本語**

[開発者ホーム](../README.ja.md) · [権限と互換性](permissions.ja.md) · [インストールとテスト](testing.ja.md) · [開発者ツール](author-tooling.ja.md) · [カード契約](card-contract.ja.md)

Node.js 22.18 以降と [SDK 1.2.0 アーカイブ](../sdk/pawprint-plugin-sdk-1.2.0.tgz) が必要です。Desktop の操作は Pawprint Desktop 0.3.0 を基準としています。SDK はローカルファイルで配布されます。以下の各例は別々の空ディレクトリに SDK をコピーして実行します。

## 素の DOM

型設定と検証ツールまで同梱する[開発キットの作成ツール](../README.ja.md#最初のプラグインを作成する)を推奨します。SDK アーカイブのみを使う場合は空ディレクトリで実行し、[DOM tsconfig.json](../templates/dom/tsconfig.json) をプロジェクトルートに保存します。

```sh
npm init -y
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz typescript@5.9.3
npx --no-install pawplugin init demo.hello dom
npx --no-install tsc --noEmit
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.hello.paw
```

[開発者ツール](author-tooling.ja.md) に従い追加の manifest 権限チェックを実行します。Desktop の「外掛 → 開發者模式」（プラグイン → 開発者モード）で `manifest.json` を含むディレクトリを選択します。任意権限を拒否すると `Panel ready`、許可するとワークスペース名が表示されます。「打聲招呼」（Hello）でコマンドをテストします。

## React

別の空ディレクトリで SDK アーカイブと [React tsconfig.json](../templates/react/tsconfig.json) を利用します。

```sh
npm init -y
npm install --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz react@19.3.1 react-dom@19.3.1
npm install --ignore-scripts --save-dev typescript@5.9.3 @types/react@19.3.3 @types/react-dom@19.3.0
npx --no-install pawplugin init demo.react react
npx --no-install tsc --noEmit
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.react.paw
```

React テンプレートは `@pawprint/plugin-sdk/base` のみを import します。最小テストアダプターと Pawprint アダプターで検証済みです。その他の製品との実際の統合は未検証です。

## 編集と配布

- `src/main.tsx` と `src/panel.html` を編集し、`npx --no-install pawplugin dev` で変更を監視します。manifest 変更後は監視を再起動してください。ビルド完了後、Desktop の「重新載入」（再ロード）でパッケージと権限を再確認します。取消時は旧スナップショットを維持します。開発者モードで直近のワークスペース要求結果とエラーコードを確認できます。
- `npx --no-install pawplugin pack` は再ビルドして `<id>.paw` を出力します。`npx --no-install pawplugin check` はディレクトリを検証し、ファイル名を指定するとパッケージを検証します。「安裝套件」（パッケージをインストール）で配布ファイルを選択できます。同一 ID の取得元を切り替える前に旧項目を削除してください。SHA-256 は内容の整合性を確認するために使います。
- `.paw` は `manifest`、`files`、`digest` を含む UTF-8 JSON で、最大 4 MiB、単一 `dist/*.js` と 1–12 個のサイドバー HTML を含みます。アセット名は英数字、下線、ハイフンを用います。すべての JS 依存を bundle に含め、CSS を HTML または bundle に含めます。外部ネットワーク、インストールスクリプト、任意ファイル、端末へのアクセスは制限されています。資格情報を bundle に含めないでください。

## API

`definePlugin({ activate, deactivate })` はパネルを開いたとき `activate(ctx)` を呼びます。コマンドは最初のパネルを開き、プラグインごとに同時に一つのパネルを維持します。「外掛清單」（プラグイン一覧）に戻ると実行状態を維持し、「關閉面板」（パネルを閉じる）でチャネルを終了します。無効化、ワークスペース変更、削除でアクセスは失効します。`deactivate` の処理時間は最大 300 ms で、予期しない終了にも対応します。

| API | 動作 |
|---|---|
| `ctx.has(key)` | 有効化時に付与された権限を返します。後から権限が取り消された場合、要求は失敗し得ます。 |
| `ctx.onCommand(id, fn)` | 宣言済みコマンドを処理します。戻り値の `dispose()` で解除できます。 |
| `ctx.onEvent(key, fn)` | 製品アダプターが許可するイベントを購読し、個別解除できます。 |
| `@pawprint/plugin-sdk` の `ctx.workspace()` | `workspace.active` が必要です。`{name}` を返し、Git も承認された場合は `git` オブジェクトを追加します。拒否や取消時の Promise reject を処理します。 |
| `ctx.onWorkspaceChanged(fn)` | ワークスペース名変更時の再取得のヒントです。プレビューの二つのローカルワークスペース名は固定されており、切替で旧パネルを閉じて再承認します。 |

プラグイン ID は `publisher.name` とし、各区切りは小文字で始め、小文字英数字とハイフンを使用します。`hostApi` は安定版の正確な版、または `^1.2.0` のようなキャレット範囲を受け付けます。必須権限は `permissions`、権限なしでも機能できるものは `optionalPermissions` に記述します。未署名の配布物は信頼できるテスターとの試用に限定してください。

## ローカル Git の読み取り専用機能

manifest に `"hostApi": "^1.1.0"` と `workspace.active`、`git.history.read` を宣言します。利用者は Desktop で Git ルートを選択し承認します。ディレクトリ変更、ワークスペース切替、再起動後は再承認します。ホストはフォルダ表示名と現在の承認に限定したトークンを返します。プラグインにパスやコマンドを指定する API はありません。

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

- `history(workspace, ref, cursor, limit)` はホストが返した完全な ref を受け付けます。ref が null の場合はローカルブランチ、リモート追跡 ref、タグ、HEAD をまとめて読み取ります。limit は 1–50。引数は維持し `next` を次の cursor として使用します。時刻は Unix 秒。版、対象、権限が変わったら旧ページを破棄します。
- `commit(workspace, version, sha, cursor)` は現在読み込んだ完全な SHA のみを受け付けます。`next` が null になるまでメッセージとファイル名を順に結合します。マージは第一親、ルートコミットは空ツリーとの比較です。A、D、M、T は追加、削除、変更、種類変更。リネームは削除と追加として表現され、ファイルの内容は返しません。
- `Error.message` には [GitError](../sdk/types/git.ts) またはホストエラーコードが入ります。`history_changed`、`workspace_changed`、`cancelled` の場合は古い表示を消して再取得または再承認を求めます。空リポジトリ、未選択、非対応ディレクトリは `empty`、`no_workspace`、`not_git` です。
- 信頼できる完全な通常ローカル作業ディレクトリを使います。macOS プレビューは `/usr/bin/git` を使い、Git 2.54 で検証済みです。リンクされた worktree、bare、浅い clone、メタデータのシンボリックリンク、外部設定の include、外部オブジェクトストアは対象外。上限は ref 1,024 件、ref データ 128 KiB、メタデータエントリ 250,000 件、Git 一回出力 4 MiB、応答ごと 256 KiB、パネルごとの最新 cursor 256 件。読み取り専用です。

## チームテキストカード

[カード契約](card-contract.ja.md) で ticket、`pending`、エラー、元カードの版、テキスト形式、取消後の復旧を確認してください。キットルートで DOM プロジェクトを作成します。

```sh
node tools/create.ts dom my.tasks
cd my.tasks
npm ci --ignore-scripts
```

`manifest.json` の以下二項目を変更し、既存 entry と panels を維持します。`contributes.commands` を `[]`、`optionalPermissions` を削除します。

```json
{
  "hostApi": "^1.2.0",
  "permissions": ["selection.read", "card.propose"]
}
```

同梱の[最小テキストカードパネル](../testing/team-card-panel.tsx) を新規プロジェクトの `src/main.tsx` にコピーします（`cp testing/team-card-panel.tsx src/main.tsx`）。SDK と公開検証ヘルパーで、承認済み付箋／互換プラグインカードを読み取り、テキスト編集、行の検証、提案前の再読込、下書き保持を行います。結果不明時はメイン画面を確認するよう促します。

```sh
npm run build
npm test
```

「外掛 → 安裝套件」で `my.tasks.paw` をインストールします。Desktop から信頼できるチームメインボード URL（`https://your-host/teams/team-id/board`、ローカルテストでは HTTP ループバック可）に接続し、独立ウィンドウでログインして開いたままにします。カードを読み取って一枚選択し「允許讀取這張卡」を押します。パネルで Load authorized card、内容確認後 Send draft for preview を押し、メイン画面で確定または取消します。確定後 Web ボードで確認します。互換原カードは更新され、付箋からの提案は新規カードになります。

[開発者ツールとテスト](author-tooling.ja.md) で固定版の入手、Desktop プレビュー申請、パネル制限、モック、二台端末の受入を確認できます。
