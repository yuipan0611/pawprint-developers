# React 範本

**繁體中文** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[開發者首頁](../../README.md) · [快速開始](../../docs/quickstart.md) · [宣告檔](manifest.json) · [程式](src/main.tsx)

用 React 19 做的面板，附一個 `打聲招呼` 指令。它不要求任何權限，從 `@pawprint/plugin-sdk/base` 匯入。要使用工作區、Git 或卡片，請改從 `@pawprint/plugin-sdk` 匯入。

## 使用

請在本儲存庫的根目錄執行，用建立工具複製一份：

```sh
node tools/create.ts react my.panel
cd my.panel
npm ci --ignore-scripts
npm run build
npm test
```

新資料夾可以獨立使用，也包含檢查器和測試。

## 直接建置範本

在這個資料夾執行 `npm ci --ignore-scripts`，再執行 `npm run build`，會得到 `demo.react.paw`。範本從 `../../sdk` 讀取 SDK，所以要保留儲存庫的資料夾結構。範本本身沒有測試。`npm test` 只能在建立工具做出的專案裡使用。

接下來請看[操作指南](../../docs/guides.md)。
