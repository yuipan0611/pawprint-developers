# GitGraph 0.1.0

**繁體中文** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[開發者首頁](../../README.md) · [安裝包](../../packages/pawprint.gitgraph.paw) · [權限說明](../../docs/permissions.md)

Pawprint Desktop 首個官方外掛。用公開 SDK 的原生 DOM 範本製作，從一般的「安裝套件」入口載入。宿主不預裝 GitGraph，使用者可取消、停用及移除。這是未簽章的本機預覽版。

## 安裝與使用

1. 在 Pawprint Desktop 0.2.0 或 0.3.0 上方按「選取 Git 資料夾」，選一個可信且含完整 `.git` 目錄的本機專案。預覽版在 macOS 使用 `/usr/bin/git`。暫不支援裸庫、淺層複製、連結工作樹、外部物件庫或引用其他設定檔的儲存庫。
2. 在「外掛」按「安裝套件」，選取 `pawprint.gitgraph.paw`。核對來源、版本、目前工作區、資料夾及兩項權限。來源未驗證時只安裝已自行核對的套件。
3. 按「確認並啟用」再按「開啟 GitGraph」。用選單切換分支或標籤，點貓掌標示路徑。按提交列可看完整訊息、SHA、父提交與檔名。合併提交以第一父提交為基準。點底部按鈕續讀，每頁最多 50 筆。
4. 歷史異動時按「重新載入」。更換資料夾、切換工作區或重啟後，重新核對並授權。返回「外掛清單」可停用或移除。

[宣告](manifest.json)要求 `workspace.active` 與 `git.history.read`。外掛只拿到工作區名稱、資料夾名稱、短期代號和唯讀歷史。提交訊息和相對檔名可能含私人資訊。外掛不取得工作檔內容、不上傳、不執行 Git 指令。

### 建立合成測試儲存庫

可在尚無 `pawprint-git-demo` 的上層目錄執行下列指令，再於 Desktop 選取新建的資料夾。示範作者只套用到這兩筆本機提交。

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

## 獨立建置

保留開發包的目錄結構，進入 `examples/gitgraph`。SDK 由 [sdk 目錄](../../sdk/README.md)提供。使用 Node.js 22.18 以上與 npm 執行下列指令。第一次需下載鎖檔中的開發工具。

```sh
npm ci --ignore-scripts
npm ls --depth=0
npm run build
```

[開發相依](package.json)只有 `@pawprint/plugin-sdk` 1.2.0 與 TypeScript 5.9.3。SDK 的打包工具使用 esbuild。專案不依賴宿主原始碼或執行期套件。`build` 依序檢查型別、執行 `pawplugin pack` 與 `pawplugin check pawprint.gitgraph.paw`。開發時可用 `npm run dev` 搭配 Desktop 的開發資料夾模式。

鎖檔保留兩種已核對的 SDK 壓縮檔摘要。Node.js 22.23.5 搭配 npm 10.9.9 和 Node.js 24.18.0 搭配 npm 11.16.0 的壓縮結果不同，解壓後的 tar 資料完全相同。若自行重打包得到其他摘要，先核對來源和內容。

參考 [Git 唯讀契約](../../docs/sdk-guide.md#本機-git-唯讀能力)和[驗收步驟](../../docs/testing.md)。

## 來源與授權

[版面計算](src/graph.ts)與 [SVG 貓掌繪製](src/draw.ts)改編自 [Pawprint GitGraph v0.1.1](https://github.com/yuipan0611/pawprint-git-graph/tree/c3341f50e64c7ea42df5581771958e30c4ed7a8a/editor)，保留 [MIT 授權](LICENSE)及套件內的授權聲明。改用本地圖形型別，移除原有通訊相依。[資料取得、生命週期與互動](src/main.tsx)使用 Desktop SDK。[側欄](src/panel.html)自帶樣式。

固定版本、權限檢查器與 Desktop 預覽申請見[作者工具](../../docs/author-tooling.md)。
