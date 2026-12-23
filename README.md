# Pawprint 外掛開發包

**繁體中文** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Pawprint 是給團隊用的白板，分成兩部分：組員用瀏覽器打開的網頁白板，以及處理私人工作的 Mac 程式 **Pawprint Desktop**。這個開發包讓你用 TypeScript 為 Pawprint Desktop 寫外掛。外掛會在 Desktop 側欄加上自己的面板。

> **狀態：開發者預覽。** SDK 1.2.0 現在就能用，但 Pawprint Desktop [還沒有公開下載](docs/testing.md#取得-desktop)。沒有它也能撰寫、建置和測試外掛。API 之後仍可能改變。

## 外掛能做什麼

| 外掛可以 | 外掛不可以 |
|---|---|
| 顯示自己的面板，用原生 DOM 或 React 製作 | 在網頁白板或手機上執行 |
| 在外掛清單加上按鈕 | 使用網路或呼叫 AI 服務 |
| 讀取使用者選定的一個本機 Git 資料夾的提交紀錄 | 讀取檔案，或修改 Git 儲存庫 |
| 讀取使用者允許的一張團隊卡片 | 讀取整個白板、其他卡片，或誰在線上 |
| 提出一張文字卡片，由使用者確認 | 自己寫入白板，或在卡片加上圖片和按鈕 |
| 面板執行期間把資料放在記憶體 | 儲存資料、在背景執行或發送通知 |
| | 使用攝影機或麥克風 |

如果你的想法需要右欄的東西，這個 SDK 做不到。原因和細節見[觀念說明](docs/concepts.md)。

## 適合誰

- **開發者**：會基本的 TypeScript 和命令列即可，不需要認識 Pawprint。
- **AI 程式助理**：從 [AGENTS.md](AGENTS.md) 開始，所有頁面的索引在 [llms.txt](llms.txt)。

## 開始

需要 [Node.js](https://nodejs.org/en/download) 22.18 或更新版本。[下載起始專案](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip)，解壓縮後在 `team.hello` 資料夾執行。Windows 請把 `npm` 打成 `npm.cmd`。

```sh
npm ci --ignore-scripts
npm run build
npm test
```

會得到外掛 `team.hello.paw`，並有 4 項測試通過。[快速開始](docs/quickstart.md)會解釋每一步，並示範怎麼用自己的 ID 建立外掛。

> 起始專案的 ZIP 較舊：你新增的測試不會執行，而且一次讀取逾時就可能停止面板。開始修改前，請先改[這幾處](docs/testing.md#起始專案和舊專案的差異)。

## 文件

| 我想要 | 頁面 |
|---|---|
| 做出第一個外掛 | [快速開始](docs/quickstart.md) |
| 了解哪些東西在哪裡執行、誰同意什麼 | [觀念說明](docs/concepts.md) |
| 加指令、讀 Git、分享卡片、使用 React | [操作指南](docs/guides.md) |
| 查方法或型別 | [API 參考](docs/api-reference.md) |
| 查宣告檔欄位或 `pawplugin` 指令 | [宣告檔、套件與指令列](docs/manifest.md) |
| 選擇權限、確認版本 | [權限與版本](docs/permissions.md) |
| 知道團隊卡片的精確規則 | [卡片契約](docs/card-contract.md) |
| 查錯誤代碼或上限 | [錯誤與上限](docs/errors-and-limits.md) |
| 測試、取得 Desktop、交付外掛 | [測試與交付](docs/testing.md) |
| 解決問題 | [排錯](docs/troubleshooting.md) |
| 查名詞或 Desktop 按鈕 | [名詞表](docs/glossary.md) |
| 看改了什麼 | [變更紀錄](CHANGELOG.md) |

## 儲存庫裡有什麼

| 路徑 | 內容 |
|---|---|
| [starters](starters/pawprint-team-starter-sdk-1.2.0.zip) | 現成專案的 ZIP 檔 |
| [sdk](sdk/README.md) | SDK 的 npm 壓縮檔，以及可以閱讀的型別 |
| `templates` | [原生 DOM](templates/dom/README.md) 和 [React](templates/react/README.md) 範本 |
| `examples` | 讀取 Git 的 [GitGraph](examples/gitgraph/README.md)，以及分享卡片的[任務清單](examples/field-tasks/README.md) |
| `packages` | 上面兩個範例的 `.paw` 檔 |
| `testing` | 模擬的 Desktop、範例測試和範例卡片面板 |
| `tools` | 專案建立工具和檢查器 |

## 版本

開發包 1.2.1 · SDK 1.2.0 · Host API 1.2.0 · 在 Desktop 0.3.0 測試過。見[相容性表](docs/permissions.md#相容性)。

[1.2.1 發行版](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1)是固定的副本，裡面的文件較舊，SDK 則相同。

## 協助與授權

問題和錯誤回報請開 [issue](https://github.com/yuipan0611/pawprint-developers/issues)。內容是公開的，不要放個人資料、金鑰或團隊網址。

GitGraph 範例採用 [MIT 授權](examples/gitgraph/LICENSE)。儲存庫的其他部分還沒選定授權，散布之前請先開 issue 詢問。
