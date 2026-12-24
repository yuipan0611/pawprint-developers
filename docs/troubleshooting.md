# 排錯

**繁體中文** · [English](troubleshooting.en.md) · [简体中文](troubleshooting.zh-CN.md) · [日本語](troubleshooting.ja.md)

[開發者首頁](../README.md) · [錯誤與上限](errors-and-limits.md) · [宣告檔](manifest.md) · [測試](testing.md)

先找到你看到的現象，再試右邊的做法。`ctx` 呼叫的錯誤代碼有[專門一頁](errors-and-limits.md#錯誤代碼)。

## 安裝與建置

| 看到什麼 | 原因和做法 |
|---|---|
| PowerShell 說不能執行指令碼 | 把 `npm` 改打 `npm.cmd`，把 `npx` 改打 `npx.cmd`。 |
| `node tools/create.ts` 顯示 `Unknown file extension ".ts"` 或語法錯誤 | Node.js 太舊，請安裝 22.18 或更新版本。 |
| npm 顯示 `EINTEGRITY` | SDK 的 `.tgz` 被改過或重新打包。請用 [sdk](../sdk/README.md) 裡的原始檔。 |
| npm 找不到 `pawprint-plugin-sdk-1.2.0.tgz` | 範本和範例需要本儲存庫的資料夾結構。建立工具做的專案需要自己資料夾裡的 `.tgz`。 |
| 建立工具顯示 `同名檔案或資料夾已存在` | 已有同名的檔案或資料夾。請換 ID，或換上層資料夾。 |
| `Choose a new project folder.` | `pawplugin init` 需要沒有 `manifest.json`、`src` 和 `dist` 的資料夾。 |
| `ENOENT` 加上 `lstat 'dist'` | 還沒建置。請執行 `npm run build`。 |
| `ENOENT` 加上 `src/panel.html` | 宣告檔的某個 `page` 在 `src` 裡沒有對應的檔案。 |
| `Invalid` 後面接欄位名稱 | 見[宣告檢查的錯誤訊息](manifest.md#宣告檢查的錯誤訊息)。 |
| `Unknown Pawprint capability` | 權限名稱拼錯。見[權限清單](permissions.md#權限清單)。 |
| `requires hostApi` | 提高 `hostApi`。見[怎麼選](permissions.md#選擇-hostapi)。 |
| `npm test` 還是看到舊文字 | 測試讀的是建置後的套件。請先執行 `npm run build`。 |
| 新增的測試沒有執行，或出現 `TS5097` | 專案來自舊的起始專案 ZIP，或 1.2.1 以前的開發包。請看[要改的地方](testing.md#舊的起始專案和舊專案要改的地方)。 |

## 在 Desktop 安裝

| 看到什麼 | 原因和做法 |
|---|---|
| 套件被拒絕 | 檔案被手動改過、有不認識的必要權限，或 `hostApi` 對這版 Desktop 太新。請對檔案執行 `pawplugin check`。 |
| `Invalid source mismatch`，或外掛 ID 已安裝 | 一個 ID 只能有一個來源，檔案路徑不同也算不同來源。請用新檔案覆蓋原本的檔案再安裝，或先移除已安裝的外掛。 |
| `Invalid installation limit`，不能再安裝更多外掛 | Desktop 最多裝 12 個。請移除一個。 |
| 看不到外掛清單 | Desktop 顯示 `私人筆記` 時會隱藏外掛。請切換到 `白板`。 |
| 重開程式或換資料夾後外掛被停用 | 讀 Git 的外掛本來就會這樣，請重新同意。 |

## 面板問題

| 看到什麼 | 原因和做法 |
|---|---|
| 面板空白 | 確認 `src/panel.html` 有 `root` 元素，而且 `activate` 真的畫了東西。 |
| `外掛已停止` 和一個代碼 | 見[面板停止代碼](errors-and-limits.md#面板停止代碼)。 |
| 按一下面板就停止 | 處理函式丟出錯誤。請用 `try`/`catch` 包住每個 `await`。 |
| 指令沒有反應 | `ctx.onCommand` 的 ID 和宣告檔不同，或處理函式不在第一個面板。 |
| `fetch`、遠端圖片或網頁字型失敗 | 沙盒沒有網路。圖片請用 `data:` 網址打包進去。字型檔一律被擋，`data:` 字型也一樣，請用系統字型。 |
| 存好的設定不見了 | 沒有持久儲存。外掛要設計成每次重新開始。 |
| `alert` 或表單沒反應 | 沙盒兩個都擋。請在面板顯示文字，按鈕用 `type="button"`。 |
| 看不到修改 | 開發者模式要等建置完成，再按 `重新載入` 並同意。 |
| 看不到宣告檔的修改 | 重新啟動 `npm run dev`，再到 Desktop 重新載入。 |
| `onWorkspaceChanged` 從來不執行 | 目前的 Desktop 不會送出這個事件。工作區改變時面板會停止。 |

## Git

| 看到什麼 | 原因和做法 |
|---|---|
| `ctx.workspace()` 沒有 `git` | 沒有拿到 `git.history.read`。 |
| `no_workspace` | 使用者還沒按 `選取 Git 資料夾`。 |
| `not_git` | 請選根目錄。不支援淺層或部分複製、工作樹和子模組資料夾。請用 `git clone` 做一般複製。 |
| 一直出現 `history_changed` | 有程式不斷新增提交或抓取更新，請等它完成。 |
| `too_large` | 儲存庫的分支和標籤合計超過 1,024 個，或清單超過 128 KiB。一次讀一個分支也沒有用。請減少本機的分支、遠端追蹤分支和標籤，或改選其他儲存庫。 |

## 團隊卡片

| 看到什麼 | 原因和做法 |
|---|---|
| 打不開團隊白板 | 請用結尾是 `/teams/<team-id>/board` 的完整網址，開頭必須是 `https://`。 |
| 沒有列出卡片 | 確認帳號屬於該團隊、登入視窗還開著，而且白板上有[可以讀的卡片](card-contract.md#哪些卡片可以讀)。 |
| `read` 得到 `failed` | 沒有允許的卡片，或卡片已變更。請重新允許。 |
| `propose` 得到 `invalid` | 文字違反[規則](card-contract.md#文字規則)。常見原因是某行太長或含有網址。 |
| `propose` 得到 `failed` | 已有草稿在等待，或票券過期。請看主畫面。 |
| 草稿不見了 | 使用者離開了面板。請重新允許卡片並再次提案。 |
| 同一張卡出現兩份 | 同一張便利貼確認了兩份草稿。要修改請選外掛卡片。 |
| 組員不能修改卡片 | 網頁白板只顯示文字。修改需要 Desktop 和你的外掛。 |

## 還是解決不了

請開一個 [issue](https://github.com/yuipan0611/pawprint-developers/issues)。附上開發包版本、SDK 版本、作業系統、`node --version` 的結果、完整訊息，以及能重現問題的最小範例。issue 是公開的，不要放個人資料、金鑰、團隊網址或真實白板內容。
