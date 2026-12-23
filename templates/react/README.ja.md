# React テンプレート

[繁體中文](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語**

[開発者ホーム](../../README.ja.md) · [クイックスタート](../../docs/quickstart.ja.md) · [マニフェスト](manifest.json) · [コード](src/main.tsx)

React 19 で作ったパネルです。`打聲招呼`（あいさつする）コマンドが一つ付いています。権限は求めず、`@pawprint/plugin-sdk/base` からインポートします。ワークスペース、Git、カードを使うには `@pawprint/plugin-sdk` からインポートしてください。

## 使い方

このリポジトリのルートで作成ツールを実行し、自分用のコピーを作ります。

```sh
node tools/create.ts react my.panel
cd my.panel
npm ci --ignore-scripts
npm run build
npm test
```

新しいフォルダーは単独で動き、チェックツールとテストも含みます。

## テンプレート自体をビルドする

このフォルダーで `npm ci --ignore-scripts`、続けて `npm run build` を実行すると `demo.react.paw` ができます。テンプレートは `../../sdk` から SDK を読むため、リポジトリのフォルダー構成を保ってください。テンプレート自体にテストはありません。`npm test` は、作成ツールで作ったプロジェクトでだけ使えます。

続きは[操作ガイド](../../docs/guides.ja.md)をご覧ください。
