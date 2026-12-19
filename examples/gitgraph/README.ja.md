# GitGraph 0.1.0

[繁體中文](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語**

[開発者ホーム](../../README.ja.md) · [パッケージ](../../packages/pawprint.gitgraph.paw) · [権限](../../docs/permissions.ja.md)

Pawprint Desktop の最初の公式プラグインです。公開 SDK の DOM テンプレートで作成し、通常の「安裝套件」から読み込みます。GitGraph は独立してインストール・無効化・削除できる未署名のローカルプレビューです。

## インストールと使用

1. Pawprint Desktop 0.2.0 または 0.3.0 の「選取 Git 資料夾」（Git フォルダ選択）で、完全な `.git` ディレクトリを持つ信頼できるローカルプロジェクトを選択します。macOS プレビューは `/usr/bin/git` を利用します。bare、浅い clone、リンクされた worktree、外部オブジェクトストア、他の設定ファイルを参照するリポジトリには対応していません。
2. 「外掛」の「安裝套件」で `pawprint.gitgraph.paw` を選択します。取得元、版、ワークスペース、フォルダ、二項目の権限を確認します。取得元が未確認の場合は自分が確認したパッケージのみをインストールします。
3. 「確認並啟用」、次に「開啟 GitGraph」を押します。選択メニューでブランチやタグを切り替え、猫の足跡で経路を強調できます。コミット行を選ぶとメッセージ、SHA、親コミット、変更ファイル名を確認できます。マージは第一親と比較します。下部のボタンから次のページ（最大 50 件）を取得します。
4. 履歴変更後は「重新載入」を押します。フォルダやワークスペースの変更・再起動後は再確認して承認します。「外掛清單」で無効化・削除できます。

[manifest](manifest.json) は `workspace.active` と `git.history.read` を要求します。プラグインに提供されるのはワークスペース名、フォルダ名、短期トークン、読み取り専用履歴です。コミットメッセージや相対ファイル名は私的情報を含む場合があります。作業ファイルの内容取得、アップロード、Git コマンド実行は行いません。

### 合成テストリポジトリを作成

`pawprint-git-demo` がまだ存在しない親ディレクトリで実行し、Desktop で選択します。二つのローカルコミットだけを使用する例です。

```sh
mkdir pawprint-git-demo
cd pawprint-git-demo
git init
printf '# Field Notes\n' > notes.md
git add notes.md
git -c user.name="Pawprint Demo" -c user.email="demo@example.invalid" commit -m "Add field notes"
printf '\nPack a field notebook.\n' >> notes.md
git add notes.md
git -c user.name="Pawprint Demo" -c user.email="demo@example.invalid" commit -m "Add a packing reminder"
```

## 独立ビルド

キット構成を保持し `examples/gitgraph` に移動します。SDK は [sdk ディレクトリ](../../sdk/README.ja.md) から取得します。Node.js 22.18 以降と npm が必要で、初回はロックファイルの依存関係を取得します。

```sh
npm ci --ignore-scripts
npm ls --depth=0
npm run build
```

[直接の開発依存](package.json) は SDK 1.2.0 と TypeScript 5.9.3 だけです。SDK は esbuild を使用します。ホストソースや実行時パッケージには依存しません。`build` は型チェック、`pawplugin pack`、`pawplugin check pawprint.gitgraph.paw` を行います。`npm run dev` で監視して Desktop の開発ディレクトリモードで試せます。

ロックファイルは検証済みの二つの SDK アーカイブハッシュを保持しています。Node 22.23.5／npm 10.9.9 と Node 24.18.0／npm 11.16.0 では圧縮された結果が異なりますが展開した tar は同一です。異なるハッシュが出た場合は取得元と内容を確認します。[読み取り専用 API](../../docs/sdk-guide.ja.md#ローカル-git-の読み取り専用機能)、[受入手順](../../docs/testing.ja.md)、[固定版と開発者ツール](../../docs/author-tooling.ja.md)を参照してください。

## 出典とライセンス

[レイアウト計算](src/graph.ts) と [SVG の猫の足跡](src/draw.ts) は [Pawprint GitGraph v0.1.1](https://github.com/yuipan0611/pawprint-git-graph/tree/c3341f50e64c7ea42df5581771958e30c4ed7a8a/editor) を改変し、[MIT ライセンス](LICENSE) を保持しています。ローカルグラフ型を利用し旧通信依存を除去しました。[データ取得・ライフサイクル・操作](src/main.tsx) は Desktop SDK を利用します。[サイドバー](src/panel.html) にスタイルを含めています。
