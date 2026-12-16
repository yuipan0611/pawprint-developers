# Pawprint 外掛 SDK 1.2

**繁體中文** · [English](sdk-guide.en.md) · [简体中文](sdk-guide.zh-CN.md)

[開發者首頁](../README.md) · [權限與相容性](permissions.md) · [安裝與測試](testing.md)

準備 Node.js 22.18 或更新版本及 [SDK 1.2.0 壓縮檔](../sdk/pawprint-plugin-sdk-1.2.0.tgz)。桌面操作以 Pawprint Desktop 0.3.0 為準。此版用本機檔案分發。下列兩個範例各用一個空目錄，先複製 SDK 壓縮檔，再執行指令。若想直接使用附鎖檔及建置指令的範本，請用[開發包建立工具](../README.md#做出第一個外掛)。

## 原生 DOM

```sh
npm init -y
npm install --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz
npx --no-install pawplugin init demo.hello dom
npx --no-install pawplugin build
npx --no-install pawplugin check
```

在「外掛 → 開發者模式」選取含 `manifest.json` 的目錄，確認名稱、工作區與權限。無授權時示範面板顯示 `Panel ready`。同意選用權限後才顯示工作區名稱。按「打聲招呼」測試指令。

## React

```sh
npm init -y
npm install --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz react@19.3.1 react-dom@19.3.1
npm install --ignore-scripts --save-dev typescript@5.9.3 @types/react@19.3.3 @types/react-dom@19.3.0
npx --no-install pawplugin init demo.react react
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.react.paw
```

React 範本只載入 `@pawprint/plugin-sdk/base`。宿主只要支援相容的指令和面板就能載入這份建置。已用最小測試接頭與 Pawprint 接頭驗證，其他產品待實際整合。

## 修改與交付

- 修改 `src/main.tsx` 和 `src/panel.html`，用 `npx --no-install pawplugin dev` 監看來源。修改 manifest 後重新啟動建置工具。每次建置完成後在 Desktop 按「重新載入」，重新核對套件與授權。取消會繼續沿用舊快照。開發模式可以看最近的工作區請求結果與故障代碼。
- `npx --no-install pawplugin pack` 會重新建置並輸出 `<id>.paw`。`check` 不帶檔名時驗資料夾，帶檔名時驗封裝。將檔案交給使用者從「安裝套件」選取。同一 ID 變更來源前先移除舊版。發行前可另外核對 SHA-256 摘要，摘要本身無法證明作者身分。
- `.paw` 是上限 4 MiB 的 UTF-8 JSON，包含 manifest、files 與 digest。每個外掛只有一個 `dist/*.js` 入口與 1 至 12 個側欄 HTML，檔名限英數、底線及連字號。JS 相依需全部打包，樣式放在 HTML 或程式內。外部網路、安裝腳本、任意檔案與終端均未開放。不要將金鑰放入前端套件。

## API

`definePlugin({ activate, deactivate })` 會在開啟面板時呼叫 `activate(ctx)`。指令從第一個面板進入。每個外掛同時保留一個面板。「外掛清單」保留執行狀態，「關閉面板」會收回通道。停用、切換工作區或移除會撤銷存取。`deactivate` 最多有 300 毫秒可清理，請隨時準備處理非預期結束。

| 介面 | 行為 |
|---|---|
| `ctx.has(key)` | 同時具備宿主能力與授權才回傳 true。 |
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

適用於支援團隊卡片的 Desktop 0.3.0 和團隊服務。外掛只需此 SDK、開發者自己的程式和一般打包工具。從原生 DOM 範本開始，在 manifest 設定 `"hostApi": "^1.2.0"`、`"permissions": ["selection.read","card.propose"]`，移除範本的 `optionalPermissions`。保留既有入口和側欄，將 `src/main.tsx` 換成以下最小範例。

```ts
import { definePlugin } from '@pawprint/plugin-sdk';

definePlugin({
  activate(ctx) {
    const button = document.createElement('button');
    const status = document.createElement('p');
    button.textContent = '預覽任務卡';
    document.getElementById('root')!.append(button, status);
    button.onclick = async () => {
      try {
        const selected = await ctx.selection.read();
        const payload = selected.kind === 'note'
          ? { title: '任務', lines: [selected.text.trim()] }
          : selected.payload;
        await ctx.card.propose(selected.ticket, payload);
        status.textContent = '請回到桌面主畫面確認分享。';
      } catch {
        status.textContent = '請先選取並允許讀取一張單行短便貼，或檢查文字長度。';
      }
    };
  },
});
```

執行 `npx --no-install pawplugin pack`，再用 `npx --no-install pawplugin check demo.hello.paw` 驗證。檔名依你設定的 ID 而定。

1. 使用者從「安裝套件」核對權限後開啟面板。桌面主畫面貼上信任的 `https://你的主機/teams/團隊識別碼/board`，在獨立視窗登入。測試可用 HTTP 回環位址。視窗須保持開啟。
2. 回主畫面按「讀取團隊卡片」，選取一張便貼，檢查文字後按「允許讀取這張卡」。範例使用單行 160 個 UTF-16 單位內的純文字。從同一白板選取自己相容的外掛卡片可更新原件。
3. 按外掛內的「預覽任務卡」。在主畫面確認帳號、白板、外掛、來源及全部分享文字。取消時不送出。確認後由團隊服務核對寫入範圍。另一位成員只須開啟 Web 團隊白板，就能查看和拖曳。
4. 切換工作區、關閉連線或面板後需重新選取。更新權限、版本或重新安裝時，請重新檢查授權。相容性測試至少涵蓋未授權讀取、取消分享、來源改版、重送和未安裝端移動後重開。

| 介面 | 公開契約 |
|---|---|
| `ctx.selection.read()` | 非同步回傳 `ticket`、`version` 及所選卡片。便貼只有 `kind: 'note'` 與 `text`，原卡只有 `kind: 'plugin-card'`、`schemaVersion: 1` 與 `payload`。不傳帳號、組別、憑證、其他卡片或回覆。便貼文字 JSON 編碼後最多 8,000 位元組。 |
| `ctx.card.propose(ticket, payload)` | 提出一次草稿，成功回傳 `{ status: 'pending' }`，仍待使用者操作。外掛無權指定作者、板、位置、目標 ID 或替使用者確認。失敗需重新核對選取及版本。 |
| `CardPayload` | 僅有 `{ title: string, lines: string[] }`。標題 1 至 80 個 UTF-16 單位，1 至 12 行文字，每行 1 至 160 單位。每行去除頭尾空白。拒絕控制字元、尖括號、網址及額外欄位。宿主用換行串接全部欄位作靜態預覽。 |

請使用 `textContent` 呈現選取文字。已交給外掛的資料可能仍存在該面板記憶體。處理另一張敏感卡片前請關閉面板，僅使用信任的套件。外掛可收到 `denied`、`cancelled`、`failed`、`timeout` 或 `invalid` 等拒絕結果，請保留使用者未送出的變更並允許重試。舊版或缺少能力時勿嘗試繞過宿主。
