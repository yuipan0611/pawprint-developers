# 權限與版本

**繁體中文** · [English](permissions.en.md) · [简体中文](permissions.zh-CN.md) · [日本語](permissions.ja.md)

[開發者首頁](../README.md) · [觀念說明](concepts.md#權限) · [宣告檔](manifest.md) · [API 參考](api-reference.md)

## 權限清單

目前存在的權限只有這些。

| 權限 | 最低 Host API | 還需要 | 可以取得什麼 |
|---|---|---|---|
| `workspace.active` | 1.0.0 | — | [ctx.workspace](api-reference.md#ctxworkspace)：目前開啟的工作區名稱 |
| `git.history.read` | 1.1.0 | `workspace.active` | [ctx.git](api-reference.md#ctxgithistory)：一個選定資料夾的提交、作者、訊息、分支名稱和變更檔名 |
| `selection.read` | 1.2.0 | — | [ctx.selection.read](api-reference.md#ctxselectionread)：使用者允許的一張團隊卡片的文字 |
| `card.propose` | 1.2.0 | `selection.read` | [ctx.card.propose](api-reference.md#ctxcardpropose)：一份必須由使用者確認的草稿 |

- 必要權限所需要的另一個權限，也必須列為必要。選用權限所需要的另一個，列在哪一份清單都可以。
- 要求越少越好。提交訊息和檔名可能含有私人資訊。
- `pawplugin` 會接受拼錯的名稱。必要權限不認識時，Desktop 會拒絕安裝。選用權限不認識時，Desktop 會忽略。請執行 `npm run check` 提早發現這類錯誤。

沒有任何權限可以使用網路、檔案、剪貼簿、通知、其他卡片、團隊成員資料或私人工作區的白板。

## 選擇 hostApi

`hostApi` 寫的是外掛能用的最舊 Host API。看你列出的權限，在「最低 Host API」欄取最大的數字，前面加 `^`。

| 你的外掛用到 | 填寫 |
|---|---|
| 沒有權限，或只有 `workspace.active` | `^1.0.0` |
| `git.history.read` | `^1.1.0` |
| `selection.read` 或 `card.propose` | `^1.2.0` |

`^1.1.0` 表示 1.1.0 或之後的任何 1.x 版本。沒有 `^` 就只接受那一個版本。`>=1.0.0` 或 `1.x` 等其他寫法都無效。

## 相容性

| SDK | Host API | Desktop | 新增了什麼 |
|---|---|---|---|
| 1.0.0 | 1.0.0 | 0.1.0 | 面板、指令、`workspace.active` |
| 1.1.0 | 1.1.0 | 0.2.0 | `git.history.read` |
| 1.2.0 | 1.2.0 | 0.3.0 | `selection.read`、`card.propose` |
| 1.2.0 | 1.2.0 | 0.8.0-beta.2 | 外掛介面沒有新增。周邊變動見[變更紀錄](../CHANGELOG.md)。 |

這裡只提供 SDK 1.2.0。本儲存庫的套件是在 Desktop 0.3.0 測試的。0.8.0-beta.2 只比對過原始碼：SDK、宣告檔規則和面板沙盒都和 0.3.0 相同。

分享卡片還需要支援文字卡片的團隊服務，也就是 `cardApi: 1`。

## 容易搞混的版本號

| 號碼 | 在哪裡 | 意義 |
|---|---|---|
| 開發包版本 1.2.2 | 本儲存庫的 `package.json` | 文件、範本和工具的版本 |
| SDK 版本 1.2.0 | `.tgz` 的檔名 | npm 套件的版本 |
| Host API 版本 1.2.0 | `hostApi` | Desktop 提供給外掛的介面 |
| 外掛版本 | 你的宣告檔裡的 `version` | 由你決定，每次發布都要增加。 |
| `manifestVersion` | 你的宣告檔 | 宣告檔格式的版本，固定是 1。 |
| `schemaVersion` | [Selection](api-reference.md#selection) | 卡片格式的版本，固定是 1。 |
