# 變更紀錄

**繁體中文** · [English](CHANGELOG.en.md) · [简体中文](CHANGELOG.zh-CN.md) · [日本語](CHANGELOG.ja.md)

[開發者首頁](README.md) · [相容性](docs/permissions.md#相容性)

這裡記錄開發包的變更：文件、範本、範例和工具。SDK 有自己的版本。

## 未發布

SDK 維持 1.2.0，Host API 維持 1.2.0。你的外掛不需要修改或重新建置。

### 文件

- 為第一次接觸 Pawprint 的人重寫，包含快速開始、觀念說明、操作指南、完整 API 參考、排錯和名詞表。
- 新增給 AI 程式助理用的 [AGENTS.md](AGENTS.md) 和 [llms.txt](llms.txt)。
- 舊頁面 `sdk-guide` 和 `author-tooling` 只留下指向新頁面的連結。

### 更正

- 以前把 `workspace.changed` 寫成可以用的事件，其實沒有任何 Desktop 版本會送出它。
- 補上：只要有一個沒接住的錯誤，或沒處理的 Promise 拒絕，面板就會停止。
- 補上：回到外掛清單會讓團隊白板斷線，並丟掉草稿。

### Desktop 影響外掛的變動

以下是比對 Desktop 0.8.0-beta.2 和 0.3.0 的原始碼得到的：

- 部分複製的 Git 儲存庫現在會被拒絕，代碼是 `not_git`。
- 使用者可以自己建立和命名工作區。
- 如果團隊服務支援，分享外掛卡片的人可以在網頁白板撤回它。

### 工具

- `npm run verify` 也會檢查文件，並同時建置多個專案。
- 新增 `npm run check:docs`。

## 1.2.1 之後，2026-12-20

- 新增[起始專案](starters/pawprint-team-starter-sdk-1.2.0.zip)，已在 Windows 測試。1.2.1 的 ZIP 沒有包含它。

## 1.2.1，2026-12-19

- 新增權限檢查器、模擬的 Desktop、作者測試，以及團隊卡片的範例面板。
- 新增卡片契約，文件增加到四種語言。

## 1.2.0，2026-12-16

- 首次公開開發包：SDK 1.2.0、兩個範本和兩個範例。
