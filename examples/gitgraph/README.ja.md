# サンプル：GitGraph

[繁體中文](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語**

[開発者ホーム](../../README.ja.md) · [パッケージ](../../packages/pawprint.gitgraph.paw) · [コード](src/main.tsx) · [マニフェスト](manifest.json)

ローカルの Git リポジトリのコミット履歴を図にするプラグインです。[Git の履歴を読む方法](../../docs/guides.ja.md#git-の履歴を読む)を学べます。ID は `pawprint.gitgraph`、バージョンは 0.1.0 です。Desktop に組み込まれてはおらず、他のプラグインと同じようにインストールします。

## 見どころ

- 必要な権限は `workspace.active` と `git.history.read` の二つです。
- コミットを 50 件ずつ読み込み、カーソルで続きを読みます。
- 履歴やフォルダーが変わると、古い行を消します。
- ファイルの内容は受け取りません。ただし、コミットメッセージやファイル名には個人的な情報が含まれることがあります。

## Desktop で試す

> Pawprint Desktop が必要です。前回の手作業での確認は Desktop 0.3.0 です。この版ではアプリで実際に操作していません。

1. `選取 Git 資料夾`（Git フォルダーを選択）を押し、[対応するリポジトリ](../../docs/api-reference.ja.md#対応するリポジトリ)のルートを選びます。
2. 右側のプラグイン一覧で `安裝套件`（パッケージをインストール）を押し、`pawprint.gitgraph.paw` を選びます。一覧が見えないときだけ `外掛`（プラグイン）を押します。フォルダーと権限を確かめ、`確認並啟用`（確認して有効化）を押します。
3. `開啟 GitGraph`（GitGraph を開く）を押します。ブランチを選ぶ、肉球を押して経路を目立たせる、行を押してコミットの詳細を見る、といった操作ができます。
4. 新しいコミットの後は、パネルの `重新載入`（再読み込み）を押します。

### テスト用のリポジトリを作る

`pawprint-git-demo` がまだないフォルダーで実行します。名前とアドレスは架空のもので、この二つのコミットだけに使います。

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

## ビルドする

SDK は `../../sdk` から読み込むので、リポジトリのフォルダー構成を保ってください。`examples/gitgraph` で実行します。

```sh
npm ci --ignore-scripts
npm run build
```

`pawprint.gitgraph.paw` ができます。リポジトリにあるパッケージとまったく同じです。

## 出典とライセンス

[グラフの配置計算](src/graph.ts)と[肉球の描画](src/draw.ts)は [Pawprint GitGraph v0.1.1](https://github.com/yuipan0611/pawprint-git-graph/tree/c3341f50e64c7ea42df5581771958e30c4ed7a8a/editor) をもとにしています。このサンプルは [MIT ライセンス](LICENSE)です。ライセンスの文面はパッケージにも入っています。
