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

`npm test` は `testing` のファイルを実行します。本物の SDK を読み込み、Desktop の代わりに模擬 Desktop の [mock-host.ts](../testing/mock-host.ts) を使います。架空のデータをメモリに置くだけで、どこにも接続しません。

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
| `host.command(id)` | ユーザーがコマンドを押す |
| `host.stop()` | Desktop がパネルを止める |

SDK とのつなぎ方は [author-support.test.ts](../testing/author-support.test.ts) にあります。`window.extension` を使えるのは、このファイルのようなテストだけです。プラグインのコードでは `ctx` を使ってください。

模擬 Desktop は Git の履歴に対応せず、呼び出しは必ず `denied` になります。サンドボックス、大きさと時間の上限、レイアウトも対象外です。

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

すべての行が `OK` で終わるはずです。Windows では PowerShell で `Get-FileHash -Algorithm SHA256 <file>` を実行し、[checksums.sha256](../checksums.sha256) と比べてください。スターターの ZIP には[専用のチェックサム](../starters/pawprint-team-starter-sdk-1.2.0.zip.sha256)があります。

## プラグインを配布する

1. `manifest.json` の `version` を上げます。
2. `npm run build` と `npm test` を実行します。
3. `.paw` ファイル、その SHA-256 チェックサム、テストした内容の短い一覧を渡します。テストしていないことも書いてください。
4. ソースも渡す場合は、`package-lock.json` と SDK の `.tgz` ファイルを含めます。

プラグインストアも自動更新もありません。受け取る人は、版ごとに手でインストールし、もう一度同意します。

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

チェックサムを比べ、テンプレート二つとサンプル二つを作り直し、新しいプロジェクトを二つ作ってテストします。続けて、リンク、四つの言語、API リファレンス、マニフェストの規則、コード例を検査します。`npm run check:docs` は、インストールの要らないドキュメント検査だけを実行します。

## テスト済みの範囲

- 自動：`npm run verify` が対象とするすべてと、Windows でのスタータープロジェクト。
- 手作業、Apple シリコンの Mac 一台の Desktop 0.3.0：サンプルプラグイン二つと、架空のアカウント二つの間の共有。
- 未実施：実際の端末二台での利用、本番サービスへのサインイン、Desktop 0.8.0-beta.2 でのパッケージの動作。
