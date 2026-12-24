# テストと配布

[繁體中文](testing.md) · [English](testing.en.md) · [简体中文](testing.zh-CN.md) · **日本語**

[開発者ホーム](../README.ja.md) · [クイックスタート](quickstart.ja.md) · [操作ガイド](guides.ja.md) · [トラブルシューティング](troubleshooting.ja.md)

プラグインの大部分は Desktop なしでテストできます。権限、共有、見た目は、実際のアプリで確かめる必要があります。

| 段階 | 必要なもの | わかること |
|---|---|---|
| 自動テスト | Node.js | 本物の SDK と模擬 Desktop で、ロジックが動くこと |
| Mac 一台 | Desktop | インストール、同意、サンドボックス、レイアウトが動くこと |
| 二人 | Desktop、チーム、二台目の端末 | 共有が動き、プラグインのないメンバーに正しい文字が見えること |

## 自動テスト

```sh
npm run build
npm test
```

`npm test` は、`testing` にある名前が `.test.ts` で終わるファイルをすべて実行します。追加したファイルも自動で実行されます。本物の SDK を読み込み、Desktop の代わりに模擬 Desktop の [mock-host.ts](../testing/mock-host.ts) を使います。架空のデータをメモリに置くだけで、どこにも接続しません。

| 操作 | 模擬する内容 |
|---|---|
| `createMockHost(permissions)` | これらの権限が許可された状態で始めます。既定は `selection.read` と `card.propose` です。 |
| `host.allowNote(text, version)` | ユーザーが付箋を許可する |
| `host.allowCard(payload, version)` | ユーザーが、あなたのプラグインで作ったカードを許可する |
| `host.changeSource()` | 誰かが元のカードを変える |
| `host.failNext(operation, code)` | 次の `selection.read` か `card.propose` が、このコードで失敗する |
| `host.preview` | 待っている下書き。なければ `undefined` |
| `host.confirm()` | ユーザーが確定する。`created`、`updated`、`conflict`、`no-draft` のどれかを返します。 |
| `host.cancel()` | ユーザーが取り消す |
| `host.publications` | これまでに確定したすべて |
| `host.command(id)` | ユーザーがコマンドを押す。Desktop と同じく、先に許可済みのカードと下書きが消える。 |
| `host.stop()` | Desktop がパネルを止める |

SDK とのつなぎ方は [author-support.test.ts](../testing/author-support.test.ts) にあります。`window.extension` を使えるのは、このファイルのようなテストだけです。プラグインのコードでは `ctx` を使ってください。

模擬 Desktop は Git の履歴に対応せず、呼び出しは必ず `denied` になります。サンドボックス、大きさと時間の上限、レイアウトも対象外です。Git を読むプラグインは次の方法でテストします。

### 自分のコードをテストする

ロジックを `src` の別ファイルに分け、`ctx` を受け取る関数にします。テストでは架空の `ctx` を渡します。Git を読むプラグインにも使えます。

`src/authors.ts`：

```ts
import type { Context } from '@pawprint/plugin-sdk';

export async function countAuthors(ctx: Context) {
  const { git } = await ctx.workspace();
  if (!git) return 0;
  const page = await ctx.git.history(git.workspace);
  return new Set(page.rows.map((row) => row.author)).size;
}
```

`testing/authors.test.ts`：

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

- 自分のファイルどうしのインポートでは `.ts` まで書きます。書かないと Node.js がファイルを見つけられません。
- パネル全体をテストするには、架空のページでビルド済みの `dist/main.js` を読み込みます。スタータープロジェクトの [starter-panel.test.ts](../starters/team.hello/testing/starter-panel.test.ts) が完全な例です。

### 古いスターターと以前のプロジェクトで直す点

この節は、次の古いファイルだけが対象です。1.2.2 のスターターと作成ツールは修正済みで、直す必要はありません。

- スターターの ZIP `pawprint-team-starter-sdk-1.2.0.zip`。2026-12-20 から 2026-12-24 まで提供していました。
- 1.2.1 以前の開発キットで作ったプロジェクト。

`package.json` の `test` にファイル名が一つずつ書かれていれば、古いものです。まだ変更していなければ、[新しいスターターをダウンロード](../starters/pawprint-team-starter-1.2.2.zip)するのが簡単です。変更済みの場合は、次の点を直してください。

- `npm test` は `package.json` に書かれたファイルしか実行しません。追加したテストは実行されず、結果は合格のままです。`test` を次のように変え、ほかの項目は残します。

  ```json
  { "scripts": { "test": "node --test \"testing/**/*.test.ts\"" } }
  ```

