# 觀念說明

**繁體中文** · [English](concepts.en.md) · [简体中文](concepts.zh-CN.md) · [日本語](concepts.ja.md)

[開發者首頁](../README.md) · [快速開始](quickstart.md) · [操作指南](guides.md) · [API 參考](api-reference.md)

設計外掛之前請先讀這頁。它說明哪些東西在哪裡執行、誰同意什麼、資料能留多久。

## 有哪些部分

```mermaid
flowchart LR
    P["外掛面板<br/>你的程式"] <-->|"ctx"| D["Pawprint Desktop<br/>宿主"]
    U(["使用者"]) -->|"同意"| D
    D -->|"讀取提交紀錄"| G["本機 Git 資料夾"]
    D <-->|"一次一張卡"| B["團隊白板<br/>在網頁服務上"]
    W["組員的瀏覽器"] <--> B
```

| 部分 | 是什麼 |
|---|---|
| Pawprint Desktop，也叫宿主 | 安裝並執行外掛的 Mac 程式。它能存取硬碟和網路，你的外掛不能。 |
| 外掛 | 你寫的程式，打包成一個 `.paw` 檔。 |
| 面板 | 外掛顯示在 Desktop 側欄的頁面。 |
| SDK | npm 套件 `@pawprint/plugin-sdk`，提供型別、`ctx` 物件和 `pawplugin` 建置工具。 |
| Host API | Desktop 提供給外掛的一組方法，有自己的版本號。SDK 會替你呼叫。 |
| 團隊白板 | Pawprint 網頁服務上的共用白板，組員用瀏覽器打開。 |

外掛只在 Desktop 執行。網頁白板不會載入外掛程式，只會把分享出來的卡片顯示成純文字。

## 面板的一生

1. 使用者打開面板或按下指令。Desktop 開一個全新的空白頁，載入你的程式。
2. 執行 `activate(ctx)`，必須在 5 秒內完成。
3. 面板會一直執行，直到被停止。回到外掛清單只是把面板藏起來，你的程式還在跑。
4. 面板停止時，`ctx` 立刻失效，接著 `deactivate()` 最多有 300 ms 可以清理。如果是當掉或出錯，不會呼叫 `deactivate()`。

這些動作會停止面板：關閉面板、打開同一外掛的另一個面板、停用、更新或移除外掛、切換工作區、結束 Desktop。更換或解除 Git 資料夾，也會停止並停用有 `git.history.read` 權限的外掛。

只要有一個沒接住的錯誤，或沒處理的 Promise 拒絕，面板也會停止。Desktop 會顯示 `外掛已停止` 和[停止代碼](errors-and-limits.md#面板停止代碼)。事件處理函式裡的每個 `await` 都要用 `try`/`catch` 包起來。

一個外掛同時只有一個執行中的面板。指令一律送到 manifest 裡的第一個面板。

## 權限

外掛一開始拿不到任何使用者資料。它在 `manifest.json` 列出想要的權限，由使用者決定。

- `permissions` 是必要權限。使用者全部接受，或是不啟用。
- `optionalPermissions` 是選用權限。只有一個預設不勾的核取方塊，勾了就全部給。沒拿到時外掛也要能用。
- 用 `ctx.has()` 檢查有沒有拿到。之後的呼叫仍可能失敗，因為授權隨時可能結束。

一次同意只對一個工作區裡的同一份套件有效。套件內容變了、工作區換了，使用者都要重新同意。會讀 Git 的外掛，在換資料夾或重開 Desktop 後也要重新同意。

完整清單見[權限與版本](permissions.md)。

## 沙盒

沙盒是限制程式能做什麼的封閉環境。每個面板都在自己的沙盒裡執行。

| 可以用 | 不能用 |
|---|---|
| DOM、行內樣式、SVG、canvas | 任何網路：`fetch`、WebSocket、WebRTC、遠端圖片。字型檔也不行，包括 `data:` 字型 |
| `data:` 網址的圖片 | 攝影機、麥克風、螢幕擷取、定位、通知 |
| 打包在套件裡的 JavaScript | Node.js、檔案、其他程式、Desktop 的頁面 |
| 面板執行期間的記憶體 | 持久儲存。`localStorage` 每次都從空的開始 |
| | 內嵌頁框、worker、開新視窗、換頁、送出表單、`alert`、`confirm`、`prompt`、下載 |
| | `eval`、WebAssembly、瀏覽器開發者工具 |

面板寬 360 CSS 像素，高度跟著視窗走。內容較長時請讓它可以捲動。

## 把卡片分享給團隊
<a id="team-card-flow"></a>

外掛永遠不能自己寫入團隊白板。它把草稿交給 Desktop，由使用者確認。

```mermaid
sequenceDiagram
    actor U as 使用者
    participant D as Desktop
    participant P as 外掛面板
    participant B as 團隊白板
    U->>D: 登入，選一張卡並允許讀取
    P->>D: ctx.selection.read()
    D-->>P: 卡片內容和票券
    P->>D: ctx.card.propose(ticket, payload)
    D-->>P: status: pending
    D->>U: 顯示草稿的全部文字
    alt 使用者取消
        U->>D: 取消
        D->>D: 丟棄草稿
    else 使用者確認
        U->>D: 確認
        D->>B: 來源卡片沒變才寫入
    end
```

- **票券**（ticket）是代表這一次同意的隨機值，不是卡片 ID。
- `pending` 表示草稿正在等使用者。使用者最後怎麼決定，外掛不會收到通知。
- 只要離開面板，就算只是回到外掛清單，團隊白板也會斷線，草稿會被丟掉。按下指令也一樣。

詳細規則見[卡片契約](card-contract.md)。

## 信任

套件沒有簽章，Desktop 會把每個外掛都標成來源未驗證。ID 裡的發布者名稱，例如 `team.hello` 的 `team`，只是自稱。校驗碼能證明檔案沒被改過，不能證明是誰做的。只安裝你信任的人給的套件。
