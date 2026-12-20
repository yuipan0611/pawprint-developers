# 開発者ツールと独立した受入確認 · 開発キット 1.2.1

[繁體中文](author-tooling.md) · [English](author-tooling.en.md) · [简体中文](author-tooling.zh-CN.md) · **日本語**

[開発者ホーム](../README.ja.md) · [SDK ガイド](sdk-guide.ja.md) · [カード契約](card-contract.ja.md)

## 固定版キットと環境の入手

開発キット 1.2.1 は SDK 1.2.0、Host API 1.2.0 を維持し、文書と開発者ツールを追加したものです。Node.js **22.18 以降**と npm が必要です。Node.js 24 を推奨します。初回の依存関係インストールには npm の取得元が必要です。版が固定されたキットを利用し、似た名前の ZIP を混ぜないようにしてください。

1. [1.2.1 プレビューリリース](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1) から `pawprint-developers-1.2.1.zip` と対応する `.sha256` を取得するか、clone 後にタグ `v1.2.1` をチェックアウトします。
2. ZIP のあるディレクトリで `shasum -a 256 -c pawprint-developers-1.2.1.zip.sha256` を実行します。展開後、キットのルートで `shasum -a 256 -c checksums.sha256` を実行します。Windows PowerShell では `Get-FileHash -Algorithm SHA256 <file>` で各値を比較できます。ハッシュはファイル整合性を確認するもので、発行者の身元は別に確認してください。
3. キット版、SDK ハッシュ、`package-lock.json` を保存します。内容変更時には新しいキット版と ZIP 名を使い、SDK の版は SDK 自体の変更時のみ更新します。公開したリリース ZIP とチェックサムは固定します。GitHub の Code → Download ZIP は更新されるブランチのスナップショットです。

Desktop がなくても実装、型チェック、ビルド、パッケージ検証、モックテストができます。Desktop 受入には、信頼できる互換 Desktop 0.3.0（または Host API 1.2.0 対応版）と `cardApi: 1` 対応の隔離チームのメインボードが必要です。現在、公開 Desktop インストーラーとセルフサービスのテストチームは提供されていません。

