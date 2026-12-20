# 作者工具與獨立驗收 · 開發包 1.2.1

**繁體中文** · [English](author-tooling.en.md) · [简体中文](author-tooling.zh-CN.md) · [日本語](author-tooling.ja.md)

[開發者首頁](../README.md) · [SDK 指南](sdk-guide.md) · [卡片契約](card-contract.md)

## 取得固定版本與環境

開發包 1.2.1 使用原版 SDK 1.2.0、Host API 1.2.0，新增文件與作者工具。本機需要 Node.js **22.18 或更新版本**及 npm，建議使用 Node.js 24。首度安裝仍需 npm 套件來源。取得一份版本固定的開發包，避免混用其他同名 ZIP。

1. 到 [1.2.1 預覽發行](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1) 下載 `pawprint-developers-1.2.1.zip` 及相應 `.sha256`；或 clone 後 checkout 標籤 `v1.2.1`。
2. 在 ZIP 所在目錄執行 `shasum -a 256 -c pawprint-developers-1.2.1.zip.sha256`。解壓後進入開發包根目錄執行 `shasum -a 256 -c checksums.sha256`。Windows PowerShell 可用 `Get-FileHash -Algorithm SHA256 <file>` 並逐項比對。摘要用於完整性，發布者身分仍須自行核對。
3. 保留開發包版本、SDK 摘要和 `package-lock.json`。內容改動時使用新的開發包版本與 ZIP 檔名；SDK 壓縮檔只有 SDK 內容變更才升版。一個發行版本的 ZIP 與摘要發出後應固定，GitHub 的 Code → Download ZIP 是目前分支快照，可能變動。

本開發包允許在未安裝 Desktop 的環境完成編寫、型別檢查、打包、驗包及替身測試。完整桌面驗收需要相容且已驗明來源的 Desktop 0.3.0（或支援 Host API 1.2.0 的相容版）、以及支援 `cardApi: 1` 的隔離團隊主白板。現階段未提供公開 Desktop 安裝檔或自動開通的測試團隊。

