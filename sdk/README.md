# @pawprint/plugin-sdk 1.2.0

**繁體中文** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[開發者首頁](../README.md) · [API 參考](../docs/api-reference.md) · [指令列](../docs/manifest.md#指令列) · [權限與版本](../docs/permissions.md)

把 [pawprint-plugin-sdk-1.2.0.tgz](pawprint-plugin-sdk-1.2.0.tgz) 複製到 Node.js 專案，在 `package.json` 所在的資料夾執行。

```sh
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz
npm ls @pawprint/plugin-sdk
```

之後就能使用 `npx --no-install pawplugin`。從零開始時，建議改用[建立工具](../docs/quickstart.md#5-用自己的-id-建立外掛)，它會一起準備型別設定、檢查器和測試。

| 匯入來源 | 內容 | 型別 |
|---|---|---|
| `@pawprint/plugin-sdk` | 全部方法：工作區、Git、團隊卡片，加上下一列的內容 | [index.ts](types/index.ts) · [git.ts](types/git.ts) |
| `@pawprint/plugin-sdk/base` | 只有面板的啟動與停止、`ctx.has`、指令和事件 | [base.ts](types/base.ts) |

`types` 裡的檔案直接取自 SDK 壓縮檔，方便閱讀。程式請從上面兩個套件名稱匯入。

壓縮檔裡的 README 比較舊，仍把 `onWorkspaceChanged` 寫成可以用的提示。沒有任何 Desktop 版本會送出這個事件。兩邊不同時，請以本儲存庫的文件為準。

壓縮檔由 Node.js 24.18.0 和 npm 11.16.0 製作。可以用 [checksums.sha256](../checksums.sha256) [核對](../docs/testing.md#檢查下載的檔案)。
