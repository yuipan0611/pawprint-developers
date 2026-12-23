# 測試與交付

**繁體中文** · [English](testing.en.md) · [简体中文](testing.zh-CN.md) · [日本語](testing.ja.md)

[開發者首頁](../README.md) · [快速開始](quickstart.md) · [操作指南](guides.md) · [排錯](troubleshooting.md)

沒有 Desktop 也能測試外掛的大部分內容。權限、分享和外觀仍要在真正的程式裡檢查。

| 層級 | 需要 | 能證明什麼 |
|---|---|---|
| 自動測試 | Node.js | 你的邏輯搭配真的 SDK 和模擬的 Desktop 能運作 |
| 一台 Mac | Desktop | 安裝、同意、沙盒和版面能運作 |
| 兩個人 | Desktop、一個團隊和第二台裝置 | 分享能運作，沒裝外掛的組員看到正確文字 |

## 自動測試

```sh
npm run build
npm test
```

`npm test` 執行 `testing` 裡的檔案。它們載入真的 SDK，並用模擬的 Desktop [mock-host.ts](../testing/mock-host.ts) 代替主程式。它只在記憶體裡放假資料，不連到任何地方。

| 控制項 | 模擬什麼 |
|---|---|
| `createMockHost(permissions)` | 以這些權限開始。預設是 `selection.read` 和 `card.propose`。 |
| `host.allowNote(text, version)` | 使用者允許一張便利貼 |
| `host.allowCard(payload, version)` | 使用者允許一張由你的外掛建立的卡片 |
| `host.changeSource()` | 有人改了來源卡片 |
| `host.failNext(operation, code)` | 下一次 `selection.read` 或 `card.propose` 以這個代碼失敗 |
| `host.preview` | 等待中的草稿，沒有就是 `undefined` |
| `host.confirm()` | 使用者確認。回傳 `created`、`updated`、`conflict` 或 `no-draft`。 |
| `host.cancel()` | 使用者取消 |
| `host.publications` | 到目前為止確認過的全部內容 |
| `host.command(id)` | 使用者按下指令 |
| `host.stop()` | Desktop 停止面板 |

[author-support.test.ts](../testing/author-support.test.ts) 示範怎麼把它接到 SDK。`window.extension` 只能像這個檔案一樣用在測試，外掛程式必須使用 `ctx`。

模擬的 Desktop 不包含 Git 歷史，呼叫一律得到 `denied`。它也不包含沙盒、大小和時間上限，以及版面。

## 取得 Desktop

目前沒有公開下載。預覽版只支援 Apple 晶片的 Mac，沒有 Windows 版。撰寫、建置和測試外掛則不限系統。

1. 開一個[預覽申請](https://github.com/yuipan0611/pawprint-developers/issues/new?template=desktop-preview.md)。這個 issue 是公開的，請不要放個人資料、團隊網址或真實白板內容。
2. 維護者會回覆是否有可用的版本，需要時另外安排測試團隊。不保證回覆時間。
3. 在那之前，請交付 `.paw` 和測試結果，並把 Desktop 檢查標成未做。

## 檢查下載的檔案

校驗碼能證明檔案發布後沒有改變。請在本儲存庫的根目錄執行。

```sh
shasum -a 256 -c checksums.sha256
```

每一行結尾都應該是 `OK`。在 Windows 請用 PowerShell 執行 `Get-FileHash -Algorithm SHA256 <file>`，再和 [checksums.sha256](../checksums.sha256) 比對。起始專案 ZIP 有[自己的校驗碼](../starters/pawprint-team-starter-sdk-1.2.0.zip.sha256)。

## 交付外掛

1. 增加 `manifest.json` 的 `version`。
2. 執行 `npm run build` 和 `npm test`。
3. 送出 `.paw` 檔、它的 SHA-256 校驗碼，以及一份簡短的測試清單。沒測的也要寫明。
4. 如果連原始碼一起給，請附上 `package-lock.json` 和 SDK 的 `.tgz` 檔。

目前沒有外掛商店，也不會自動更新。每個版本都由對方手動安裝，並重新同意。

## 在 Desktop 檢查

> 需要 Pawprint Desktop。已對照 Desktop 原始碼，這一版文件沒有在程式裡實際操作。

請使用假資料。

| 操作 | 應該看到 |
|---|---|
| 安裝 `.paw`，看同意畫面 | ID、版本和權限正確 |
| 不勾選用權限就啟用 | 面板能打開，並說明少了什麼 |
| 按每一個指令 | 第一個面板有反應 |
| 停用、重新啟用、移除 | 沒有舊資料，也沒有錯誤 |
| 把視窗縮到最小 | 捲動後可以碰到所有內容 |
| Git 外掛：選資料夾、切換分支、新增提交 | 清掉舊的列，載入新的 |

## 兩個人一起檢查

> 需要 Pawprint Desktop 和一個團隊。已對照 Desktop 原始碼，這一版文件沒有在程式裡實際操作。

A 使用 Desktop 和你的外掛。B 在另一台裝置用瀏覽器，不安裝任何東西。兩人都是同一個測試團隊的成員。

| 操作 | 應該看到 |
|---|---|
| A 在兩張便利貼中允許一張 | 面板只顯示那一張 |
| A 提出草稿後取消 | B 看不到新卡片 |
| A 提出草稿，B 移動來源便利貼，A 再確認 | Desktop 拒絕，並請 A 重新讀取 |
| A 提出並確認 | B 看到一張新卡片，文字完整 |
| B 移動卡片，再重新打開白板 | 位置保留，文字不變 |
| A 允許那張外掛卡片，修改後確認 | B 在同一個位置看到同一張卡的新文字 |

## 檢查本儲存庫

修改本儲存庫時，請在根目錄執行。需要連到 npm。

```sh
npm run verify
```

它會比對校驗碼、重建兩個範本和兩個範例、建立兩個新專案並執行測試。接著檢查文件：連結、四種語言、API 參考、宣告檔規則和程式範例。`npm run check:docs` 只執行不需要安裝的文件檢查。

## 已經測過什麼

- 自動：`npm run verify` 涵蓋的全部內容，加上在 Windows 測試起始專案。
- 手動，在一台 Apple 晶片的 Mac 上使用 Desktop 0.3.0：兩個範例外掛，以及兩個假帳號之間的分享。
- 還沒有：兩台真實裝置、登入正式服務，以及在 Desktop 0.8.0-beta.2 執行這些套件。
