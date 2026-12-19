# 團隊文字卡片契約 · Host API 1.2.0

**繁體中文** · [English](card-contract.en.md) · [简体中文](card-contract.zh-CN.md) · [日本語](card-contract.ja.md)

[開發者首頁](../README.md) · [SDK 指南](sdk-guide.md) · [測試工具](author-tooling.md)

本頁描述 SDK 1.2.0 與支援 `cardApi: 1` 的團隊主白板。第三方可以使用公開型別和下列行為設計外掛。所有分享由使用者在 Desktop 主畫面確認。

## 授權與來源

宣告 `hostApi: "^1.2.0"`、必要權限 `selection.read`、`card.propose`。`ctx.has()` 用於判斷啟用時授予的能力；每次請求仍可能因宿主撤權、切區或服務狀態失敗。使用者先在獨立團隊視窗登入，在主畫面按「讀取團隊卡片」，選一張卡並按「允許讀取這張卡」。

```ts
type Selection = { ticket: string; version: number } & (
  | { kind: 'note'; text: string }
  | { kind: 'plugin-card'; schemaVersion: 1; payload: CardPayload }
);
type CardPayload = { title: string; lines: string[] };
```

- `ctx.selection.read()` 只回傳已授權的一張卡。便貼可包含換行，須非空白且 `JSON.stringify(text)` 的 UTF-8 長度最多 8,000 位元組。長度符合不保證整段可直接成為 `CardPayload` 一行。
- `plugin-card` 僅限相同外掛 ID、`schemaVersion: 1`、有效文字 payload，以及預覽不存在或與 payload 衍生的文字一致。其他外掛、未知版本及不相容卡片不會出現在可選清單。
- `version` 是來源卡片版本，移動也可能改版。`ticket` 是此次單卡授權的不透明代號。SDK 不提供卡片 ID；不同授權的 ticket 或相同文字／版本不足以證明同一卡。相同有效授權下重讀回同一 ticket。不要保存 ticket、猜測卡片身分或跨面板使用。
- `schemaVersion: 1` 是宿主文字卡片資料格式的版本，與外掛 manifest 的 `version` 分開。外掛不能指定新的 schemaVersion，也無法附自己的隱藏欄位。舊客戶端可能只顯示未知版本的靜態預覽。

## 提案與票券生命週期

`ctx.card.propose(ticket, payload)` 回傳 `Promise<{status: 'pending'}>`。成功代表主畫面已建立待確認草稿。SDK 1.2 沒有分享結果事件、等待結果的 promise、草稿查詢或由程式取消／確認草稿的 API。

| 情境 | 1.2.0 的行為與作者處理 |
|---|---|
| 剛允許一張卡 | 取得新的 ticket。有效期間可多次 read；每次 read 會重新核對來源版本與帳號。 |
| 一份草稿 pending | 同一面板只能保留一份草稿，再次 propose 失敗，不能替換草稿。請保留編輯內容，引導使用者回主畫面確認或取消。 |
| 取消或成功確認 | 宿主清除選取、草稿與 ticket。重試須回主畫面重新讀取、選擇並允許。外掛收不到確認或取消結果。 |
| 確認時來源、帳號或權限變更 | 宿主拒絕寫入並清除選取。主畫面顯示需重新讀取與預覽；外掛收不到專屬衝突碼。 |
| 確認時結果未知 | 宿主保留已審閱的同一操作以便主畫面重試。請使用者查白板或由主畫面重試原操作，避免外掛另發一筆提案。若取消未知結果，仍可能已分享。 |
| reset、重新讀取／選取、登出／換帳號、斷開團隊、關閉面板、停用、換工作區 | 選取失效或現有授權無法再通過檢查。需重新授權；不能跨工作區或啟用使用票券。 |
| 請求被拒絕或逾時 | 失敗本身不保證票券消耗或草稿不存在。沒有公開的固定票券秒數；以主畫面狀態為準。先保留草稿、核對主畫面是否已有提案，再重新選取。 |

