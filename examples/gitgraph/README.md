# 範例：GitGraph

**繁體中文** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[開發者首頁](../../README.md) · [安裝包](../../packages/pawprint.gitgraph.paw) · [程式](src/main.tsx) · [宣告檔](manifest.json)

這個外掛把本機 Git 儲存庫的提交歷史畫成圖。可以用它學習[讀取 Git 歷史](../../docs/guides.md#讀取-git-歷史)。它的 ID 是 `pawprint.gitgraph`，版本 0.1.0。它沒有內建在 Desktop，安裝方式和其他外掛一樣。

## 值得看的地方

- 它需要兩個權限：`workspace.active` 和 `git.history.read`。
- 每次載入 50 筆提交，再用游標往下讀。
- 歷史或資料夾改變時，會清掉舊的列。
- 它拿不到檔案內容。不過提交訊息和檔名仍可能含有私人資訊。

## 在 Desktop 試用

> 需要 Pawprint Desktop。上次手動操作是在 Desktop 0.3.0，這一版文件沒有在程式裡實際操作。

1. 按 `選取 Git 資料夾`，選擇[支援的儲存庫](../../docs/api-reference.md#支援的儲存庫)的根目錄。
2. 在右側的外掛清單按 `安裝套件`，選擇 `pawprint.gitgraph.paw`。看不到清單時才按 `外掛`。核對資料夾和權限後按 `確認並啟用`。
3. 按 `開啟 GitGraph`。可以選分支、點貓掌標示路徑，或點一列看提交的詳情。
4. 有新提交之後，在面板按 `重新載入`。

### 建立測試用的儲存庫

請在還沒有 `pawprint-git-demo` 的資料夾執行。名稱和地址是假的，只用在這兩筆提交。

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

## 建置

SDK 從 `../../sdk` 讀取，所以要保留儲存庫的資料夾結構。請在 `examples/gitgraph` 執行。

```sh
npm ci --ignore-scripts
npm run build
```

會得到 `pawprint.gitgraph.paw`，和儲存庫裡的安裝包完全相同。

## 來源與授權

[版面計算](src/graph.ts)和[貓掌繪製](src/draw.ts)改編自 [Pawprint GitGraph v0.1.1](https://github.com/yuipan0611/pawprint-git-graph/tree/c3341f50e64c7ea42df5581771958e30c4ed7a8a/editor)。這個範例採用 [MIT 授權](LICENSE)，授權內容也包含在套件裡。
