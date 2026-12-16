# Pawprint 外掛開發者指南

**SDK 1.2.0** · Host API 1.2.0 · Pawprint Desktop 0.3.0 · 2026-12-16 本機預覽

這份開發包可獨立使用。用 Node.js 24 與 npm 建置外掛，第一次安裝相依套件需連上 npm。要在桌面操作外掛，請另備相容的 Pawprint Desktop。開發包不含主程式或登入資料。

| 想做的事 | 從這裡開始 |
|---|---|
| 直接安裝現成外掛 | [GitGraph](examples/gitgraph/README.md) · [任務清單](examples/field-tasks/README.md) · [兩個安裝包](packages/) |
| 建立第一個外掛 | [原生 DOM](templates/dom/README.md) · [React](templates/react/README.md) |
| 在既有專案使用 SDK | [SDK 壓縮檔](sdk/pawprint-plugin-sdk-1.2.0.tgz) · [安裝與型別](sdk/README.md) |
| 查詢開發介面 | [生命週期與 API](docs/sdk-guide.md#api) · [Git 歷史](docs/sdk-guide.md#本機-git-唯讀能力) · [團隊卡片](docs/sdk-guide.md#團隊文字卡片) |
| 測試與交付 | [版本與權限](docs/permissions.md) · [安裝、驗證與排錯](docs/testing.md) · [檔案摘要](checksums.sha256) |

## 做出第一個外掛

在解壓後的 `pawprint-developers` 根目錄開啟終端機，執行下列指令。`my.hello` 是你的外掛識別碼，請換成自己的名稱。要用 React，把第一行的 `dom` 換成 `react`。

```sh
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
```

建置完成會看到 `my.hello.paw`。到 Desktop 的「外掛 → 安裝套件」選取它，核對來源與權限後啟用，按「打聲招呼」。面板會顯示 `Hello from a command`。想製作自己的介面，從 `src/main.tsx` 和 `src/panel.html` 開始。

建立工具會把 SDK、專案鎖檔和範本一起放進新目錄。你可以把整個新專案移到其他地方，再獨立開發。保留專案內的 `.tgz` 檔。已存在的同名目錄會原樣保留。要直接在其他位置建立專案，先切到目標上層目錄，再用完整路徑呼叫 `tools/create.ts`。

## 從範例學習

- **GitGraph** 示範如何取得使用者授權的唯讀 Git 歷史、切換分支及顯示提交詳情。看[主程式](examples/gitgraph/src/main.tsx)與[權限宣告](examples/gitgraph/manifest.json)。
- **任務清單** 示範如何讀取一張已授權的團隊便貼、提出可確認的草稿，並讓未安裝者在 Web 上看到靜態預覽。看[主程式](examples/field-tasks/src/main.tsx)與[權限宣告](examples/field-tasks/manifest.json)。

範本與範例使用 `../../sdk/` 的相對路徑。若要交給另一位開發者，請提供整份開發包。若只需安裝，請提供 `packages/` 中對應的 `.paw`。兩個安裝包均屬未簽章預覽版。

## 一次檢查四個專案

在開發包根目錄執行 `npm run verify`。工具會比對 SDK 與安裝包摘要，並在臨時目錄依序執行四個專案的相依安裝、型別檢查、打包與驗包。兩個範例會再比對隨附的 `.paw`。這個步驟不會啟動 Desktop。詳見[測試範圍](docs/testing.md)。
