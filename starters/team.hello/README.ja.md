# Pawprint プラグインのスタータープロジェクト

[繁體中文](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語**

スターターのバージョン：**1.2.2**。SDK 1.2.0 を含み、Host API 1.2.0 が必要です。

このフォルダーは、そのまま使える TypeScript のプラグインプロジェクトです。Pawprint Desktop やチームのアカウントがなくても始められます。最初のインストールでは npm への接続が必要です。

## 初めて使うとき

1. [Node.js](https://nodejs.org/en/download) 22.18 以降をインストールします。24 を推奨します。
2. ZIP を展開し、`team.hello` フォルダーでターミナルを開きます。中に `package.json` があることを確かめてください。
3. 一行ずつ実行します。エラーが出たら、先に進まずに直してください。

Windows：

```bat
npm.cmd ci --ignore-scripts
npm.cmd run build
npm.cmd test
```

macOS または Linux：

```sh
npm ci --ignore-scripts
npm run build
npm test
```

`team.hello.paw` ができ、5 件のテストがすべて通ります。別のコンピューターに移すときは、`.tgz` と `package-lock.json` を残してもう一度インストールします。`node_modules` はコピーしないでください。

## 自分のプラグインにする

| ファイル | 用途 |
|---|---|
| `src/main.tsx` | コード |
| `src/panel.html` | パネルの HTML とスタイル |
| `manifest.json` | ID、バージョン、コマンド、パネル、権限 |
| `testing/starter-panel.test.ts` | ビルドしたパネルを検査する。読み取りのタイムアウトも含む。パネルの動作を変えたら、ここも直す。 |
| `testing/author-support.test.ts` | 権限の名前、カードの文字の規則、共有の流れを検査する。自分で作った機能はテストしない。 |
| `testing/team-card-panel.tsx` | カードを共有するサンプル。最初は使われていない |

- テストを追加するには、名前が `.test.ts` で終わるファイルを `testing` に置きます。`npm test` が自動で実行します。
- 必ずビルドしてからテストします。パネルのテストはビルドしたファイルを読むためです。
- ID を変えるには、`manifest.json` の `id` と、`package.json` の `build` コマンドにある `.paw` のファイル名を直します。ID はプラグインごとに変えてください。

## このテストに含まれないもの

テストは模擬 Desktop を使います。サンドボックス、レイアウト、Git の履歴、実際の共有は対象外です。これらは Pawprint Desktop で確かめます。方法は[テストと配布](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/testing.ja.md)にあります。渡すときは、テストしていないことも書いてください。

パスワード、鍵、個人情報、実際のボードの内容を、プロジェクトや `.paw` に入れないでください。

詳しい説明：[クイックスタート](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/quickstart.ja.md) · [操作ガイド](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/guides.ja.md) · [トラブルシューティング](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/troubleshooting.ja.md)
