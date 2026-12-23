# @pawprint/plugin-sdk 1.2.0

[繁體中文](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語**

[開発者ホーム](../README.ja.md) · [API リファレンス](../docs/api-reference.ja.md) · [コマンドライン](../docs/manifest.ja.md#コマンドライン) · [権限とバージョン](../docs/permissions.ja.md)

[pawprint-plugin-sdk-1.2.0.tgz](pawprint-plugin-sdk-1.2.0.tgz) を Node.js プロジェクトにコピーし、`package.json` のあるフォルダーで実行します。

```sh
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz
npm ls @pawprint/plugin-sdk
```

その後は `npx --no-install pawplugin` を使えます。ゼロから始める場合は、代わりに[作成ツール](../docs/quickstart.ja.md#5-自分の-id-でプラグインを作る)を使ってください。型の設定、チェックツール、テストも用意されます。

| インポート元 | 内容 | 型 |
|---|---|---|
| `@pawprint/plugin-sdk` | すべてのメソッド。ワークスペース、Git、チームカードと、次の行の内容 | [index.ts](types/index.ts) · [git.ts](types/git.ts) |
| `@pawprint/plugin-sdk/base` | パネルの開始と停止、`ctx.has`、コマンド、イベントのみ | [base.ts](types/base.ts) |

`types` のファイルは SDK アーカイブからそのまま取り出したもので、読むために置いています。コードでは上の二つのパッケージ名からインポートしてください。

アーカイブの中の README は古く、`onWorkspaceChanged` を使える通知として説明しています。このイベントを送る Desktop のバージョンはありません。内容が違うときは、このリポジトリのドキュメントに従ってください。

アーカイブは Node.js 24.18.0 と npm 11.16.0 で作成しました。[checksums.sha256](../checksums.sha256) で[確認できます](../docs/testing.ja.md#ダウンロードしたファイルを確認する)。
