# React テンプレート

[繁體中文](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語**

[開発者ホーム](../../README.ja.md) · [エントリー](src/main.tsx) · [manifest](manifest.json)

React 19 と TypeScript でサイドバーを作成し、`@pawprint/plugin-sdk/base` のみを import します。データ権限は要求しません。パネルは `Panel ready` を表示し、Hello（「打聲招呼」）コマンドで表示を変更します。パネルを閉じると React コンポーネントをアンマウントします。

キットルートから移動可能な新プロジェクトを作成します。

```sh
node tools/create.ts react my.panel
cd my.panel
npm ci --ignore-scripts
npm run build
npm test
```

元テンプレートを直接テストするには `templates/react` で `npm ci --ignore-scripts` と `npm run build` を実行します。出力は `demo.react.paw` です。[main.tsx](src/main.tsx) の `draw` で表示を変更します。開発時は `npm run dev`、Desktop の開発者モードでプロジェクトディレクトリを読み込みます。

ワークスペースやカード API を利用する場合は `@pawprint/plugin-sdk` の `definePlugin` を import し、[版と権限](../../docs/permissions.ja.md) を確認します。生成プロジェクトに権限チェッカーと合成テストを同梱します。直接テンプレートをビルドする場合はキットルートで `npm run verify` を実行できます。[開発者ツールとパネル制限](../../docs/author-tooling.ja.md)を参照してください。
