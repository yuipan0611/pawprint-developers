# 任務清單 · studio.tasks 0.1.0

**繁體中文** · [English](README.en.md) · [简体中文](README.zh-CN.md)

[開發者首頁](../../README.md) · [安裝包](../../packages/studio.tasks.paw) · [權限說明](../../docs/permissions.md)

這個範例將團隊白板的一張便貼轉成可勾選的清單。其他成員只要開啟 Web 團隊白板，就能看到靜態文字和勾選狀態，並可拖曳卡片。編輯任務需使用相容的桌面外掛。

## 獨立建置

保留開發包的目錄結構，進入 `examples/field-tasks`。SDK 由 [sdk 目錄](../../sdk/README.md)提供。Node.js 22.18 以上，第一次需下載鎖檔中的公開工具。

```sh
npm ci --ignore-scripts
npm ls --depth=0
npm run build
```

輸出 `studio.tasks.paw`。唯一直接相依是開發用 SDK 和 TypeScript。開發者可單獨拿 [SDK 指南](../../docs/sdk-guide.md#團隊文字卡片)與 SDK 壓縮檔，在新目錄用 `npx --no-install pawplugin init studio.tasks dom` 建立原生 DOM 專案。已複製這份範例時不必再次初始化。

## 安裝與使用

1. 從 Desktop 0.3.0 的「外掛 → 安裝套件」選取 `studio.tasks.paw`，核對來源、`selection.read`、`card.propose`。只有確認來源可信後才啟用。
2. 按「開啟任務清單」，貼上已支援外掛卡片的 Pawprint 團隊白板網址。按「開啟團隊白板」，在新視窗登入並保持開啟。此功能讀取團隊主白板，不會上傳本機白板。
3. 回桌面主視窗按「讀取團隊卡片」。選一張便貼並檢查內容，按「允許讀取這張卡」，再按右側「讀取已授權卡片」。每行轉成一項任務，最多 12 項，每項最多 158 個 UTF-16 單位。
4. 修改清單、勾選任務，按「送交主畫面預覽」。在左側確認團隊、網址、帳號、來源版本與全部內容。取消不會寫入，按「確認分享」才會送出。
5. 要接續編輯時，請重新讀取團隊卡片，選外掛卡片。選原便貼會建立新清單。若結果未知，先查白板或重試原操作，避免另建重複清單。

## 驗收範圍

本範例由同一實作者以 SDK 在隔離目錄建立，已用兩個合成帳號在同一部 Mac 驗收。獨立真人作者、雙實機與正式登入仍待複驗。詳見[驗收步驟](../../docs/testing.md)。
