# Pawprint 外掛 SDK 1.2

**繁體中文** · [English](sdk-guide.en.md) · [简体中文](sdk-guide.zh-CN.md) · [日本語](sdk-guide.ja.md)

[開發者首頁](../README.md) · [權限與相容性](permissions.md) · [安裝與測試](testing.md) · [作者工具與驗收](author-tooling.md) · [團隊卡片契約](card-contract.md)

準備 Node.js 22.18 或更新版本及 [SDK 1.2.0 壓縮檔](../sdk/pawprint-plugin-sdk-1.2.0.tgz)。桌面操作以 Pawprint Desktop 0.3.0 為準。此版用本機檔案分發。下列兩個範例各用一個空目錄，先複製 SDK 壓縮檔，再執行指令。若想直接使用附鎖檔及建置指令的範本，請用[開發包建立工具](../README.md#做出第一個外掛)。

## 原生 DOM

優先使用[開發包的建立工具](../README.md#做出第一個外掛)，會自動附型別設定及驗證工具。若只有 SDK 壓縮檔，在空目錄執行以下指令，並將 [DOM tsconfig.json](../templates/dom/tsconfig.json) 存到專案根目錄。

```sh
npm init -y
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz typescript@5.9.3
npx --no-install pawplugin init demo.hello dom
npx --no-install tsc --noEmit
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.hello.paw
```

依[作者工具指引](author-tooling.md)執行額外 manifest 能力檢查。在「外掛 → 開發者模式」選取含 `manifest.json` 的目錄；無授權顯示 `Panel ready`，同意選用權限才顯示工作區名稱。按「打聲招呼」測試指令。

## React

在另一個空目錄使用 SDK 壓縮檔及 [React tsconfig.json](../templates/react/tsconfig.json)。

```sh
npm init -y
npm install --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz react@19.3.1 react-dom@19.3.1
npm install --ignore-scripts --save-dev typescript@5.9.3 @types/react@19.3.3 @types/react-dom@19.3.0
npx --no-install pawplugin init demo.react react
npx --no-install tsc --noEmit
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.react.paw
```

React 範本只載入 `@pawprint/plugin-sdk/base`。已用最小測試接頭與 Pawprint 接頭驗證。其他產品的實際整合待驗。

## 修改與交付

- 修改 `src/main.tsx` 和 `src/panel.html`，用 `npx --no-install pawplugin dev` 監看來源。修改 manifest 後重新啟動建置工具。每次建置完成後在 Desktop 按「重新載入」，重新核對套件與授權。取消會繼續沿用舊快照。開發模式可以看最近的工作區請求結果與故障代碼。
- `npx --no-install pawplugin pack` 會重新建置並輸出 `<id>.paw`。`check` 不帶檔名時驗資料夾，帶檔名時驗封裝。將檔案交給使用者從「安裝套件」選取。同一 ID 變更來源前先移除舊版。發行前可另外核對 SHA-256 摘要，摘要本身無法證明作者身分。
- `.paw` 是上限 4 MiB 的 UTF-8 JSON，包含 manifest、files 與 digest。每個外掛只有一個 `dist/*.js` 入口與 1 至 12 個側欄 HTML，檔名限英數、底線及連字號。JS 相依需全部打包，樣式放在 HTML 或程式內。外部網路、安裝腳本、任意檔案與終端均未開放。不要將金鑰放入前端套件。

## API

`definePlugin({ activate, deactivate })` 會在開啟面板時呼叫 `activate(ctx)`。指令從第一個面板進入。每個外掛同時保留一個面板。「外掛清單」保留執行狀態，「關閉面板」會收回通道。停用、切換工作區或移除會撤銷存取。`deactivate` 最多有 300 毫秒可清理，請隨時準備處理非預期結束。

| 介面 | 行為 |
|---|---|
| `ctx.has(key)` | 回傳啟用時授予的能力。後續請求仍可能因撤權失敗。 |
| `ctx.onCommand(id, fn)` | 接收已宣告的指令。呼叫回傳物件的 `dispose()` 解除綁定。 |
| `ctx.onEvent(key, fn)` | 訂閱產品接頭允許的事件。可個別解除。 |
| `@pawprint/plugin-sdk` 的 `ctx.workspace()` | 須申請 `workspace.active`，預設回傳 `{name}`，獲准讀取 Git 時另含 `git`。拒絕或撤權時請處理 rejected Promise。 |
| `ctx.onWorkspaceChanged(fn)` | 工作區名稱變更的重查提示。預覽版兩個本機工作區的名稱固定，切換會終止舊面板，須重新授權。 |

以 `publisher.name` 作為外掛 ID，名稱使用小寫英數、連字號、點分段，每段首字須為字母。`hostApi` 接受精確版號或 `^1.0.0` 形式的穩定相容版。必要能力放 `permissions`，可降級的能力放 `optionalPermissions`。未簽章私人套件只供可信來源試用。

## 本機 Git 唯讀能力

在 manifest 使用 `"hostApi": "^1.1.0"`，同時申請 `workspace.active` 和 `git.history.read`。使用者在 Desktop 選取 Git 根目錄，再完成啟用。更換目錄、工作區或重新啟動須重新確認。只傳資料夾顯示名稱與此次啟用的短期代號，外掛無法傳入任何路徑或命令。

```ts
const active = await ctx.workspace();
if (active.git) {
  const { workspace } = active.git;
  const page = await ctx.git.history(workspace, null, null, 50);
  if (page.rows.length) {
    const detail = await ctx.git.commit(workspace, page.version, page.rows[0].sha);
  }
}
```

- `history(workspace, ref, cursor, limit)` 接受回傳的完整參照名稱，或以 null 合併本機分支、遠端追蹤參照、標籤及 HEAD。limit 為 1 至 50。用同一組參數與 `next` 續讀，時間欄位為 Unix 秒。版本、目標或授權不同時捨棄舊頁。
- `commit(workspace, version, sha, cursor)` 只收目前已載入的完整 SHA。以 `next` 接續拼合訊息及檔名，直到 null。合併提交以第一個父提交為基準，根提交與空樹比。檔案狀態 A、D、M、T 分別表示新增、刪除、修改與類型變更。更名以刪除和新增表示。無檔案內容。
- 錯誤由 Promise 拒絕，`Error.message` 採 [GitError](../sdk/types/git.ts) 或宿主錯誤碼。遇到 `history_changed`、`workspace_changed` 或 `cancelled` 時清除舊畫面並重新查詢或提示重新授權。空庫、未指定與不支援的目錄分別為 `empty`、`no_workspace`、`not_git`。
- 限本機可信的完整一般工作目錄。macOS 預覽版使用 `/usr/bin/git`，先前以 Git 2.54 驗證。排除連結工作樹、裸庫、淺層複製、metadata 連結、額外設定檔引用與外部物件庫。上限為 1,024 個參照、128 KiB 參照資料、250,000 筆中繼目錄項目、Git 單次輸出 4 MiB、每次回覆 256 KiB、每個面板最近 256 個游標。請依上限處理錯誤。未提供遠端操作或工作樹寫入。

## 團隊文字卡片

先閱讀[完整卡片契約](card-contract.md)，了解 ticket、`pending`、錯誤、來源版本、文字格式與取消後如何重試。使用開發包根目錄建立自己的 DOM 專案。

```sh
node tools/create.ts dom my.tasks
cd my.tasks
npm ci --ignore-scripts
```

在 `manifest.json` 更改以下欄位，保留原有 entry 及 panels，將 `contributes.commands` 設為 `[]` 並刪除 `optionalPermissions`。

```json
{
  "hostApi": "^1.2.0",
  "permissions": ["selection.read", "card.propose"]
}
```

將附帶的 [最小文字卡片面板](../testing/team-card-panel.tsx) 複製／覆蓋到新專案的 `src/main.tsx`，即 `cp testing/team-card-panel.tsx src/main.tsx`。它只使用 SDK 和公開卡片驗證器，可讀取授權便貼或自己的相容外掛卡，編輯文字、分行檢查 payload，在提案前重新核對來源並保留草稿。若發生未知結果會請使用者先檢查主畫面。執行下列命令。

```sh
npm run build
npm test
```

從「外掛 → 安裝套件」安裝 `my.tasks.paw`。Desktop 主畫面連接信任的團隊主白板網址（`https://你的主機/teams/團隊識別碼/board`，本機測試可使用 HTTP 回環位址），在獨立視窗登入並保持開啟。讀取團隊卡片，選一張再按「允許讀取這張卡」，在面板按 Load authorized card，檢查內容後按 Send draft for preview，到主畫面確認或取消。確認後在 Web 白板查看內容。讀取自己的相容原卡可更新；從便貼提案會新增卡。

[作者工具與測試](author-tooling.md)說明固定版下載、Desktop 預覽申請、面板限制、合成宿主及雙裝置驗收。
