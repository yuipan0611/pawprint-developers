# @pawprint/plugin-sdk 1.2.0

[繁體中文](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語**

[開発者ホーム](../README.ja.md) · [SDK ガイド](../docs/sdk-guide.ja.md) · [版と権限](../docs/permissions.ja.md)

[SDK アーカイブ](pawprint-plugin-sdk-1.2.0.tgz) を Node.js プロジェクトのルート、`package.json` と同じ場所にコピーします。Pawprint の非公開ソースを参照せずにローカルアーカイブを利用できます。

```sh
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz
npm ls @pawprint/plugin-sdk
```

インストール後 `npx --no-install pawplugin` が使えます。空プロジェクトからの具体的な初期化手順は [DOM](../docs/sdk-guide.ja.md#素の-dom) または [React](../docs/sdk-guide.ja.md#react) を参照してください。既に `src/` または `manifest.json` があるプロジェクトではテンプレートを参照して手動で統合します。

| SDK エントリーポイント | 用途 | 公開の型 |
|---|---|---|
| `@pawprint/plugin-sdk/base` | 共通ライフサイクル、権限照会、コマンド、イベント | [base.ts](types/base.ts) |
| `@pawprint/plugin-sdk` | Pawprint ワークスペース、一枚のカード承認、下書き提案、読み取り専用 Git | [index.ts](types/index.ts) · [git.ts](types/git.ts) |

`types/` は SDK アーカイブから取得したファイルで、オフライン参照用です。コードでは上のパッケージエントリーポイントから import して対応する実行コードを利用してください。`pawplugin` は SDK に含まれます。

アーカイブは Node.js 24.18.0 と npm 11.16.0 で作成されました。[SHA-256](../checksums.sha256) を確認できます。`pack`／`build` は型チェックを行わないため、パッケージ化前に `npx --no-install tsc --noEmit` を実行し、[開発者ツール](../docs/author-tooling.ja.md) で権限名と互換性を検証してください。カード API の完全な仕様は[カード契約](../docs/card-contract.ja.md)にあります。
