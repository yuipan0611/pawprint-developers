# Pawprint プラグイン開発キット

[繁體中文](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語**

Pawprint はチーム向けのホワイトボードです。メンバーがブラウザーで開く Web ボードと、個人の作業に使う Mac アプリ **Pawprint Desktop** の二つからなります。このキットを使うと、Pawprint Desktop のプラグインを TypeScript で書けます。プラグインは Desktop のサイドバーに独自のパネルを追加します。

> **状態：開発者プレビュー。** SDK 1.2.0 は今すぐ使えますが、Pawprint Desktop は[まだ一般公開されていません](docs/testing.ja.md#desktop-を入手する)。Desktop がなくても、プラグインの作成、ビルド、テストはできます。API は今後変わる可能性があります。

## プラグインにできること

| できること | できないこと |
|---|---|
| 素の DOM または React で作った独自のパネルを表示する | Web ボードやスマートフォンで動く |
| プラグイン一覧にボタンを追加する | ネットワークを使う、AI サービスを呼び出す |
| ユーザーが選んだローカルの Git フォルダー一つのコミットを読む | ファイルを読む、Git リポジトリを変更する |
| ユーザーが許可したチームカードを一枚読む | ボード全体、他のカード、オンラインの人を知る |
| テキストカードを提案する。確定はユーザーが行う | 自分でボードに書き込む、カードに画像やボタンを入れる |
| パネルの動作中、データをメモリに置く | データを保存する、バックグラウンドで動く、通知を送る |
| | カメラやマイクを使う |

右の列にあるものが必要なら、この SDK では実現できません。理由と詳細は[基本概念](docs/concepts.ja.md)をご覧ください。

## 対象となる人

- **開発者**：TypeScript とコマンドラインの基本がわかれば十分です。Pawprint の知識は要りません。
- **AI コーディングエージェント**：[AGENTS.md](AGENTS.md) から始めてください。全ページの索引は [llms.txt](llms.txt) です。

## はじめる

[Node.js](https://nodejs.org/en/download) 22.18 以降が必要です。[スタータープロジェクトをダウンロード](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip)して展開し、`team.hello` フォルダーで実行します。Windows では `npm` の代わりに `npm.cmd` と入力してください。

```sh
npm ci --ignore-scripts
npm run build
npm test
```

プラグイン `team.hello.paw` ができ、4 件のテストが通ります。各手順の説明と、自分の ID でプラグインを作る方法は[クイックスタート](docs/quickstart.ja.md)にあります。

> スタータープロジェクトの ZIP は古いものです。追加したテストは実行されず、読み取りが一度タイムアウトしただけでパネルが止まることがあります。変更を始める前に、[これらの点](docs/testing.ja.md#スターターと以前のプロジェクトとの違い)を直してください。

## ドキュメント

| 目的 | ページ |
|---|---|
| 最初のプラグインを作る | [クイックスタート](docs/quickstart.ja.md) |
| 何がどこで動き、誰が何を許可するかを知る | [基本概念](docs/concepts.ja.md) |
| コマンドの追加、Git の読み取り、カードの共有、React の利用 | [操作ガイド](docs/guides.ja.md) |
| メソッドや型を調べる | [API リファレンス](docs/api-reference.ja.md) |
| マニフェストの項目や `pawplugin` コマンドを調べる | [マニフェスト、パッケージ、コマンドライン](docs/manifest.ja.md) |
| 権限を選び、バージョンを確かめる | [権限とバージョン](docs/permissions.ja.md) |
| チームカードの正確な規則を知る | [カードの仕様](docs/card-contract.ja.md) |
| エラーコードや上限を調べる | [エラーと上限](docs/errors-and-limits.ja.md) |
| テスト、Desktop の入手、プラグインの配布 | [テストと配布](docs/testing.ja.md) |
| 問題を解決する | [トラブルシューティング](docs/troubleshooting.ja.md) |
| 用語や Desktop のボタンを調べる | [用語集](docs/glossary.ja.md) |
| 変更点を見る | [変更履歴](CHANGELOG.ja.md) |

## リポジトリの内容

| パス | 内容 |
|---|---|
| [starters](starters/pawprint-team-starter-sdk-1.2.0.zip) | すぐ使えるプロジェクトの ZIP ファイル |
| [sdk](sdk/README.ja.md) | SDK の npm アーカイブと、読むための型定義 |
| `templates` | [素の DOM](templates/dom/README.ja.md) と [React](templates/react/README.ja.md) のテンプレート |
| `examples` | Git を読む [GitGraph](examples/gitgraph/README.ja.md) と、カードを共有する[タスクリスト](examples/field-tasks/README.ja.md) |
| `packages` | 上の二つのサンプルの `.paw` ファイル |
| `testing` | 模擬 Desktop、サンプルテスト、カード用のサンプルパネル |
| `tools` | プロジェクト作成ツールとチェックツール |

## バージョン

開発キット 1.2.1 · SDK 1.2.0 · Host API 1.2.0 · Desktop 0.3.0 でテスト済み。[互換性の表](docs/permissions.ja.md#互換性)をご覧ください。

[リリース 1.2.1](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1) は固定されたコピーで、ドキュメントは古い版です。SDK は同じものです。

## サポートとライセンス

質問や不具合の報告は [issue](https://github.com/yuipan0611/pawprint-developers/issues) へお願いします。公開されるため、個人情報、キー、チームの URL は書かないでください。

GitGraph のサンプルは [MIT ライセンス](examples/gitgraph/LICENSE)です。リポジトリの他の部分のライセンスはまだ決まっていません。再配布する前に issue でお尋ねください。