從便貼提案會保留便貼並**新增一張**外掛卡；從同一外掛的相容卡提案會更新原卡並保留位置。若從同一便貼確認兩次新提案，就可能建立兩張卡。

送出前重新讀取並比對同一 ticket、version 及內容。不同時停止，讓人重新選擇及核對草稿，不能只靠內容相等推定來源。`propose()` 準備草稿時可能尚未發現來源改版，伺服器在使用者確認的寫入交易內重新檢查版本。因此 `pending` 不能證明分享成功或資料仍是最新版。UI 可顯示「已送交主畫面預覽，請確認分享」，直到使用者自己核對結果。

## Promise 錯誤

SDK 以 rejected Promise 傳遞 `Error.message`；處理未知訊息和非 Error 的例外。以下為 Host API 1.2 的通用代碼，並無團隊卡片專屬錯誤 enum。

| 代碼 | 時機 |
|---|---|
| `denied` | 未取得需要的能力或通道已不允許該請求。 |
| `invalid` | 參數形狀／payload 無效、超過訊息限制，或回覆未通過格式驗證。 |
| `failed` | 宿主操作失敗，例如沒有有效選取、來源已改版、錯誤 ticket、已有 pending 草稿、團隊讀取失敗。無法由此碼確定是哪一種。 |
| `timeout` | 宿主操作逾時，預覽版單次橋接約 2.5 秒。結果可能不明。 |
| `cancelled` | 啟用通道已失效、撤銷、中止或 SDK 未得到有效回覆。主畫面取消分享並不會向外掛送出此碼。 |
| `busy` | 同時請求超過 8 筆或請求重複。等待目前操作，不盲目重送。 |
| `version` | 協定版本不匹配，確認 Desktop 與 SDK 相容。 |

一般請求與卡片回覆上限各 16 KiB（JSON UTF-8）。處理錯誤時保留使用者編輯，在面板顯示中性提示，請人核對主畫面後重試。具名 Git 錯誤見 SDK 的 `GitError`；團隊卡片的 `failed` 不等於 Git 的 `history_changed`。

## 文字格式與實作檢查

`CardPayload` 必須為只含 `title`、`lines` 的 JSON 物件。標題 1–80 UTF-16 單位；1–12 行，每行 1–160 UTF-16 單位。字串須非空、Unicode 完整、已去除頭尾空白；宿主會拒絕不合規內容。Emoji 可占兩個或更多單位，JavaScript `length` 為判定依據。宿主以 `[title, ...lines].join('\n')` 產生可見預覽。

每個欄位拒絕 Unicode 控制字元 `Cc`、行／段落分隔 `Zl`/`Zp`、格式控制 `Cf`（U+200D 零寬連接符除外）、`<`、`>`、不分大小寫的 `\b(?:https?|data|javascript|file):` 及任何 `//`。例如 `https:example`、`file:`、`//`、換行、Tab 都會拒絕；單獨 `example.com` 可通過此規則。這不是網址辨識服務。不要把任何私人 URL 放入分享文字。

[公開檢查函式](../testing/card-payload.ts) 的 `isCardPayload()` 可在送出前檢查同一格式；`noteLines(text)` 示範如何分割 CRLF、LF、CR、Unicode 行／段落分隔並去除空行及頭尾空白。保留原文與草稿，若分割後不符格式，讓使用者修改，不要截斷長行或偷偷丟掉超出的行。使用 `textContent` 或 React 文字節點呈現。

## 外部作者驗收

依[測試工具及驗收流程](author-tooling.md)實作以下情境：無授權、跨卡授權、空／超長／多行、取消後重授權、舊版本衝突、逾時與結果未知、同一便貼重複提案、讀取相容原卡更新及未安裝端移動後重開。測試替身可驗證 SDK 回傳及外掛端的處理；真實分享、權限 UI 與協作需用相容 Desktop、團隊服務和兩位測試成員驗收。
