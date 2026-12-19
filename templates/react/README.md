# React 範本

**繁體中文** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[開發者首頁](../../README.md) · [程式入口](src/main.tsx) · [宣告](manifest.json)

這個範本用 React 19 和 TypeScript 製作側欄。只匯入 `@pawprint/plugin-sdk/base`，不要求資料權限。打開面板時顯示 `Panel ready`，按「打聲招呼」可更新文字。關閉面板時會卸載 React 元件。

在開發包根目錄建立可移動的新專案。

```sh
node tools/create.ts react my.panel
cd my.panel
npm ci --ignore-scripts
npm run build
npm test
```

要直接測試原始範本，在 `templates/react` 執行`npm ci --ignore-scripts` 與 `npm run build` 兩行，輸出 `demo.react.paw`。修改 [main.tsx](src/main.tsx) 的 `draw` 可替換畫面。開發時執行 `npm run dev`，再從 Desktop 的開發者模式載入專案資料夾。

需要 Pawprint 工作區或卡片介面時，請從 `@pawprint/plugin-sdk` 匯入 `definePlugin`，並核對[版本與權限](../../docs/permissions.md)。

生成的新專案包含能力檢查及合成測試。直接建置原始範本時，請在開發包根目錄執行 `npm run verify` 驗證上述工具。詳見[作者工具與面板限制](../../docs/author-tooling.md)。
