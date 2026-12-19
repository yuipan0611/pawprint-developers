# 版と権限

[繁體中文](permissions.md) · [English](permissions.en.md) · [简体中文](permissions.zh-CN.md) · **日本語**

[開発者ホーム](../README.ja.md) · [SDK ガイド](sdk-guide.ja.md) · [受入手順](testing.ja.md)

## 版の選択

SDK はビルドツールで、Desktop はプラグインを実行するホストです。`manifest.json` の `hostApi` は必要なホスト API を指定します。キットは SDK 1.2.0、Desktop 0.3.0、Host API 1.2.0 を基準にしています。

| プロジェクト | Host API 宣言 | 必須権限 | 利用者の操作 |
|---|---|---|---|
| [素の DOM](../templates/dom/manifest.json) | `^1.2.0` | なし | ワークスペース名共有は任意 |
| [React](../templates/react/manifest.json) | `^1.2.0` | なし | パネル起動・コマンド |
| [GitGraph](../examples/gitgraph/manifest.json) | `^1.1.0` | `workspace.active`、`git.history.read` | ローカル Git ルートを指定 |
| [タスクリスト](../examples/field-tasks/manifest.json) | `^1.2.0` | `selection.read`、`card.propose` | 独立ウィンドウでログイン、単一カード承認、共有確認 |

`^1.2.0` は同じメジャー版の安定版 1.2.0 以上に対応します。GitGraph は SDK 1.2.0 でビルドし Host API 1.1.0 を使用します。プラグイン `version` とカード `schemaVersion` は別管理です。[権限チェッカー](author-tooling.ja.md) は権限名、導入版と依存権限を確認します。

## 最小限の権限

必須機能に必要な権限を `permissions`、拒否後も動作できるものを `optionalPermissions` に定義します。

```ts
if (ctx.has('workspace.active')) {
  const workspace = await ctx.workspace();
  label.textContent = workspace.name;
} else {
  label.textContent = 'Workspace name not shared';
}
```

個々の要求の失敗を処理してください。応答を待つ間にも権限は取り消されます。パネル終了、ワークスペース切替、Git ルート／アカウント変更後に旧情報とトークンを消去し、必要に応じて再選択します。`ctx.has()` は有効化時の権限を示します。

| 権限 | 利用可能な情報・操作 | 制限 |
|---|---|---|
| `workspace.active` | `ctx.workspace()` でワークスペース名 | Git 権限も承認した場合のみ短期 Git トークンと表示名 |
| `git.history.read` | `ctx.git.history()`、`ctx.git.commit()` | ワークスペース承認が必要。コミット情報とファイル名のみ。作業ファイルやコマンド実行不可 |
| `selection.read` | `ctx.selection.read()` で一枚のカード、版、`ticket` | 付箋はテキストのみ、プラグインカードは同一 ID の互換 schema のみ |
| `card.propose` | `ctx.card.propose(ticket, payload)` | 有効な選択が必要。`pending` はメイン画面で確認待ち。結果通知はありません |

## チームテキストカードの共有

同一チームのメインボードを対象に、付箋からは新規カードを作成し、同一プラグインの互換カードからは原カードを更新します。共有下書きはタイトルと 1–12 行。詳細な文字規則、ticket の状態、エラー、競合処理は[カード契約](card-contract.ja.md)を確認してください。

- 共有目的と全文を利用者が確認できるようにします。未選択の内容、資格情報、ローカルパスを下書きに含めません。
- 競合が起きたら再読込し、再選択して内容を確認します。結果不明時はボードを確認、または Desktop のメイン画面で原操作を再試行してください。プラグインからの新規提案は重複カードにつながる可能性があります。
- Web の他のメンバーはプレビューを表示、移動、再開できます。編集には互換プラグインが必要です。プレビューが利用できないときはプラグイン ID とヒントを表示します。
- 任意ファイル、端末、外部ネットワークは使用不可です。利用者入力は `textContent` または React の通常のテキストノードで表示します。
