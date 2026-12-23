# マニフェスト、パッケージ、コマンドライン

[繁體中文](manifest.md) · [English](manifest.en.md) · [简体中文](manifest.zh-CN.md) · **日本語**

[開発者ホーム](../README.ja.md) · [API リファレンス](api-reference.ja.md) · [権限とバージョン](permissions.ja.md) · [エラーと上限](errors-and-limits.ja.md)

マニフェスト（manifest）は、プロジェクトのルートにある `manifest.json` です。プラグインの名前、追加するもの、使いたいものを Desktop に伝えます。このページの規則は、本物の `pawplugin check` を使って自動で確かめています。

## 例

```json
{
  "manifestVersion": 1,
  "id": "my.hello",
  "version": "0.1.0",
  "hostApi": "^1.2.0",
  "entry": "dist/main.js",
  "contributes": {
    "commands": [{ "id": "hello", "title": "Say hello" }],
    "panels": [
      { "id": "home", "title": "Hello", "location": "sidebar", "page": "dist/panel.html" }
    ]
  },
  "permissions": [],
  "optionalPermissions": ["workspace.active"]
}
```

## 項目

どの階層でも、知らない項目は拒否されます。ファイルは UTF-8 で、最大 32 KiB です。

| 項目 | 型 | 必須 | 規則 | 例 |
|---|---|---|---|---|
| `manifestVersion` | 数値 | はい | 常に 1 | `1` |
| `id` | 文字列 | はい | 二つ以上の部分をドットでつなぎます。各部分は英小文字で始まり、英小文字、数字、ハイフンが続きます。全体で最大 80 文字。 | `"my.hello"` |
| `version` | 文字列 | はい | 三つの数。先頭のゼロや `-beta` のような接尾辞は使えません。それぞれ最大 999999。 | `"0.1.0"` |
| `hostApi` | 文字列 | はい | 正確なバージョン、または `^` とバージョン。[選び方](permissions.ja.md#hostapi-を選ぶ)を参照。 | `"^1.2.0"` |
| `entry` | 文字列 | はい | JavaScript の出力先。[アセットのパス](#アセットのパス)を参照。 | `"dist/main.js"` |
| `contributes` | オブジェクト | はい | `commands` と `panels` だけを含みます | 上を参照 |
| `contributes.commands` | 配列 | はい | 0 から 12 件。なければ `[]` と書きます。 | `[]` |
| `contributes.commands[].id` | 文字列 | はい | 使える文字は `id` と同じですが、部分は一つでもかまいません。コマンドとパネルの間でも重複できません。 | `"hello"` |
| `contributes.commands[].title` | 文字列 | はい | ボタンの文字。1 から 72 文字。空白だけや制御文字は使えません。 | `"Say hello"` |
| `contributes.panels` | 配列 | はい | 1 から 12 件 | 上を参照 |
| `contributes.panels[].id` | 文字列 | はい | コマンドの ID と同じ規則 | `"home"` |
| `contributes.panels[].title` | 文字列 | はい | コマンドの名前と同じ規則 | `"Hello"` |
| `contributes.panels[].location` | 文字列 | はい | 常に `sidebar` | `"sidebar"` |
| `contributes.panels[].page` | 文字列 | はい | HTML の出力先。[アセットのパス](#アセットのパス)を参照。 | `"dist/panel.html"` |
| `permissions` | 文字列の配列 | はい | ないと動かない[権限](permissions.ja.md#権限の一覧)。最大 24 件。なければ `[]` と書きます。 | `[]` |
| `optionalPermissions` | 文字列の配列 | いいえ | なくても動く権限。最大 24 件。同じ権限は、二つの一覧を合わせて一度だけ書けます。 | `["workspace.active"]` |

長さは JavaScript の `length` で数えます。絵文字は一つで 2 以上になります。

### アセットのパス

`entry` と `page` は `dist/name.js` と `dist/name.html` の形にします。名前には英字、数字、`_`、`-` を使えます。サブフォルダーは使えません。パス全体は 120 文字未満です。

## プロジェクトのファイル

| ファイル | 用途 |
|---|---|
| `manifest.json` | マニフェスト |
| `src/main.tsx` | あなたのコード。ビルドは必ずここから始まり、インポートしたものをすべて `entry` にまとめます。 |
| `src/panel.html` | ページ `dist/panel.html` の HTML。一般に `src/name.html` が `dist/name.html` になります。 |
| `dist/` | ビルドの結果。編集しないでください。 |

HTML ファイルは完全なページではなく、断片です。文書型、UTF-8 の指定、スクリプトは Desktop が加えます。`<div id="root"></div>` のような、コードが中身を入れる要素を置いてください。スタイルは `<style>` に書きます。`<script>` や他のファイルへのリンクは、サンドボックスが止めるので加えないでください。

## マニフェスト検査のエラーメッセージ

`pawplugin check`、`build`、`dev`、`pack` は最初の問題で止まり、次のどれかを表示します。

| メッセージ | 原因 |
|---|---|
| `Invalid manifest fields` | 最上位に知らない項目があるか、内容がオブジェクトではない |
| `Invalid manifestVersion` | 値が 1 ではない |
| `Invalid id` | ID が規則に合わない。ドットがない、大文字があることが多い。 |
| `Invalid version` | 三つの単純な数ではない |
| `Invalid hostApi` | 形が違うか、この SDK にそのバージョンがない |
| `Invalid asset path .js` | `entry` がパスの規則に合わない |
| `Invalid asset path .html` | `page` がパスの規則に合わない |
| `Invalid contributes` | `contributes` に知らない項目がある |
| `Invalid commands` | 一覧がない、長すぎる、または知らない項目を含む |
| `Invalid commands.id` | 使えない文字があるか、ID が重複している |
| `Invalid commands.title` | 空白だけ、長すぎる、または制御文字がある |
| `Invalid panels` | 一覧がない、空、長すぎる、または知らない項目を含む |
| `Invalid panels.id` | 使えない文字があるか、ID が重複している。コマンドとの重複も含む。 |
| `Invalid panels.title` | 空白だけ、長すぎる、または制御文字がある |
| `Invalid location` | 値が `sidebar` ではない |
| `Invalid permissions` | 一覧が配列ではないか、長すぎる。`permissions` がない場合もある。 |
| `Invalid permission id` | 使えない文字があるか、同じ権限が二度書かれている |

## コマンドライン

SDK には `pawplugin` コマンドが入っています。プロジェクトのフォルダーで `npx --no-install pawplugin <command>` と実行します。作成ツールで作ったプロジェクトでは、npm スクリプトから使えます。

| コマンド | 動作 |
|---|---|
| `pawplugin init <id> [dom\|react]` | 今のフォルダーに `manifest.json` と `src` を作ります。既定は `dom` です。 |
| `pawplugin build` | コードを `dist` にまとめます |
| `pawplugin dev` | `build` と同じ処理の後、ソースファイルが変わるたびに作り直します。止めるまで動きます。 |
| `pawplugin pack` | `build` と同じ処理の後、`<id>.paw` を書き出します |
| `pawplugin check` | 今のフォルダーのマニフェストとビルド結果を検査します |
| `pawplugin check <file>` | `.paw` ファイルを検査します |

成功すると、`check` はプラグイン ID とダイジェストを表示します。失敗すると、コマンドは理由を表示し、終了コード 1 で終わります。

`pawplugin` は TypeScript の型と権限の名前を**検査しません**。作成ツールで作ったプロジェクトでは、`npm run build` がまとめる前に両方を検査します。

| npm スクリプト | 実行する内容 |
|---|---|
| `npm run check` | `tsc --noEmit` と [check-author.ts](../tools/check-author.ts)。後者は権限の名前、バージョン、依存関係を検査します |
| `npm run build` | `npm run check`、続けて `pawplugin pack` と `pawplugin check` |
| `npm run dev` | `pawplugin dev` |
| `npm test` | `testing` にある、名前が `.test.ts` で終わるすべてのテスト |

## `.paw` ファイル

`.paw` は UTF-8 の JSON オブジェクト一つで、最大 4 MiB です。圧縮も署名もしていません。

| 項目 | 内容 |
|---|---|
| `manifest` | マニフェスト |
| `files` | パスとファイルの文字を対応させたオブジェクト。`entry` のファイルとすべての `page` のファイルだけを含みます。空のファイルは使えません。 |
| `digest` | `JSON.stringify({ manifest, files })` の SHA-256 を十六進数で表したもの |

必ず `pawplugin pack` で作ってください。手で編集したファイルは `Invalid digest` で検査に失敗します。ダイジェストは内容が変わっていないことを示しますが、誰が作ったかは示しません。

ファイルを持っている人は、パッケージの中身をすべて読めます。キーやパスワードを絶対に入れないでください。
