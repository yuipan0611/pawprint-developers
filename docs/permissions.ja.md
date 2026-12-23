# 権限とバージョン

[繁體中文](permissions.md) · [English](permissions.en.md) · [简体中文](permissions.zh-CN.md) · **日本語**

[開発者ホーム](../README.ja.md) · [基本概念](concepts.ja.md#権限) · [マニフェスト](manifest.ja.md) · [API リファレンス](api-reference.ja.md)

## 権限の一覧

今ある権限はこれですべてです。

| 権限 | 最低 Host API | 他に必要な権限 | 使えるもの |
|---|---|---|---|
| `workspace.active` | 1.0.0 | — | [ctx.workspace](api-reference.ja.md#ctxworkspace)：開いているワークスペースの名前 |
| `git.history.read` | 1.1.0 | `workspace.active` | [ctx.git](api-reference.ja.md#ctxgithistory)：選んだフォルダー一つのコミット、作者、メッセージ、ブランチ名、変更されたファイル名 |
| `selection.read` | 1.2.0 | — | [ctx.selection.read](api-reference.ja.md#ctxselectionread)：ユーザーが許可したチームカード一枚の文字 |
| `card.propose` | 1.2.0 | `selection.read` | [ctx.card.propose](api-reference.ja.md#ctxcardpropose)：ユーザーの確定が必要な下書き |

- 必須の権限が別の権限を必要とする場合、その権限も必須にします。任意の権限の場合は、どちらの一覧に書いてもかまいません。
- 求める権限はできるだけ少なくしてください。コミットメッセージやファイル名には、個人的な情報が含まれることがあります。
- `pawplugin` は間違ったつづりも受け付けます。Desktop は、知らない必須の権限があるとインストールを拒否し、知らない任意の権限は無視します。`npm run check` で早めに見つけてください。

ネットワーク、ファイル、クリップボード、通知、他のカード、チームのメンバー、個人用ワークスペースのボードを使う権限はありません。

## hostApi を選ぶ

`hostApi` には、プラグインが動く最も古い Host API を書きます。使う権限の「最低 Host API」の列から一番大きい数を選び、前に `^` を付けます。

| プラグインが使うもの | 書く値 |
|---|---|
| 権限なし、または `workspace.active` だけ | `^1.0.0` |
| `git.history.read` | `^1.1.0` |
| `selection.read` または `card.propose` | `^1.2.0` |

`^1.1.0` は、1.1.0 以降のすべての 1.x を表します。`^` がなければ、そのバージョンだけを受け付けます。`>=1.0.0` や `1.x` など、他の書き方は無効です。

## 互換性

| SDK | Host API | Desktop | 追加されたもの |
|---|---|---|---|
| 1.0.0 | 1.0.0 | 0.1.0 | パネル、コマンド、`workspace.active` |
| 1.1.0 | 1.1.0 | 0.2.0 | `git.history.read` |
| 1.2.0 | 1.2.0 | 0.3.0 | `selection.read`、`card.propose` |
| 1.2.0 | 1.2.0 | 0.8.0-beta.2 | プラグイン向けの追加はありません。周辺の変更は[変更履歴](../CHANGELOG.ja.md)を参照。 |

ここで公開しているのは SDK 1.2.0 だけです。このリポジトリのパッケージは Desktop 0.3.0 でテストしました。0.8.0-beta.2 はソースコードを比べただけです。SDK、マニフェストの規則、パネルのサンドボックスは 0.3.0 と同じです。

カードの共有には、テキストカードに対応したチームサービス（`cardApi: 1`）も必要です。

## 混同しやすいバージョン番号

| 番号 | 場所 | 意味 |
|---|---|---|
| 開発キットのバージョン 1.2.1 | このリポジトリの `package.json` | ドキュメント、テンプレート、ツールのバージョン |
| SDK のバージョン 1.2.0 | `.tgz` のファイル名 | npm パッケージのバージョン |
| Host API のバージョン 1.2.0 | `hostApi` | Desktop がプラグインに提供するもの |
| プラグインのバージョン | あなたのマニフェストの `version` | 自分で決めます。リリースのたびに上げてください。 |
| `manifestVersion` | あなたのマニフェスト | マニフェスト形式のバージョン。常に 1。 |
| `schemaVersion` | [Selection](api-reference.ja.md#selection) | カード形式のバージョン。常に 1。 |