- インポートのパスに `.ts` を書くと `TS5097` が出ます。`tsconfig.json` の `compilerOptions` に `"allowImportingTsExtensions": true` を加えます。
- DOM テンプレートの `src/main.tsx` は `ctx.workspace()` のエラーを捕捉しません。ユーザーが `workspace.active` を許可していると、一度のタイムアウトでパネルが止まります。[操作ガイド](guides.ja.md#任意の権限を使う)のように `try`/`catch` で囲んでください。
- 模擬 Desktop は、コマンドの後も許可済みのカードを残します。本物の Desktop では残りません。コマンドでカードを読めることや下書きを出せることの証明には使わないでください。

## Desktop を入手する

一般向けのダウンロードはまだありません。プレビュー版は Apple シリコンの Mac だけで動きます。Windows 版はありません。プラグインの作成、ビルド、テストは、どのシステムでもできます。

1. [プレビューの申請](https://github.com/yuipan0611/pawprint-developers/issues/new?template=desktop-preview.md)を作成します。issue は公開されるので、個人情報、チームの URL、実際のボードの内容は書かないでください。
2. メンテナーが、提供できる版があるかを返信し、必要ならテスト用のチームを用意します。返信の時期は約束できません。
3. それまでは、`.paw` とテスト結果を渡し、Desktop での確認は未実施と書いてください。

## ダウンロードしたファイルを確認する

チェックサムは、公開後にファイルが変わっていないことを示します。このリポジトリのルートで実行します。

```sh
shasum -a 256 -c checksums.sha256
```

すべての行が `OK` で終わるはずです。Windows では PowerShell で `Get-FileHash -Algorithm SHA256 <file>` を実行し、[checksums.sha256](../checksums.sha256) と比べてください。スターターの ZIP には[専用のチェックサム](../starters/pawprint-team-starter-1.2.2.zip.sha256)があります。

## プラグインを配布する

1. `manifest.json` の `version` を上げます。
2. `npm run build` と `npm test` を実行します。
3. `.paw` ファイル、その SHA-256 チェックサム、テストした内容の短い一覧を渡します。テストしていないことも書いてください。チェックサムは次のコマンドで計算します。ビルド時に表示される `digest` とは別の値です。Windows では PowerShell で `Get-FileHash -Algorithm SHA256 my.hello.paw` を実行します。

   ```sh
   shasum -a 256 my.hello.paw
   ```

4. ソースも渡す場合は、`package-lock.json` と SDK の `.tgz` ファイルを含めます。

プラグインストアも自動更新もありません。受け取る人は、版ごとに手でインストールし、もう一度同意します。

更新するときは、受け取る人が古いファイルを新しいファイルで上書きし、もう一度インストールします。フォルダーと名前は変えません。別のパスにあるファイルは別の入手元とみなされ、Desktop は `Invalid source mismatch` で拒否します。その場合は、先に古いプラグインを削除します。

## Desktop での確認

> Pawprint Desktop が必要です。Desktop のソースコードと照合しましたが、この版ではアプリで実際に操作していません。

架空のデータを使ってください。

| 操作 | 期待する結果 |
|---|---|
| `.paw` をインストールし、同意の画面を見る | ID、バージョン、権限が正しい |
| 任意の権限なしで有効にする | パネルが開き、足りないものを説明する |
| すべてのコマンドを押す | 最初のパネルが反応する |
| 無効化、再度有効化、削除 | 古いデータもエラーも出ない |
| ウィンドウを最小にする | スクロールですべてに届く |
| Git の場合：フォルダーを選ぶ、ブランチを変える、コミットを加える | 古い行が消え、新しい行が読み込まれる |

## 二人での確認

> Pawprint Desktop とチームが必要です。Desktop のソースコードと照合しましたが、この版ではアプリで実際に操作していません。

A は Desktop であなたのプラグインを使います。B は別の端末のブラウザーを使い、何もインストールしません。二人とも同じテスト用チームのメンバーです。

| 操作 | 期待する結果 |
|---|---|
| A が二枚の付箋のうち一枚を許可する | パネルにはその付箋だけが表示される |
| A が下書きを提案し、取り消す | B に新しいカードは見えない |
| A が下書きを提案する。B が元の付箋を動かす。A が確定する。 | Desktop が拒否し、読み直すよう A に求める |
| A が提案し、確定する | B に新しいカードが一枚、全文で見える |
| B がカードを動かし、ボードを開き直す | 位置は保たれ、文字は変わらない |
| A がそのプラグインカードを許可し、編集して確定する | B には同じ場所の同じカードに新しい文字が見える |

## このリポジトリを検査する

このリポジトリ自体を変更したときは、ルートで実行します。npm への接続が必要です。

```sh
npm run verify
```

チェックサムを比べ、テンプレート二つとサンプル二つを作り直し、新しいプロジェクトを二つ作ってテストします。スターターの ZIP が元のファイルと一致することも確かめ、展開してビルドし、テストします。続けて、リンク、四つの言語、API リファレンス、マニフェストの規則、コード例を検査します。`npm run check:docs` は、インストールの要らないドキュメント検査だけを実行します。

スターターの ZIP は `npm run starter` で作ります。手で編集しないでください。中身は `templates/dom`、`testing`、`tools/check-author.ts`、SDK、`starters/team.hello` です。どれかを変えたら作り直します。公開済みのファイル名の中身は変えられないので、先に `package.json` と `starters/team.hello` の README のバージョンを上げ、古い ZIP を削除してください。

## テスト済みの範囲

- 自動：`npm run verify` の対象をすべてテストしています。Windows では、スタータープロジェクトと、作成ツールで作ったプロジェクトもテストしています。
- 手作業、Apple シリコンの Mac 一台の Desktop 0.3.0：サンプルプラグイン二つと、架空のアカウント二つの間の共有。
- 未実施：実際の端末二台での利用、本番サービスへのサインイン、Desktop 0.8.0-beta.2 でのパッケージの動作。
