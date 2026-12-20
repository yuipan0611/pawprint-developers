# Pawprint プラグイン開発者ガイド

[繁體中文](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語**

**[チーム用スターター ZIP をダウンロード](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip)**　·　[SHA-256](starters/pawprint-team-starter-sdk-1.2.0.zip.sha256)　·　[Windows テスト結果](https://github.com/yuipan0611/pawprint-developers/actions/workflows/team-starter.yml)

TypeScript で Pawprint Desktop のサイドバーパネルとコマンドを作成できます。チーム用スターターなら、手元の PC でビルドとモックテストを試せます。

## Windows でプラグインをビルドする

[Node.js 24](https://nodejs.org/en/download) をインストールして ZIP を展開し、`team.hello` フォルダーでコマンドプロンプトを開きます。初回は npm への接続が必要です。

```bat
npm.cmd ci --ignore-scripts
npm.cmd run build
npm.cmd test
```

**成功の目安**　`team.hello.paw` が生成され、4 件のテストが通ります。`src/main.tsx` の編集後は最後の 2 行を再実行します。macOS では `npm.cmd` を `npm` に置き換えてください。

## プラグインとボードのつながり

```mermaid
flowchart LR
    P["プラグインパネル"] --> S["Plugin SDK"]
    S -.->|ローカルテスト| M["モック環境"]
    S -->|.paw を導入| D["Pawprint Desktop"]
    D -->|本人が共有を承認| B["チームボード"]
    classDef local fill:#e6f4ef,stroke:#35846c,color:#113e32
    classDef live fill:#e8f0fc,stroke:#4675ab,color:#163557
    classDef stub fill:#fff2d9,stroke:#b77916,color:#613d0c
    class P,S local
    class D,B live
    class M stub
```

スターターは挨拶を表示します。カードを共有するプラグインは、まず下書きを提案します。Desktop で本人が承認するとボードに送られます。 [共有の流れを見る](docs/author-tooling.ja.md#team-card-flow)

**動作確認の依頼**　互換性のある Desktop を使えるメンバーに `.paw` とテスト結果を渡し、インストール、権限、共有を実際のアプリで確認します。

## 開発キットと参考資料

スターターには SDK、DOM テンプレート、テストが含まれています。React を使う場合や新規プロジェクトの作成には下記の開発キットをお使いください。

| 目的 | 入口 |
|---|---|
| 既存プラグインをインストール | [GitGraph](examples/gitgraph/README.ja.md) · [タスクリスト](examples/field-tasks/README.ja.md) · [パッケージ](packages/) |
| 最初のプラグインを作成 | [DOM テンプレート](templates/dom/README.ja.md) · [React テンプレート](templates/react/README.ja.md) |
| 既存プロジェクトで SDK を使う | [SDK アーカイブ](sdk/pawprint-plugin-sdk-1.2.0.tgz) · [導入と型](sdk/README.ja.md) |
| API と権限を調べる | [ライフサイクルと API](docs/sdk-guide.ja.md#api) · [Git の読み取り専用機能](docs/sdk-guide.ja.md#ローカル-git-の読み取り専用機能) · [チームテキストカード](docs/sdk-guide.ja.md#チームテキストカード) |
| チームカードの詳細な契約 | [API・ticket・エラー・形式](docs/card-contract.ja.md) |
| 開発者ツールと実ホストの受入 | [固定版入手・パネル環境・権限チェッカー・モック・Desktop 申請](docs/author-tooling.ja.md) |
| テストと配布 | [版と権限](docs/permissions.ja.md) · [インストール・検証・トラブル対処](docs/testing.ja.md) · [SHA-256](checksums.sha256) |

<details>
<summary>開発キットの導入、プロジェクト作成、配布手順を表示</summary>

**開発キット 1.2.1** · SDK 1.2.0 · Host API 1.2.0 · Pawprint Desktop 0.3.0 · 2026-12-19 開発キットプレビュー

## 開発キットを入手する

[1.2.1 開発キットと SHA-256](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1) をダウンロードするか、固定 Git タグを clone します。[整合性チェック](docs/author-tooling.ja.md) を行ってください。キットだけでビルドと合成テストを実行できます。

```sh
git clone --branch v1.2.1 https://github.com/yuipan0611/pawprint-developers.git
cd pawprint-developers
```

- **ビルドと検証**には Node.js 22.18 以降と npm が必要です。キットは Node.js 24.18.0、npm 11.16.0 を使って用意され、初回の依存インストールには npm へのアクセスが必要です。
- **Desktop で実行**するには互換版が必要です。本ガイドは 0.3.0 プレビューを基準とします。現在公開インストーラーとセルフサービスのテストチームはありません。[プレビュー申請](docs/author-tooling.ja.md) を参照してください。Desktop のプレビュー UI は繁体字中国語のため、本ガイドは実際のラベルも記載しています。
- **GitGraph の試用**にはコミットが一件以上あるローカル Git リポジトリが必要です。[Git ディレクトリの条件](examples/gitgraph/README.ja.md#インストールと使用)を確認してください。**タスクリストの共有**にはテキストカード対応チームサービス、ログイン可能なアカウント、チームメインボードが必要です。

## 最初のプラグインを作成する

1. キットルートで新規プロジェクトを作ります。`my.hello` は自分の `publisher.name` に変更できます。React を使う場合は `dom` を `react` に置き換えます。

   ```sh
   node tools/create.ts dom my.hello
   cd my.hello
   npm ci --ignore-scripts
   npm run build
   npm test
   ```

2. `my.hello.paw` が生成されます。`npm run build` は型チェックと権限チェック、パッケージ化、検証を実行します。
3. Desktop の「外掛 → 安裝套件」（プラグイン → パッケージをインストール）で選択します。ID、取得元、版、権限を確認し「確認並啟用」を押します。
4. パネルを開きます。DOM テンプレートで任意権限がないと `Panel ready` と表示されます。プラグイン一覧に戻り「打聲招呼」（Hello）を押すと `Hello from a command` と表示されます。

新規プロジェクトには SDK `.tgz`、ロックファイル、テンプレート、テストツールが同梱されます。プロジェクト全体を移動して独立ビルドできます。`.tgz` と `package-lock.json` を一緒に保持してください。別の場所で直接生成するには親ディレクトリに移動し、完全なパスで `tools/create.ts` を実行します。既存の同名ディレクトリがあると終了します。

### パネル編集と Desktop での試行

| ファイル | 役割 |
|---|---|
| `manifest.json` | ID、版、Host API 互換範囲、サイドバー、コマンド、権限 |
| `src/main.tsx` | パネル起動、描画、コマンド処理、終了時の掃除 |
| `src/panel.html` | HTML 片とコンテナー。テンプレートは `#root` にマウントします。 |
| `package.json` | ビルド、検証、監視コマンド、依存関係の版 |

新規プロジェクトで `npm run dev` を実行し初回ビルドを待ちます。「外掛 → 開發者模式」で `manifest.json` を含むプロジェクトを選択します。変更後ビルドを待って「重新載入」を押し確認します。manifest 変更時は `npm run dev` を再起動後 Desktop で再ロードしてください。同じ ID の開発ディレクトリとインストール済みパッケージの取得元を切り替える前に旧項目を削除します。

## サンプルをインストールする

1. `.paw` を取得するか開発キットの `packages/` を利用します。いずれも未署名プレビュー版です。[SHA-256](checksums.sha256) を照合できます。
2. 利用手順に従い Desktop の「外掛 → 安裝套件」で取得元と権限を確認します。GitGraph は先にローカル Git ルートを選択してください。

| サンプル | 学べる内容 | ファイル |
|---|---|---|
| [GitGraph](examples/gitgraph/README.ja.md) | 承認済みリポジトリから読み取り専用履歴、ページング、ブランチ切替、コミット詳細 | [パッケージ](packages/pawprint.gitgraph.paw) · [入口](examples/gitgraph/src/main.tsx) · [manifest](examples/gitgraph/manifest.json) |
| [タスクリスト](examples/field-tasks/README.ja.md) | 一枚の付箋を承認して読み取り、下書きを提案し、利用者が共有を確定、Web ボードで静的プレビュー | [パッケージ](packages/studio.tasks.paw) · [入口](examples/field-tasks/src/main.tsx) · [manifest](examples/field-tasks/manifest.json) |

`templates/` と `examples/` を直接ビルドする場合はキットのディレクトリ構成を維持してください。これらは `../../sdk/` から SDK を読み込みます。

## 検証と配布

キットルートで `npm run verify` を実行します。三つの SHA-256 を照合し、一時ディレクトリで二つのテンプレート、二つのサンプルを再ビルドし、同梱の二つのパッケージとバイト単位で比較します。さらに二つの生成プロジェクトをビルドして合成テストを実行し、最小カードパネルをビルドします。配布されたキットで比較してください。

自作プラグインは `npm run build` と `npm test` を実行し、クリーンな Desktop 設定でインストールします。合成データで起動、任意権限拒否、無効化、再有効化、削除を確認します。検証済み `.paw` と SHA-256 を信頼できるテスターに渡せます。ソースを配布する場合はロックファイルと一致する SDK アーカイブを同梱してください。

ビルドとモック検証の範囲、実 Desktop、チーム共有と受入手順は [インストールと検証](docs/testing.ja.md) に記載しています。

</details>
