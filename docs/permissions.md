# 版本與權限

**繁體中文** · [English](permissions.en.md) · [简体中文](permissions.zh-CN.md) · [日本語](permissions.ja.md)

[開發者首頁](../README.md) · [SDK 指南](sdk-guide.md) · [驗收步驟](testing.md)

## 怎麼選版本

SDK 是建置工具，Desktop 是執行外掛的主程式，`manifest.json` 的 `hostApi` 指定外掛需要的宿主介面。本開發包提供 SDK 1.2.0，配合 Desktop 0.3.0 與 Host API 1.2.0 測試。

| 專案 | 宣告的 Host API | 必要權限 | 使用者還需要做什麼 |
|---|---|---|---|
| [原生 DOM](../templates/dom/manifest.json) | `^1.2.0` | 無 | 可選擇要不要分享工作區名稱 |
| [React](../templates/react/manifest.json) | `^1.2.0` | 無 | 開啟面板或按指令 |
| [GitGraph](../examples/gitgraph/manifest.json) | `^1.1.0` | `workspace.active`、`git.history.read` | 在主程式挑選本機 Git 根目錄 |
| [任務清單](../examples/field-tasks/manifest.json) | `^1.2.0` | `selection.read`、`card.propose` | 在獨立視窗登入，授權單張卡，再確認要分享的草稿 |

`^1.2.0` 接受同一主版本中至少 1.2.0 的穩定介面。GitGraph 以 SDK 1.2.0 建置，沿用 Host API 1.1.0 的介面。外掛自己的 `version` 以及卡片的 `schemaVersion` 各自管理。

## 使用最少的權限

把必要能力寫進 `permissions`。使用者拒絕後仍可提供其他功能的能力放在 `optionalPermissions`。例如只在有授權時顯示工作區名稱，可以這樣寫。

```ts
if (ctx.has('workspace.active')) {
  const workspace = await ctx.workspace();
  label.textContent = workspace.name;
} else {
  label.textContent = '工作區名稱未分享';
}
```

請在外層處理請求失敗。授權可能在等待回覆時撤銷。關閉面板、切換工作區、變更 Git 目錄或帳號後，清除舊畫面與代號，必要時請使用者重新選取。

| 能力 | 可以使用的資料或方法 | 限制 |
|---|---|---|
| `workspace.active` | `ctx.workspace()` 取得目前工作區名稱 | 只會在另獲 Git 授權時附短期 Git 代號及顯示名稱 |
| `git.history.read` | `ctx.git.history()`、`ctx.git.commit()` | 需搭配工作區授權。只取提交資訊與檔名，不能讀取工作檔或執行命令 |
| `selection.read` | `ctx.selection.read()` 取得已授權的一張卡、來源版本與 `ticket` | 便貼只提供文字。外掛卡須為同一外掛的相容資料版 |
| `card.propose` | `ctx.card.propose(ticket, payload)` | 需有效選取。成功回傳 `pending` 代表已送交主畫面預覽。外掛沒有最終分享結果通知 |

## 分享團隊文字卡片

本版適用同一團隊的主白板。從便貼分享會保留原便貼並建立新卡，選取自己的相容卡片則更新原卡。草稿僅有標題和 1 至 12 行文字。詳見[格式與長度](sdk-guide.md#團隊文字卡片)。

- 標明分享目的。讓使用者核對全部文字，避免把未選內容、憑證或本機路徑放入草稿。
- 收到版本衝突就重新讀取並預覽。送出後結果未知時，先查白板或由主程式重試原操作。
- 其他成員可以在 Web 讀預覽、拖曳、重開。修改清單內容需要安裝相容外掛。缺少可用預覽時，Web 顯示外掛識別碼和提示。
- 未開放任意檔案、終端或外部網路。外掛內請使用 `textContent` 或 React 的一般文字節點呈現使用者輸入。

參閱[完整團隊卡片契約](card-contract.md)了解票券生命週期、格式及錯誤。開發時使用[額外能力檢查器](author-tooling.md)驗證已知權限、最低 Host API 和相依能力。`ctx.has()` 反映啟用時核准的能力；後續請求仍可能被撤權。
