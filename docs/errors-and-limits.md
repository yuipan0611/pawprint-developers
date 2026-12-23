# 錯誤與上限

**繁體中文** · [English](errors-and-limits.en.md) · [简体中文](errors-and-limits.zh-CN.md) · [日本語](errors-and-limits.ja.md)

[開發者首頁](../README.md) · [API 參考](api-reference.md) · [排錯](troubleshooting.md)

所有錯誤代碼和數值上限都集中在這頁。

## 錯誤代碼

`ctx` 的呼叫失敗時會以 `Error` 拒絕，`message` 是下列代碼之一。以後的版本可能增加代碼，所以一定要處理不認識的值。

```ts
try {
  await ctx.workspace();
} catch (error) {
  const code = error instanceof Error ? error.message : 'failed';
  status.textContent = code === 'denied' ? 'Permission missing' : 'Try again (' + code + ')';
}
```

### 共通代碼

| 代碼 | 原因 | 怎麼處理 |
|---|---|---|
| `denied` | 沒拿到權限，或面板已經停止 | 關閉該功能。呼叫前先用 `ctx.has()` 檢查。 |
| `invalid` | 參數格式不對、訊息太大，或卡片文字違反規則 | 修正輸入。同樣的呼叫再試也會失敗。 |
| `failed` | Desktop 做不到。以卡片來說：沒有允許的卡片、卡片已變更、票券不對、已有草稿在等待，或團隊服務拒絕。 | 保留使用者的文字，請對方看主畫面並重新允許卡片。 |
| `timeout` | 2.5 秒內沒有回應，結果不明。 | 讀取可以提供重試。`propose` 要先請使用者看主畫面。 |
| `cancelled` | 呼叫途中授權結束 | 清掉舊資料，面板即將停止。 |
| `busy` | 同時超過 8 個呼叫 | 等前面的呼叫完成。不要每一列各發一個呼叫。 |
| `version` | SDK 和 Desktop 的版本對不上 | 改用[相容性表](permissions.md#相容性)裡的 Desktop 版本。 |

### Git 代碼

只有 `ctx.git` 的方法會用到，另外也可能出現共通代碼。

| 代碼 | 原因 | 怎麼處理 |
|---|---|---|
| `no_workspace` | 還沒選 Git 資料夾 | 請使用者按 `選取 Git 資料夾`。 |
| `not_git` | 資料夾不是[支援的儲存庫](api-reference.md#支援的儲存庫) | 請使用者改選一般、完整複製的根目錄。 |
| `empty` | 儲存庫沒有任何提交 | 顯示空白狀態。 |
| `workspace_changed` | 資料夾被換掉，或 `git.workspace` 的值是舊的 | 清掉舊資料，重新呼叫 `ctx.workspace()`。 |
| `history_changed` | 讀第一頁之後，分支、標籤或 `HEAD` 移動了 | 清掉舊的列，從第一頁重讀。 |
| `invalid_cursor` | 游標不存在、太舊，或搭配了不同的 `ref` 或 `limit` | 從第一頁重讀。 |
| `unknown_ref` | 沒有這個分支或標籤 | 從 `HistoryPage.refs` 選名稱。 |
| `unknown_commit` | 這個面板沒有載入過那筆提交 | 先載入包含它的歷史頁。 |
| `too_large` | 通常是儲存庫的本機分支、遠端追蹤分支和標籤太多。每次讀取都會先列出全部，所以改 `ref` 或 `limit` 沒有用。少數情況是單一提交的訊息或檔案清單太大。 | 外掛無法繞過。請使用者減少本機的分支和標籤，或改選其他儲存庫。如果只有 `ctx.git.commit` 失敗，就略過那個提交的細節。 |
| `unavailable` | 找不到 Git、執行超過 2.2 秒，或結果不如預期 | 提供重試。 |

### 立即丟出的錯誤

| 訊息 | 原因 | 怎麼處理 |
|---|---|---|
| `Duplicate command handler` | 用同一個 ID 呼叫了兩次 `ctx.onCommand` | 只登記一次，或先呼叫 `dispose()`。 |

## 面板停止代碼

面板因問題停止時，外掛清單會顯示 `外掛已停止` 和下列其中一個代碼。使用者可以重新打開面板。

| 停止代碼 | 原因 |
|---|---|
| `activation_failed` | `activate` 失敗，或呼叫 `definePlugin` 之後的任何時候出現沒接住的錯誤、沒處理的拒絕 |
| `startup_timeout` | `activate` 沒有在 5 秒內完成，或程式在呼叫 `definePlugin` 之前就出錯 |
| `unresponsive` | 程式卡住頁面約 4 秒，例如跑很長的迴圈 |
| `crashed` | 頁面的處理程序結束，例如記憶體不足 |
| `load_failed` | 頁面載入失敗 |
| `isolation_lost` | 沙盒無法維持 |
| `closed` | 頁面意外消失 |

## 上限

這些數字適用於 SDK 1.2.0 和 Host API 1.2.0。「字元」指 JavaScript 的 `length`。

### 套件與宣告檔

| 項目 | 上限 |
|---|---|
| `.paw` 檔 | 4 MiB |
| `manifest.json` | 32 KiB |
| 面板 | 1 到 12 個 |
| 指令 | 0 到 12 個 |
| 指令或面板的標題 | 72 個字元 |
| 任何 ID 或權限名稱 | 80 個字元 |
| 一份清單裡的權限 | 24 項 |
| 資產路徑 | 119 個字元 |
| `version` 的每個數字 | 999999 |
| 一個 Desktop 安裝的外掛 | 12 個 |

### 面板與呼叫

| 項目 | 上限 |
|---|---|
| `activate` 的時間 | 5 秒 |
| `deactivate` 的時間 | 300 ms |
| 一次呼叫的時間 | 2.5 秒 |
| 同時進行的呼叫 | 每個面板 8 個 |
| 請求大小 | JSON 16 KiB |
| 回覆大小 | JSON 16 KiB，`ctx.git` 是 256 KiB |
| 等待 `activate` 的指令 | 16 個，之後的會丟掉。 |
| 面板寬度 | 360 CSS 像素 |

### Git

| 項目 | 上限 |
|---|---|
| 每頁提交 | 1 到 50 筆 |
| 分支和標籤 | 1,024 個，且 JSON 不超過 128 KiB |
| 仍有效的游標 | 每個面板最近 256 個 |
| 每個提交頁的訊息文字 | 8,192 個字元 |
| 每個提交頁的檔案 | 100 個，且 JSON 不超過 96,000 位元組 |
| 作者名稱 | 超過 120 個字元會截斷 |
| 主旨 | 超過 260 個字元會截斷 |
| 單次 Git 指令的輸出 | 4 MiB |
| 單次 Git 指令的時間 | 2.2 秒 |
| `.git` 裡的項目 | 250,000 個 |
| Git 設定檔 | 1 MiB |

### 團隊卡片

| 項目 | 上限 |
|---|---|
| 等待中的草稿 | 1 份 |
| 標題 | 1 到 80 個字元 |
| 行數 | 1 到 12 行 |
| 每行 | 1 到 160 個字元 |
| 來源便利貼 | 寫成 JSON 字串後 8,000 位元組 |
