# Pawprint 外掛起始專案

**繁體中文** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

起始包版本：**1.2.2**，內含 SDK 1.2.0，需要 Host API 1.2.0。

這個資料夾是完整的 TypeScript 外掛專案。沒有 Pawprint Desktop 或團隊帳號也能開始。第一次安裝需要連到 npm。

## 第一次使用

1. 安裝 [Node.js](https://nodejs.org/en/download) 22.18 或更新版本，建議用 24。
2. 解壓縮 ZIP，在 `team.hello` 資料夾開啟終端機。這個資料夾裡要看得到 `package.json`。
3. 每次執行一行。有任何一行報錯，就先停下來處理。

Windows：

```bat
npm.cmd ci --ignore-scripts
npm.cmd run build
npm.cmd test
```

macOS 或 Linux：

```sh
npm ci --ignore-scripts
npm run build
npm test
```

完成後會多一個 `team.hello.paw`，5 項測試全部通過。換電腦時請保留 `.tgz` 和 `package-lock.json`，再安裝一次，不要複製 `node_modules`。

## 改成自己的外掛

| 檔案 | 用途 |
|---|---|
| `src/main.tsx` | 程式 |
| `src/panel.html` | 面板的 HTML 和樣式 |
| `manifest.json` | ID、版本、指令、面板和權限 |
| `testing/starter-panel.test.ts` | 檢查建置後的面板，包括讀取逾時。改了面板的行為，這裡也要一起改。 |
| `testing/author-support.test.ts` | 檢查權限名稱、卡片文字規則和分享流程。它不會測你寫的功能。 |
| `testing/team-card-panel.tsx` | 分享卡片的範例，預設沒有用到 |

- 新增測試時，在 `testing` 放一個檔名以 `.test.ts` 結尾的檔案。`npm test` 會自動執行它。
- 每次都要先建置再測試，因為面板的測試讀的是建置後的檔案。
- 要換 ID，請改 `manifest.json` 的 `id`，以及 `package.json` 裡 `build` 指令的 `.paw` 檔名。每個外掛都要有不同的 ID。

## 這些測試沒有包含的

測試用的是模擬的 Desktop，不包含沙盒、版面、Git 歷史和真正的分享。這些要在 Pawprint Desktop 裡檢查，做法見[測試與交付](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/testing.md)。交付時請寫明哪些沒有測。

不要把密碼、金鑰、個人資料或真實白板的內容放進專案或 `.paw`。

更多說明：[快速開始](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/quickstart.md) · [操作指南](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/guides.md) · [排錯](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/troubleshooting.md)
