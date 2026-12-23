# 宣告檔、套件與指令列

**繁體中文** · [English](manifest.en.md) · [简体中文](manifest.zh-CN.md) · [日本語](manifest.ja.md)

[開發者首頁](../README.md) · [API 參考](api-reference.md) · [權限與版本](permissions.md) · [錯誤與上限](errors-and-limits.md)

宣告檔（manifest）是專案根目錄的 `manifest.json`。它告訴 Desktop 外掛叫什麼、加了什麼、想存取什麼。這頁的規則都有自動檢查，會拿真正的 `pawplugin check` 逐條驗證。

## 範例

```json
{
  "manifestVersion": 1,
  "id": "my.hello",
  "version": "0.1.0",
  "hostApi": "^1.2.0",
  "entry": "dist/main.js",
  "contributes": {
    "commands": [{ "id": "hello", "title": "Say hello" }],
    "panels": [
      { "id": "home", "title": "Hello", "location": "sidebar", "page": "dist/panel.html" }
    ]
  },
  "permissions": [],
  "optionalPermissions": ["workspace.active"]
}
```

## 欄位

每一層都不接受不認識的欄位。檔案必須是 UTF-8，最大 32 KiB。

| 欄位 | 型別 | 必填 | 規則 | 範例 |
|---|---|---|---|---|
| `manifestVersion` | 數字 | 是 | 固定是 1 | `1` |
| `id` | 字串 | 是 | 用點連接兩段以上。每段以小寫字母開頭，後面可接小寫字母、數字或連字號。總長最多 80 個字元。 | `"my.hello"` |
| `version` | 字串 | 是 | 三個數字。不能有前導零，不能有 `-beta` 這類後綴，每個最大 999999。 | `"0.1.0"` |
| `hostApi` | 字串 | 是 | 精確版本，或 `^` 加版本。見[怎麼選](permissions.md#選擇-hostapi)。 | `"^1.2.0"` |
| `entry` | 字串 | 是 | JavaScript 的輸出位置。見[資產路徑](#資產路徑)。 | `"dist/main.js"` |
| `contributes` | 物件 | 是 | 只能有 `commands` 和 `panels` | 見上方 |
| `contributes.commands` | 陣列 | 是 | 0 到 12 項。沒有就寫 `[]`。 | `[]` |
| `contributes.commands[].id` | 字串 | 是 | 可用的字和 `id` 相同，但一段就夠。指令和面板之間也不能重複。 | `"hello"` |
| `contributes.commands[].title` | 字串 | 是 | 按鈕文字。1 到 72 個字元，不能全是空白，不能有控制字元。 | `"Say hello"` |
| `contributes.panels` | 陣列 | 是 | 1 到 12 項 | 見上方 |
| `contributes.panels[].id` | 字串 | 是 | 規則同指令 ID | `"home"` |
| `contributes.panels[].title` | 字串 | 是 | 規則同指令標題 | `"Hello"` |
| `contributes.panels[].location` | 字串 | 是 | 固定是 `sidebar` | `"sidebar"` |
| `contributes.panels[].page` | 字串 | 是 | HTML 的輸出位置。見[資產路徑](#資產路徑)。 | `"dist/panel.html"` |
| `permissions` | 字串陣列 | 是 | 外掛少了就不能運作的[權限](permissions.md#權限清單)，最多 24 項。沒有就寫 `[]`。 | `[]` |
| `optionalPermissions` | 字串陣列 | 否 | 少了也能運作的權限，最多 24 項。同一個權限在兩份清單裡合計只能出現一次。 | `["workspace.active"]` |

長度用 JavaScript 的 `length` 計算，一個表情符號算 2 或更多。

### 資產路徑

`entry` 和 `page` 必須長得像 `dist/name.js` 和 `dist/name.html`。名稱可用英文字母、數字、`_` 和 `-`，不能有子資料夾。整段路徑要少於 120 個字元。

## 專案檔案

| 檔案 | 用途 |
|---|---|
| `manifest.json` | 宣告檔 |
| `src/main.tsx` | 你的程式。建置一律從這裡開始，把匯入的東西全部打包進 `entry`。 |
| `src/panel.html` | 頁面 `dist/panel.html` 的 HTML。規則是 `src/name.html` 會變成 `dist/name.html`。 |
| `dist/` | 建置結果，不要手動修改。 |

HTML 檔是片段，不是完整網頁。Desktop 會補上文件類型、UTF-8 設定和程式。請放一個讓程式填內容的元素，例如 `<div id="root"></div>`。樣式寫在 `<style>` 裡。不要加 `<script>` 或連到其他檔案，沙盒會擋掉。

## 宣告檢查的錯誤訊息

`pawplugin check`、`build`、`dev` 和 `pack` 遇到第一個問題就停止，並印出下列其中一則訊息。

| 訊息 | 原因 |
|---|---|
| `Invalid manifest fields` | 最外層有不認識的欄位，或內容不是物件 |
| `Invalid manifestVersion` | 值不是 1 |
| `Invalid id` | ID 不合規則。常見原因是少了點，或有大寫字母。 |
| `Invalid version` | 不是三個單純的數字 |
| `Invalid hostApi` | 格式不對，或這版 SDK 沒有提供那個版本 |
| `Invalid asset path .js` | `entry` 不合路徑規則 |
| `Invalid asset path .html` | `page` 不合路徑規則 |
| `Invalid contributes` | `contributes` 裡有不認識的欄位 |
| `Invalid commands` | 少了清單、清單太長，或某一項有不認識的欄位 |
| `Invalid commands.id` | 用了不允許的字，或 ID 重複 |
| `Invalid commands.title` | 空白、太長，或含有控制字元 |
| `Invalid panels` | 少了清單、清單是空的或太長，或某一項有不認識的欄位 |
| `Invalid panels.id` | 用了不允許的字，或 ID 重複，包括和指令重複 |
| `Invalid panels.title` | 空白、太長，或含有控制字元 |
| `Invalid location` | 值不是 `sidebar` |
| `Invalid permissions` | 清單不是陣列或太長，也可能是少了 `permissions`。 |
| `Invalid permission id` | 用了不允許的字，或同一個權限列了兩次 |

## 指令列

SDK 內含 `pawplugin` 指令。在專案資料夾用 `npx --no-install pawplugin <command>` 執行。建立工具做出的專案已把它包成 npm 指令。

| 指令 | 做什麼 |
|---|---|
| `pawplugin init <id> [dom\|react]` | 在目前資料夾建立 `manifest.json` 和 `src`。預設是 `dom`。 |
| `pawplugin build` | 把程式打包到 `dist` |
| `pawplugin dev` | 同 `build`，之後原始檔一變動就重建，直到你停止它。 |
| `pawplugin pack` | 同 `build`，再寫出 `<id>.paw` |
| `pawplugin check` | 檢查目前資料夾的宣告檔和建置結果 |
| `pawplugin check <file>` | 檢查一個 `.paw` 檔 |

成功時，`check` 會印出外掛 ID 和摘要。失敗時，指令會印出原因，結束代碼是 1。

`pawplugin` **不會**檢查 TypeScript 型別，也不檢查權限名稱。在建立工具做出的專案裡，`npm run build` 會在打包前先做這兩項。

| npm 指令 | 執行什麼 |
|---|---|
| `npm run check` | `tsc --noEmit` 和 [check-author.ts](../tools/check-author.ts)，後者檢查權限的名稱、版本和相依關係 |
| `npm run build` | `npm run check`，再執行 `pawplugin pack` 和 `pawplugin check` |
| `npm run dev` | `pawplugin dev` |
| `npm test` | `testing` 裡所有檔名以 `.test.ts` 結尾的測試 |

## `.paw` 檔

`.paw` 是一個 UTF-8 的 JSON 物件，最大 4 MiB，沒有壓縮也沒有簽章。

| 欄位 | 內容 |
|---|---|
| `manifest` | 宣告檔 |
| `files` | 路徑對應到檔案文字的物件。剛好包含 `entry` 檔和所有 `page` 檔，每個檔案都不能是空白。 |
| `digest` | `JSON.stringify({ manifest, files })` 的 SHA-256，以十六進位表示 |

一律用 `pawplugin pack` 產生。手動改過的檔案會檢查失敗，顯示 `Invalid digest`。摘要能證明內容沒變，不能證明是誰做的。

拿到檔案的人都能讀到套件裡的所有內容。絕對不要放金鑰或密碼。