在 [開發者預覽申請](https://github.com/yuipan0611/pawprint-developers/issues/new?template=desktop-preview.md) 填寫作業系統、CPU 架構、開發包／SDK 版本、外掛 ID 與需要的能力。維護者確認相容性、提供所需固定版安裝包、SHA-256 與隔離測試團隊的取得方式。公開 issue 只提供合成範例與上述資料，實際邀請、團隊網址及登入資訊需另外交付。等待測試環境時可先完成本機工作，真實宿主驗收標記待驗。

## 從零開始並檢查 manifest

```sh
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

改用 React 時把 `dom` 換成 `react`。建立工具會複製 SDK、鎖檔、型別設定、[能力檢查器](../tools/check-author.ts)及[測試工具](../testing/)。將新專案移到其他位置仍可獨立建置。`npm run check` 先執行 `tsc --noEmit` 再檢查 Pawprint 能力；`npm run build` 接著執行 `pawplugin pack` 與 `pawplugin check`。SDK CLI 的 `build`／`pack` 使用 esbuild，並不進行 TypeScript 型別檢查；`check` 驗的是宣告結構、資產、相容於當前 Host API 的範圍及摘要。它不核對已知權限名稱、能力引入版本或相依能力。使用額外的公開檢查器後才可偵測 `selection.raed` 和 `^1.0.0` 搭配團隊卡片等錯誤。

| 能力 | 最早 Host API | 相依能力 |
|---|---|---|
| `workspace.active` | 1.0.0 | — |
| `git.history.read` | 1.1.0 | `workspace.active` |
| `selection.read` | 1.2.0 | — |
| `card.propose` | 1.2.0 | `selection.read` |

依最早使用的能力設置 manifest 的最低相容版。若某項為必要權限，其相依能力也需列為必要；若為選用，需同時宣告並在程式中檢查有效權限。此為 Pawprint 1.2 作者檢查器的規則；通過仍需宿主實際驗收。

手動初始化或既有專案需安裝 TypeScript 5.9.3（React 另需 React 19.3.1、React DOM 19.3.1 和對應 19.3 版型別），複製[型別設定](../templates/dom/tsconfig.json)或 [React 設定](../templates/react/tsconfig.json)。在專案目錄執行 `npx --no-install tsc --noEmit`、`node /path/to/pawprint-developers/tools/check-author.ts manifest.json`、`npx --no-install pawplugin pack`、`npx --no-install pawplugin check my.hello.paw`。將路徑與 `.paw` 檔名換為實際值，也可將檢查器複製到專案。`node tools/check-author.ts my.hello.paw` 可核對包內宣告。請以 `npx --no-install` 或 npm scripts 使用隨包 CLI，避免抓取不同的同名套件。

## 面板與 manifest

| 項目 | 目前契約 |
|---|---|
| 進入點 | SDK CLI 固定從 `src/main.tsx` 建置單一 bundle 到 `manifest.entry`（例如 `dist/main.js`），不是由自訂來源檔名決定。可在入口 import 自己的模組。 |
| HTML | `contributes.panels[].page` 必須是 `dist/名稱.html`，CLI 複製 `src/名稱.html`；可有 1–12 個側欄，`commands` 可為空陣列、最多 12 個。ID 不可重複（跨兩組），標題最多 72 UTF-16 單位。 |
| 文件環境 | 面板 HTML 作為片段由宿主產生 UTF-8 文件，再載入打包後的 ES module。提供 `<div id="root"></div>`。樣式可寫在片段的 `<style>` 或元素內，JS 由 bundle 提供，勿加入 inline script、額外 script 或外部樣式。 |
| 執行與隔離 | DOM、React 文字及 data URI 圖像可用。預覽版側欄寬約 360 CSS px，高度隨視窗。請以 320–360 px 和不同高度測試、讓內容可捲動。宿主沒有公開深色主題事件或顏色契約，請自帶可讀樣式。 |
| 限制 | 無 Node、宿主 DOM、外部網路、任意本機檔案、外部程式、iframe／worker 或瀏覽器權限。禁止導覽、開新窗、表單送出與 `alert`／`confirm`／`prompt`。使用面板內按鈕和 DOM 控件，避免預設提交。獨立記憶體工作階段，不能依賴重啟後儲存。 |
| 生命週期 | `activate` 須於約 5 秒內完成並註冊指令，慢操作由後續使用者互動觸發。`deactivate` 最多 300 毫秒作清理。返回外掛清單可保留面板，關閉、停用、換區、重載會終止原通道。 |

檔案為 UTF-8，manifest 上限 32 KiB，完整 `.paw` 封裝最多 4 MiB。資產需符合 `dist/[a-zA-Z0-9_-]+.js` 或 `.html`（相對路徑長度少於 120 字元），不接受任意資產路徑。指令可透過 `ctx.onCommand` 註冊，重複註冊同一 ID 會拋錯。不使用 Hello 指令的團隊卡外掛應在 `manifest.json` 設 `"commands": []` 並移除相應 handler。詳見[卡片契約](card-contract.md)。

## 使用真 SDK 的合成測試

開發包所附 `testing/` 已可離線運行（相依裝好後）。[mock-host.ts](../testing/mock-host.ts) 提供模擬單張卡授權、重讀、提出預覽、確認／取消、版本衝突、逾時及撤權的控制器。它只使用合成資料；`history`、`commit` 等 Git 功能未模擬。`allowCard` 需由測試自行提供同一外掛、schema 1 的有效資料。實際宿主會執行相容卡片和身分檢查。`preview`、`confirm()`、`publications` 等屬測試控制器，可寫斷言，不能在生產外掛呼叫。故障注入是立即回覆指定錯誤，用來測處理邏輯，並非模擬所有競態或服務不確定結果。

[author-support.test.ts](../testing/author-support.test.ts) 示範如何在 Node `EventTarget` 安裝替身到 `window.extension`，載入真的 `definePlugin`，測試 `ctx.selection.read()` 與 `ctx.card.propose()`。這是**僅供測試**的接頭；外掛正式邏輯只使用公開 SDK 的 `ctx`，不要探查或呼叫 `window.extension`。若需要 DOM／React 元件測試，使用自己選擇的 DOM 測試工具對同一接頭掛載面板；需另實測 Desktop 的隔離政策及視覺。

執行 `npm test` 會跑能力檢查、格式邊界、讀取與取消、衝突、逾時、更新及停止的範例測試。擴充它以測自己的編輯器、錯誤訊息和草稿恢復。包含 `isCardPayload()` 與 `noteLines()` 的[卡片驗證器](../testing/card-payload.ts)可直接匯入自己的 `src`。SDK 型別由 `@pawprint/plugin-sdk` 匯入；測試時仍使用原始 SDK 壓縮檔。

## 真實 Desktop 與兩台裝置的驗收

<a id="team-card-flow"></a>

```mermaid
sequenceDiagram
    actor U as 使用者
    participant D as Pawprint Desktop
    participant P as 外掛面板
    participant B as 團隊白板
    U->>D: 選取一張卡並授權
    P->>D: selection.read()
    D-->>P: 交付選取內容與票券
    P->>D: card.propose()
    D-->>P: pending
    D->>U: 顯示待確認預覽
    alt 取消
        U->>D: 取消
        D->>D: 捨棄草稿，不寫入
    else 確認分享
        U->>D: 確認分享
        D->>B: 核對權限與來源版本
        B-->>D: 允許時寫入，否則回報失敗
    end
```

`pending` 只表示草稿已送到 Desktop。確認分享後，請另一位組員在網頁重開白板，核對只有一張卡、文字正確。

測試者 A 使用固定版 Desktop、本開發包製作的自訂外掛；測試者 B 在另一台裝置使用 Web，兩人登入不同的合成測試帳號並加入同一支援 `cardApi: 1` 的團隊，B 全程不安裝外掛。若環境缺失，保留本機建置和替身測試結果，以下項目標為待驗。

| 操作 | 預期行為 |
|---|---|
| 安裝、拒授權、重新授權；準備兩張便貼，只允許其中一張 | 沒有權限無法讀取，未選便貼文字不進面板或分享預覽。 |
| 測空白、超長、換行文字及無效 payload | 保留原文並提示修改。宿主拒絕無效 payload。 |
| 提案、取消、重新選取授權；B 修改來源後 A 確認 | 取消不新增卡，過期來源不能覆寫。處理通用錯誤，重新讀取再預覽。 |
| A 提案，待確認時重送／切區／斷線，另測逾時 | 單一待確認草稿；結果未知時在主畫面查核白板或重試原操作。不得靠新提案解決不明結果。 |
| A 確認一次，B 核對全數文字靜態預覽，拖曳、儲存、重開 | 一張新外掛卡，位置改變但文字與外掛資料保留。 |
| A 停用、移除、重新安裝並授權，在相容原卡上改內容 | B 看到同一張卡更新、位置保留。未知 schema 或其他外掛卡不可編輯。 |

請保存開發包版本與摘要、SDK／Desktop／`.paw` 摘要、Node/npm 版本、外掛 ID/版本、測試日期、各情境結果及最小重現步驟；區分本機格式／替身測試、真實宿主、雙實機和正式服務登入。可以在本機比較 B 的合成白板匯出，核對卡片 ID、位置、版本及外掛物件是否符合預期。勿上傳匯出原檔、帳號、網址、憑證或私人資料。先前宿主團隊測試使用同機兩個合成帳號，真人外部作者及雙實機仍需各自驗證。
