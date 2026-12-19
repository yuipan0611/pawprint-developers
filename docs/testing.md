# 安裝、驗證與排錯

**繁體中文** · [English](testing.en.md) · [简体中文](testing.zh-CN.md) · [日本語](testing.ja.md)

[開發者首頁](../README.md) · [權限與相容性](permissions.md) · [SDK 指南](sdk-guide.md)

## 先核對檔案

先依[固定版下載與摘要](author-tooling.md)取得開發包。

從開發包根目錄執行。macOS 可用第一行只比對三份檔案。第二行會在臨時目錄重建兩套範本和兩個範例，首次執行需能下載 npm 相依套件。

```sh
shasum -a 256 -c checksums.sha256
npm run verify
```

[檢查程式](../tools/verify.ts)核對 [SDK](../sdk/README.md)、GitGraph 和任務清單的 SHA-256，再逐項執行 `npm ci --ignore-scripts`、TypeScript 檢查、CLI 打包與驗包。最後比對兩個範例新建的 `.paw` 與隨附安裝包。另外重建 DOM／React 新專案，檢查能力、執行合成測試及建置最小卡片面板。修改範例以後，安裝包比對可能不同。開發自己的版本時，可在該專案單獨執行 `npm run build`。

## 安裝與開發

1. 確認來源可信。由[預覽申請](author-tooling.md)取得相容的 Pawprint Desktop 0.3.0 並開啟，在「外掛 → 安裝套件」選取 [GitGraph](../packages/pawprint.gitgraph.paw) 或[任務清單](../packages/studio.tasks.paw)。安裝包未簽章，摘要只用來核對檔案內容。
2. 檢查外掛 ID、版本、工作區與[必要能力](permissions.md)，確認後再啟用。測試拒絕授權及撤權時，舊資料不應繼續顯示。
3. 開發期間可在範本專案執行 `npm run dev`，從 Desktop 的開發者模式選取含 `manifest.json` 的專案資料夾。建置完成後按「重新載入」。若改動宣告，先重新啟動建置工具。
4. 發給其他人試用前，在專案執行 `npm run build` 和 `npm test`。用乾淨的設定檔安裝產出的 `.paw`，核對啟用、停用、重開和移除。請使用合成資料。

## 操作檢查

| 檢查 | 可觀察的結果 |
|---|---|
| DOM 範本拒絕可選權限 | 顯示 `Panel ready`。按「打聲招呼」仍可更新文字 |
| React 範本不授予資料權限 | 面板可開啟、執行指令及關閉 |
| [GitGraph](../examples/gitgraph/README.md) 選取完整 Git 專案 | 可切換分支、翻頁和查看合併提交。換工作區後須重新確認 |
| [任務清單](../examples/field-tasks/README.md) 選取一張團隊便貼 | 取消分享不建卡，選取來源過期後要重讀。確認才新增一張卡 |
| 另一個帳號未安裝外掛 | Web 可看到靜態文字。拖曳、重開後內容仍在。原作者重裝相容外掛後，可選取同一卡接續編輯 |

## 常見問題

| 現象 | 建議處理 |
|---|---|
| 找不到 `.tgz` | 範本與範例預設讀取 `../../sdk/`。請保留整份開發包的結構。用 `tools/create.ts` 建立的新專案則須保留自己的 SDK 壓縮檔 |
| npm 回報 `EINTEGRITY` | 先核對隨附 SDK 摘要與鎖檔，使用該版原始壓縮檔。避免自行重新壓縮或移除完整性檢查 |
| 外掛 ID 已安裝 | 同 ID 需要改換來源時，先確認要保留的資料，再從管理畫面移除舊版。自製外掛宜用自己的發布者名稱 |
| Git 歷史為空或已過期 | 確認選到一般 Git 根目錄，至少有一筆提交。切換或更新歷史後重新讀取 |
| 無法讀取團隊卡片 | 確認團隊服務支援文字卡片、帳號已加入該團隊，且登入視窗仍開啟。再於主畫面授權單張卡 |
| 未安裝端只能看文字 | 靜態預覽支援查看與拖曳。需編輯外掛特有內容時再安裝相容版本 |

## 驗證範圍

開發包可在個別專案中重建。先前的桌面驗證使用 Apple Silicon Mac、合成資料、同機兩個帳號與模擬登入提供者。`npm run verify` 僅驗檔案與建置流程。真人獨立試作、跨兩台實機的協作及正式服務登入仍待驗。

固定版本、能力及型別檢查、測試替身、`pending` 結果不明、Desktop 取得方式及雙裝置完整驗收見[作者工具與獨立驗收](author-tooling.md)。團隊卡片的具體錯誤與重試規則見[卡片契約](card-contract.md)。
