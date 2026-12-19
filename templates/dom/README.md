# 原生 DOM 範本

**繁體中文** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[開發者首頁](../../README.md) · [程式入口](src/main.tsx) · [宣告](manifest.json)

用最少相依建立側欄，註冊「打聲招呼」指令。這個範本使用 `@pawprint/plugin-sdk`，選用 `workspace.active` 權限。沒有授權時顯示 `Panel ready`，授權後顯示工作區名稱。

在開發包根目錄建立可移動的新專案。

```sh
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

要直接測試原始範本，在 `templates/dom` 執行`npm ci --ignore-scripts` 與 `npm run build` 兩行，輸出 `demo.hello.paw`。修改文字和互動從 [main.tsx](src/main.tsx) 開始，HTML 和樣式放在 [panel.html](src/panel.html)。開發時執行 `npm run dev`，再從 Desktop 開發者模式選取專案資料夾。

若要把文字送到團隊白板，請先讀[單卡授權範例](../../docs/sdk-guide.md#團隊文字卡片)。

生成的新專案包含能力檢查及合成測試。直接建置原始範本時，請在開發包根目錄執行 `npm run verify` 驗證上述工具。詳見[作者工具與面板限制](../../docs/author-tooling.md)。
