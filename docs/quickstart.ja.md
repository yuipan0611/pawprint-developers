# クイックスタート

[繁體中文](quickstart.md) · [English](quickstart.en.md) · [简体中文](quickstart.zh-CN.md) · **日本語**

[開発者ホーム](../README.ja.md) · 次へ：[基本概念](concepts.ja.md)

自分のコンピューターで動くプラグインを作り、テストし、一か所変更します。手順 1 から 5 に Pawprint Desktop は要りません。わからない言葉は[用語集](glossary.ja.md)で調べられます。

## 始める前に

- [Node.js](https://nodejs.org/en/download) 22.18 以降をインストールします。24 を推奨します。npm も一緒に入ります。
- 最初のインストールにはネットワークが必要です。依存パッケージは公開の npm から取得します。
- Windows では、このページの `npm` をすべて `npm.cmd` と入力してください。PowerShell がスクリプトを止める規則を避けられます。

## 1. スタータープロジェクトを入手する

```sh
curl -LO https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip
unzip pawprint-team-starter-sdk-1.2.0.zip
cd team.hello
```

ブラウザーで [ZIP をダウンロード](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip)して展開し、`team.hello` フォルダーでターミナルを開いてもかまいません。

## 2. ビルドしてテストする

```sh
npm ci --ignore-scripts
npm run build
npm test
```

`team.hello.paw` というファイルができ、テストの要約に `pass 4` と `fail 0` が表示されます。`.paw` は、プラグインを一つにまとめたファイルです。

## 3. コードを読む

`src/main.tsx` を開きます。次のコードはそれを短くしたものです。

```ts
import { definePlugin } from '@pawprint/plugin-sdk';

const root = document.getElementById('root')!;

definePlugin({
  activate(ctx) {
    const status = document.createElement('p');
    status.textContent = 'Panel ready';
    root.append(status);
    ctx.onCommand('hello', () => {
      status.textContent = 'Hello from a command';
    });
  },
  deactivate() {
    root.replaceChildren();
  },
});
```

- `definePlugin` はプラグインを登録します。一度だけ呼び出します。
- `activate` はユーザーがパネルを開いたときに動き、画面を作ります。
- `ctx` はプラグインと Desktop をつなぐ窓口です。ここでは `hello` コマンドを受け取ります。このコマンドは `manifest.json` で宣言しています。
- `deactivate` はパネルが閉じるときに動き、後片付けをします。

## 4. 一か所変更する

> スタータープロジェクトの ZIP は古いものです。追加したテストは実行されず、読み取りが一度タイムアウトしただけでパネルが止まることがあります。変更を始める前に、[これらの点](testing.ja.md#スターターと以前のプロジェクトとの違い)を直してください。

1. `src/main.tsx` の `Hello from a command` を `Hello, team` に変えます。
2. もう一度ビルドしてテストします。

   ```sh
   npm run build
   npm test
   ```

3. テストが一件失敗します。`testing/starter-panel.test.ts` がまだ以前の文字を待っているためです。そこも直して `npm test` をもう一度実行すると、すべて通ります。

必ずビルドしてからテストしてください。このテストが読むのはビルドしたパッケージで、ソースコードではありません。

## 5. 自分の ID でプラグインを作る

スタータープロジェクトの ID は `team.hello` に固定されています。自分のプラグインには、開発キットの作成ツールを使います。`my.hello` を自分の `publisher.name` に置き換えてください。React を使う場合は `dom` を `react` に変えます。

```sh
git clone https://github.com/yuipan0611/pawprint-developers.git
cd pawprint-developers
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

`my.hello.paw` ができ、要約に `pass 3` が表示されます。新しいフォルダーには必要なファイルがすべて入っているので、どこへでも移動できます。

## 6. Desktop で開く

> Pawprint Desktop が必要です。以下の手順は Desktop のソースコードと照合しましたが、この版ではアプリで実際に操作していません。

Desktop の公開インストーラーはまだありません。[入手方法](testing.ja.md#desktop-を入手する)をご覧ください。Desktop の画面は繁体字中国語です。以下のボタン名は画面の表記と同じです。

1. 右側のプラグイン一覧で `安裝套件`（パッケージをインストール）を押し、`.paw` ファイルを選びます。一覧は最初から開いています。見えないときだけ `外掛`（プラグイン）を押します。
2. ID、バージョン、権限を確かめ、`確認並啟用`（確認して有効化）を押します。
3. `Hello 面板`（Hello パネル）を押してパネルを開きます。`Panel ready` と表示されます。
4. プラグイン一覧に戻り、`打聲招呼`（あいさつする）を押します。パネルにコマンドの文字が表示されます。

## 次に読むもの

- [基本概念](concepts.ja.md)：何がどこで動き、ユーザーが何に同意するか。
- [操作ガイド](guides.ja.md)：Git の履歴を読む、カードを共有する、React を使う。
- [トラブルシューティング](troubleshooting.ja.md)：上の手順がうまくいかないとき。
