# Pawprint 外掛開發者指南

**繁體中文** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

**[下載小組起始包 ZIP](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip)**　·　[檔案校驗碼](starters/pawprint-team-starter-sdk-1.2.0.zip.sha256)　·　[Windows 測試紀錄](https://github.com/yuipan0611/pawprint-developers/actions/workflows/team-starter.yml)

用 TypeScript 寫 Pawprint Desktop 的側欄面板和指令。從小組起始包開始，在自己的電腦上就能完成第一次建置和模擬測試。

## 在 Windows 做出第一個外掛

安裝 [Node.js 24](https://nodejs.org/en/download)，解壓縮 ZIP，在 `team.hello` 資料夾開啟命令提示字元。第一次安裝需連到 npm。

```bat
npm.cmd ci --ignore-scripts
npm.cmd run build
npm.cmd test
```

**成功時會看到** `team.hello.paw` 和 4 項測試通過。修改 `src/main.tsx` 後，重跑最後兩行。macOS 請把 `npm.cmd` 換成 `npm`。

## 外掛如何連到白板？

```mermaid
flowchart LR
    P["外掛面板"] --> S["Plugin SDK"]
    S -.->|本機測試| M["模擬桌面程式"]
    S -->|安裝 .paw| D["Pawprint Desktop"]
    D -->|本人確認分享| B["團隊白板"]
    classDef local fill:#e6f4ef,stroke:#35846c,color:#113e32
    classDef live fill:#e8f0fc,stroke:#4675ab,color:#163557
    classDef stub fill:#fff2d9,stroke:#b77916,color:#613d0c
    class P,S local
    class D,B live
    class M stub
```

起始範例只顯示問候語。若要分享卡片，外掛先提出草稿，使用者在 Desktop 確認後才送到團隊白板。 [看分享流程圖](docs/author-tooling.md#team-card-flow)

**交給組員測試**　把 `.paw` 和測試結果交給有相容 Desktop 的組員。安裝、授權與分享要在實際程式中確認。

## 完整開發包與參考資料

小組起始包已內含 SDK、原生 DOM 範本及測試。要從零建立自己的專案或使用 React，請用下方的完整開發包。

| 想做的事 | 從這裡開始 |
|---|---|
| 直接安裝現成外掛 | [GitGraph](examples/gitgraph/README.md) · [任務清單](examples/field-tasks/README.md) · [安裝包](packages/) |
| 建立第一個外掛 | [原生 DOM 範本](templates/dom/README.md) · [React 範本](templates/react/README.md) |
| 在既有專案使用 SDK | [SDK 壓縮檔](sdk/pawprint-plugin-sdk-1.2.0.tgz) · [安裝與型別](sdk/README.md) |
| 查詢介面與能力 | [生命週期與 API](docs/sdk-guide.md#api) · [唯讀 Git](docs/sdk-guide.md#本機-git-唯讀能力) · [團隊文字卡片](docs/sdk-guide.md#團隊文字卡片) |
| 團隊卡片完整契約 | [API、票券、錯誤與資料格式](docs/card-contract.md) |
| 作者工具與真實宿主驗收 | [固定版下載、面板環境、能力檢查、測試替身及 Desktop 申請](docs/author-tooling.md) |
| 測試及交付 | [版本與權限](docs/permissions.md) · [安裝、驗證與排錯](docs/testing.md) · [SHA-256 摘要](checksums.sha256) |

<details>
<summary>展開完整開發包的安裝、建立專案與交付步驟</summary>

**開發包 1.2.1** · SDK 1.2.0 · Host API 1.2.0 · Pawprint Desktop 0.3.0 · 2026-12-19 開發包預覽

## 取得開發包

下載 [開發包 1.2.1 與 SHA-256](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1)，或以 Git checkout 固定標籤。請先依[完整性檢查](docs/author-tooling.md)核對 ZIP；只靠開發包即可建置與進行合成測試。

```sh
git clone --branch v1.2.1 https://github.com/yuipan0611/pawprint-developers.git
cd pawprint-developers
```

- **建置與驗證**需要 Node.js 22.18 或更新版本及 npm。開發包使用 Node.js 24.18.0 和 npm 11.16.0 製作。首次安裝建置相依需要連到 npm。
- **在桌面執行**需要另備相容的 Pawprint Desktop。本文以 0.3.0 預覽版為準。目前沒有公開安裝檔及自動開通的測試團隊，請從[預覽申請](docs/author-tooling.md)取得相容環境。
- **試用 GitGraph**需要一份至少有一筆提交的本機 Git 儲存庫，請參閱 [Git 目錄限制](examples/gitgraph/README.md#安裝與使用)。**試用任務清單的分享流程**需要支援文字卡片的團隊服務、可登入的帳號及團隊主白板。

## 做出第一個外掛

1. 在開發包根目錄建立新專案。`my.hello` 是外掛識別碼，可換成自己的 `publisher.name`。要使用 React，將第一行的 `dom` 改為 `react`，其餘步驟相同。

   ```sh
   node tools/create.ts dom my.hello
   cd my.hello
   npm ci --ignore-scripts
   npm run build
   npm test
   ```

2. 確認專案目錄產生 `my.hello.paw`。`npm run build` 會先做 TypeScript 型別及權限檢查，再打包及驗包。`npm test` 執行附帶的合成測試。
3. 在 Desktop 開啟「外掛 → 安裝套件」並選取該檔案。核對外掛 ID、來源、版本及權限後，按「確認並啟用」。
4. 開啟面板。原生 DOM 範本沒有取得選用權限時，會先顯示 `Panel ready`。回外掛清單按「打聲招呼」，面板應顯示 `Hello from a command`。

新專案已包含 SDK 的 `.tgz`、鎖檔和範本，可把整個資料夾移到其他位置並獨立建置。請把 `.tgz` 與 `package-lock.json` 一起保留。要直接在其他位置建立專案，先切到目標上層目錄，再以完整路徑執行開發包的 `tools/create.ts`。工具要求新目錄名稱可用，遇到同名目錄會結束。

### 修改面板並在桌面試跑

| 檔案 | 負責的內容 |
|---|---|
| `manifest.json` | 外掛 ID、版本、Host API 相容範圍、側欄、指令與權限 |
| `src/main.tsx` | 面板啟動、渲染、指令處理與關閉時的清理 |
| `src/panel.html` | 側欄 HTML 與容器，範本從 `#root` 掛載介面 |
| `package.json` | 建置、型別檢查、監看指令及相依版本 |

在新專案執行 `npm run dev`，等候首次建置完成。從「外掛 → 開發者模式」選取含 `manifest.json` 的專案目錄。修改程式或 HTML 後等候建置完成，再按「重新載入」及確認。若修改 manifest，先停止並重新執行 `npm run dev`，再從 Desktop 重新載入。開發資料夾與安裝套件若使用同一 ID，切換來源前先從外掛清單移除原項目。

## 安裝範例

1. 下載對應的 `.paw`，或使用本地開發包 `packages/` 中的同一檔案。兩者都是未簽章的本機預覽套件。可先比對 [SHA-256 紀錄](checksums.sha256)。
2. 選擇對應的使用流程，再從 Desktop 的「外掛 → 安裝套件」核對來源和權限。GitGraph 請先在 Desktop 選取本機 Git 根目錄。

| 範例 | 可用來學什麼 | 檔案 |
|---|---|---|
| [GitGraph](examples/gitgraph/README.md) | 從獲授權的本機儲存庫讀取唯讀歷史、分頁、切換分支及顯示提交詳情 | [安裝包](packages/pawprint.gitgraph.paw) · [主程式](examples/gitgraph/src/main.tsx) · [權限宣告](examples/gitgraph/manifest.json) |
| [任務清單](examples/field-tasks/README.md) | 讀取一張獲授權的便貼、提出草稿、讓使用者確認分享，以及在 Web 白板查看靜態預覽 | [安裝包](packages/studio.tasks.paw) · [主程式](examples/field-tasks/src/main.tsx) · [權限宣告](examples/field-tasks/manifest.json) |

直接建置 `templates/` 或 `examples/` 下的原始專案時，保留開發包目錄結構，這些專案透過 `../../sdk/` 讀取 SDK。

## 驗證及交付

在開發包根目錄執行 `npm run verify`。工具會比對三份檔案的 SHA-256，並在臨時目錄重建兩套範本和兩個範例，再逐位元組比對兩個範例的產物與附帶安裝包，重建兩個新專案並執行合成測試，以及建置最小卡片面板。請在原始開發包中執行這項比對。

交付自製外掛前，請在自己的專案執行 `npm run build` 和 `npm test`，再用乾淨的 Desktop 設定檔安裝產物。以合成資料驗證開啟、拒絕選用權限、停用、重新啟用及移除。可將驗過的 `.paw` 與檔案 SHA-256 交給可信的試用者。若要一起交付原始碼，附上鎖檔與相符的 SDK 壓縮檔。

建置驗證只涵蓋檔案及打包。桌面操作、團隊分享及先前驗收的環境請見 [安裝、驗證與排錯](docs/testing.md)。

</details>
