# @pawprint/plugin-sdk 1.2.0

**繁體中文** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[開發者首頁](../README.md) · [完整指南](../docs/sdk-guide.md) · [權限與版本](../docs/permissions.md)

將 [pawprint-plugin-sdk-1.2.0.tgz](pawprint-plugin-sdk-1.2.0.tgz) 複製到自己的 Node.js 專案根目錄，在 `package.json` 旁執行下列指令。使用本機壓縮檔安裝，無需取得 Pawprint 的私有原始碼。

```sh
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz
npm ls @pawprint/plugin-sdk
```

安裝後可使用 `npx --no-install pawplugin`。空專案的完整初始化步驟見[原生 DOM](../docs/sdk-guide.md#原生-dom)或 [React](../docs/sdk-guide.md#react)。已經有 `src/` 或 `manifest.json` 的專案請參照範本手動整合。

| SDK 入口 | 用途 | 隨附原始型別 |
|---|---|---|
| `@pawprint/plugin-sdk/base` | 通用生命週期、能力查詢、指令與事件 | [base.ts](types/base.ts) |
| `@pawprint/plugin-sdk` | Pawprint 工作區、單卡授權、提出草稿與唯讀 Git | [index.ts](types/index.ts) · [git.ts](types/git.ts) |

`types/` 內的檔案直接取自 SDK 壓縮檔，供離線查閱。程式請從上表套件入口匯入，讓打包工具使用相符的執行程式。`pawplugin` 已隨 SDK 提供。

這份壓縮檔使用 Node.js 24.18.0 與 npm 11.16.0 製作。[SHA-256 紀錄](../checksums.sha256)可用來核對本份壓縮檔。
SDK CLI 的 pack／build 不執行 TypeScript 型別檢查，請先 `npx --no-install tsc --noEmit` 並使用[作者工具](../docs/author-tooling.md)檢查 Pawprint 權限與相容版本。完整卡片 API 見[團隊卡片契約](../docs/card-contract.md)。