[開発者プレビューの申請](https://github.com/yuipan0611/pawprint-developers/issues/new?template=desktop-preview.md) で OS、CPU アーキテクチャ、キット／SDK 版、プラグイン ID と必要な権限を知らせてください。メンテナーが互換性を確認し、提供可能な固定版 Desktop、SHA-256 と隔離テストチームへのアクセス方法を案内します。公開 issue には上記情報と合成サンプルのみを記入し、招待、チーム URL、ログイン情報は別途受け渡します。待機中はローカル開発を完了し、実ホストの受入を未検証として記録できます。

## 最初のプロジェクトを作成して manifest を検証

```sh
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

React では `dom` を `react` に変更します。作成ツールは SDK、ロックファイル、型設定、[権限チェッカー](../tools/check-author.ts) と[テストツール](../testing/) をコピーします。生成後のプロジェクトは移動して独立ビルドできます。`npm run check` は `tsc --noEmit` と Pawprint 権限チェックを行い、`npm run build` は続けて `pawplugin pack` と `pawplugin check` を実行します。SDK CLI の `build`/`pack` は esbuild を利用し、TypeScript の型チェックは行いません。`check` は manifest 構造、アセット、現在の Host API との互換範囲、ハッシュを検証します。既知権限の名称、導入版、依存権限は検証しません。追加の公開チェッカーで `selection.raed` やチームカード権限と `^1.0.0` の組み合わせを検出します。

| 権限 | 最初の Host API | 依存権限 |
|---|---|---|
| `workspace.active` | 1.0.0 | — |
| `git.history.read` | 1.1.0 | `workspace.active` |
| `selection.read` | 1.2.0 | — |
| `card.propose` | 1.2.0 | `selection.read` |

利用する権限をカバーするよう manifest の最低互換版を宣言します。必須権限の場合は依存権限も必須として、任意権限の場合は依存権限を宣言しコード内で両方を確認します。これは Pawprint 1.2 開発者チェッカーの規則です。通過しても実ホストでの受入確認が必要です。

手動初期化・既存プロジェクトでは TypeScript 5.9.3 を追加します（React の場合は React 19.3.1、React DOM 19.3.1 と対応する 19.3 系の型パッケージも必要）。[DOM 型設定](../templates/dom/tsconfig.json) または [React 型設定](../templates/react/tsconfig.json) をコピーします。プロジェクト内で `npx --no-install tsc --noEmit`、`node /path/to/pawprint-developers/tools/check-author.ts manifest.json`、`npx --no-install pawplugin pack`、`npx --no-install pawplugin check my.hello.paw` を実行します。実際のパスとファイル名に置き換えてください。チェッカーをプロジェクトにコピーすることもできます。`node tools/check-author.ts my.hello.paw` はパッケージ内の manifest を確認します。同名の別パッケージを取得しないよう、同梱 CLI は `npx --no-install` または npm scripts から実行してください。

## パネルと manifest

| 項目 | 現行の契約 |
|---|---|
| エントリーポイント | SDK CLI は常に `src/main.tsx` を単一 bundle として `manifest.entry`（例 `dist/main.js`）にビルドします。他のモジュールは入口から import します。 |
| HTML | `contributes.panels[].page` は `dist/名前.html` とし、CLI は `src/名前.html` をコピーします。サイドバーは 1–12 個、`commands` は空配列可で最大 12 個です。ID は二組を通して重複不可、タイトルは最大 72 UTF-16 単位です。 |
| ドキュメント環境 | ホストが HTML 断片を UTF-8 文書に挿入し、bundle を ES module としてロードします。`<div id="root"></div>` を用意してください。CSS は断片の `<style>` またはインラインスタイルを利用します。JS は bundle に含め、インライン script、追加 script、外部スタイルは避けます。 |
| 実行とレイアウト | DOM、React テキスト、data URI 画像が利用できます。プレビューのサイドバーは約 360 CSS px 幅、高さはウィンドウに追随します。320–360 px と異なる高さで検証し、スクロールを可能にします。テーマ変更イベントや色の公開契約はないため、読みやすいスタイルを用意してください。 |
| 制限 | Node、ホスト DOM、外部ネットワーク、任意ローカルファイル、外部プロセス、iframe／worker、ブラウザ権限は使用不可です。画面遷移、新規ウィンドウ、フォーム送信、`alert`／`confirm`／`prompt` も禁止されています。パネル内のボタンや DOM 入力を利用し、既定の送信動作を防ぎます。有効化ごとの隔離メモリセッションで、再起動後の保存には依存できません。 |
| ライフサイクル | `activate` は約 5 秒以内に処理とコマンド登録を完了します。時間のかかる処理は後続の利用者操作で起動します。`deactivate` の掃除時間は最大 300 ミリ秒。プラグイン一覧への復帰はパネルを維持し、終了、無効化、ワークスペース変更、再ロードで旧チャネルが終了します。 |

ファイルは UTF-8、manifest 上限は 32 KiB、`.paw` 全体は最大 4 MiB です。アセットは `dist/[a-zA-Z0-9_-]+.js` または `.html` に一致し、相対パスは 120 文字未満です。`ctx.onCommand` でコマンドを登録し、同じ ID の二重登録は例外になります。Hello コマンドを使わないチームカードプラグインでは `manifest.json` の `"commands": []` を設定し、対応 handler を削除します。[カード契約](card-contract.ja.md) を参照してください。

## 実 SDK を使った合成テスト

同梱の `testing/` は依存関係インストール後、オフラインで実行できます。[mock-host.ts](../testing/mock-host.ts) は一枚のカードの承認、再読み取り、提案、確定・取消、版競合、タイムアウト、権限取消を合成データで模擬します。`history`、`commit` など Git は対象外です。`allowCard` には同一プラグイン、スキーマ 1 の有効なフィクスチャを供給します。実ホストは互換性と身元を確認します。`preview`、`confirm()`、`publications` はテストコントローラー専用で、実プラグインからは呼べません。故障注入は指定エラーを即座に返し、復旧処理を検証するためのものです。すべての競合や不明なサービス結果を再現するものではありません。

[author-support.test.ts](../testing/author-support.test.ts) は Node の `EventTarget` に `window.extension` のモックを設定して実際の `definePlugin` をロードし、`ctx.selection.read()` と `ctx.card.propose()` を検証する例です。これは**テスト専用**の接続口です。実プラグインは公開 SDK の `ctx` のみを使い、`window.extension` を調査・呼出ししないでください。DOM／React コンポーネントのテストでは適切な DOM テストツールで同じモックを設定してマウントし、Desktop の隔離と表示を別途確認します。

`npm test` は権限チェック、テキスト境界、読み取り・取消、競合、タイムアウト、更新、停止のサンプルテストを実行します。自分のエディター、状態表示、下書き復旧のテストを追加してください。[カード検証ヘルパー](../testing/card-payload.ts) の `isCardPayload()` と `noteLines()` は `src` から import できます。SDK の型は `@pawprint/plugin-sdk` から import し、テストでもオリジナル SDK アーカイブを使用します。

## 実 Desktop と二台の端末での受入

<a id="team-card-flow"></a>

```mermaid
sequenceDiagram
    actor U as 利用者
    participant D as Pawprint Desktop
    participant P as プラグイン
    participant B as チームボード
    U->>D: カードを選んで許可
    P->>D: selection.read()
    D-->>P: 選択内容とチケットを返す
    P->>D: card.propose()
    D-->>P: pending
    D->>U: プレビューを表示
    alt キャンセル
        U->>D: キャンセル
        D->>D: 書き込まずに下書きを破棄
    else 共有を承認
        U->>D: 共有を承認
        D->>B: 権限と元の版を確認
        B-->>D: 有効なら保存し、無効ならエラーを返す
    end
```

`pending` は Desktop が下書きを受け取った状態です。承認後に別のメンバーがブラウザーでボードを開き直し、正しい内容のカードが 1 枚だけ表示されることを確認します。

テスター A は固定版 Desktop とキットで作成したプラグインを使用し、B は別端末で Web を使用します。異なる二つの合成テストアカウントで同じ `cardApi: 1` チームに参加し、B はプラグインをインストールしません。環境を利用できない場合はビルドとモック結果を保存し、以下を未検証とします。

| 操作 | 期待する結果 |
|---|---|
| インストール、承認拒否、再承認。付箋二枚のうち一枚のみ承認 | 未承認では読めず、選択外の付箋はパネルや共有プレビューに現れません。 |
| 空白、長過ぎる、複数行、無効 payload を試す | 原文が保持され、編集を案内し、ホストは無効 payload を拒否します。 |
| 提案、取消、再選択と承認。A の確定前に B が元を編集 | 取消でカードは増えず、失効した版から上書きできません。共通エラーを処理し、再読み取り・確認します。 |
| A が提案、pending 中に再提案、ワークスペース切替／切断。タイムアウトも試す | 確認待ちは一件のみ。結果不明ではボードを確認するか、メイン画面で同じ操作を再試行。新規提案による解決は避けます。 |
| A が一回確定し B が文字プレビュー全体を確認、移動・保存・再開 | 新規プラグインカードは一枚。位置が変わっても文字とプラグインデータが保たれます。 |
| A が無効化、削除、再インストール、再承認し、互換元カードを編集 | B は同じカードが位置を保ったまま更新されることを確認。未知の schema や他プラグインのカードは編集不可です。 |

キット版・ハッシュ、SDK／Desktop／`.paw` ハッシュ、Node/npm 版、プラグイン ID・版、日付、各結果、最小再現手順を記録してください。ローカル形式・モック、実ホスト、二端末、本番ログインを区別します。B の合成ボードエクスポートをローカルで比較し、カード ID、位置、版、プラグインオブジェクトを確認できます。エクスポート原本、アカウント、URL、認証情報、私的データは報告に含めないでください。以前のホスト側テストは同一端末の合成アカウント二つで行われ、独立した人間の開発者と二端末の受入確認は未完了です。
