# 素の DOM テンプレート

[繁體中文](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語**

[開発者ホーム](../../README.ja.md) · [エントリー](src/main.tsx) · [manifest](manifest.json)

最小の依存関係でサイドバーを作成し、Hello（「打聲招呼」）コマンドを登録します。`@pawprint/plugin-sdk` を使用し、`workspace.active` を任意権限にしています。未承認では `Panel ready`、承認後はワークスペース名を表示します。

キットのルートから移動可能な新プロジェクトを作成します。

```sh
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

元のテンプレートを直接テストするには `templates/dom` で `npm ci --ignore-scripts` と `npm run build` を実行します。出力は `demo.hello.paw` です。[main.tsx](src/main.tsx) でテキストと動作、[panel.html](src/panel.html) で HTML とスタイルを編集します。開発時は `npm run dev`、Desktop の開発者モードでプロジェクトディレクトリを選択します。

生成プロジェクトには権限チェッカーと合成テストが同梱されます。直接テンプレートをビルドする場合はキットルートで `npm run verify` を実行できます。チームへの共有では[カード例](../../docs/sdk-guide.ja.md#チームテキストカード)と[開発者ツール、パネル制限](../../docs/author-tooling.ja.md)を参照してください。
