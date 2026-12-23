# 操作指南

**繁體中文** · [English](guides.en.md) · [简体中文](guides.zh-CN.md) · [日本語](guides.ja.md)

[開發者首頁](../README.md) · [快速開始](quickstart.md) · [API 參考](api-reference.md) · [測試與交付](testing.md)

每一節解決一件事。這裡假設你已經用[建立工具](quickstart.md#5-用自己的-id-建立外掛)做好專案。除非範例以 `import` 開頭，否則都放在 `activate(ctx)` 裡。

## 加一個指令

指令是外掛清單上的一顆按鈕。按下後會打開第一個面板，並呼叫你的處理函式。

按下指令時，Desktop 會先中斷團隊白板的連線。所以指令的處理函式不能讀取團隊卡片，也不能提出草稿。這兩件事請用面板裡的按鈕。

1. 在 `manifest.json` 的 `contributes.commands` 宣告。

   ```json
   { "id": "refresh", "title": "Refresh" }
   ```

2. 在 `activate` 裡處理。兩邊的 ID 要相同。沒有處理函式的指令按了不會有反應。

   ```ts
   ctx.onCommand('refresh', () => {
     status.textContent = 'Refreshed at ' + new Date().toLocaleTimeString();
   });
   ```

3. 執行 `npm run build`。如果 `pawplugin dev` 正在跑，要重新啟動，因為它只讀一次 manifest。

## 使用選用權限

把權限列在 `optionalPermissions`，然後處理三種情況：有拿到、沒拿到、等待途中失去。

```ts
async function showWorkspace() {
  if (!ctx.has('workspace.active')) {
    status.textContent = 'Workspace name not shared';
    return;
  }
  try {
    status.textContent = (await ctx.workspace()).name;
  } catch {
    status.textContent = 'Workspace name is unavailable';
  }
}
await showWorkspace();
```

## 讀取 Git 歷史

外掛可以讀取使用者在 Desktop 選定的一個資料夾的提交紀錄。它不能讀檔案內容、不能修改任何東西，也不能連到遠端。

1. 在 `manifest.json` 設定最低 Host API 和兩個必要權限。請刪掉 `optionalPermissions`，因為同一個權限只能出現一次。

   ```json
   {
     "hostApi": "^1.1.0",
     "permissions": ["workspace.active", "git.history.read"]
   }
   ```

2. 讀第一頁，再跟著 `next` 往下讀，直到它是 `null`。

   ```ts
   async function loadHistory() {
     const { git } = await ctx.workspace();
     if (!git) return [];
     const rows: GitRow[] = [];
     let cursor: string | null = null;
     do {
       const page: HistoryPage = await ctx.git.history(git.workspace, null, cursor, 50);
       rows.push(...page.rows);
       cursor = page.next;
     } while (cursor && rows.length < 500);
     return rows;
   }
   ```

3. 讀一筆提交的詳情。很長的訊息和檔案清單也會分頁。

   ```ts
   async function loadCommit(workspace: string, version: string, sha: string) {
     let message = '';
     const files: GitFile[] = [];
     let cursor: string | null = null;
     do {
       const page: CommitPage = await ctx.git.commit(workspace, version, sha, cursor);
       message += page.message;
       files.push(...page.files);
       cursor = page.next;
     } while (cursor);
     return { message, files };
   }
   ```

4. 處理錯誤。代碼是 `history_changed` 時，表示讀取途中儲存庫變了。請清掉舊資料，從第一頁重讀。

   ```ts
   try {
     await loadHistory();
   } catch (error) {
     const code = error instanceof Error ? error.message : 'failed';
     status.textContent = code === 'history_changed' ? 'History changed. Reload.' : 'Git: ' + code;
   }
   ```

請使用者先在 Desktop 按 `選取 Git 資料夾`，選好儲存庫的根目錄，再同意啟用外掛。啟用後才選資料夾會停用外掛，要重新同意一次。請看[支援的儲存庫](api-reference.md#支援的儲存庫)。完整範例是 [GitGraph](../examples/gitgraph/README.md)。

## 把文字卡片分享給團隊

使用者從團隊白板允許一張卡，你的面板把它變成草稿，再由使用者在 Desktop 確認。請先讀[分享如何運作](concepts.md#team-card-flow)。

1. 在 `manifest.json` 設定這些欄位。刪掉 `optionalPermissions`。沒有要處理指令的話，把 `contributes.commands` 設成 `[]`。讀卡和提出草稿要由面板裡的按鈕觸發，不能用指令，因為按下指令時團隊白板已經斷線。

   ```json
   {
     "hostApi": "^1.2.0",
     "permissions": ["selection.read", "card.propose"]
   }
   ```

2. 用專案內附的範例取代面板。在 Windows 命令提示字元，第一行請改成 `copy testing\team-card-panel.tsx src\main.tsx`。

   ```sh
   cp testing/team-card-panel.tsx src/main.tsx
   npm run build
   npm test
   ```

3. 修改這份[範例面板](../testing/team-card-panel.tsx)。它的核心很短。

   ```ts
   const card = await ctx.selection.read();
   const draft: CardPayload = card.kind === 'note'
     ? { title: 'Tasks', lines: card.text.split('\n').map((line) => line.trim()).filter(Boolean) }
     : card.payload;
   await ctx.card.propose(card.ticket, draft);
   status.textContent = 'Draft sent. Confirm it in the main window.';
   ```

4. 提案前先檢查文字。[card-payload.ts](../testing/card-payload.ts) 的 `isCardPayload()` 用的規則和 Desktop 相同。不合格就讓使用者自己改，不要偷偷截斷。
5. 呼叫 `propose` 之後，介面上不要寫「已分享」，因為外掛不知道結果。請使用者去看主畫面。

使用者在 Desktop 的操作：

> 需要 Pawprint Desktop 和一個團隊。已對照 Desktop 原始碼，這一版文件沒有在程式裡實際操作。

1. 打開你的面板，貼上團隊白板的完整網址，按 `開啟團隊白板`。網址長得像 `https://your-host/teams/<team-id>/board`。
2. 在新視窗登入，並讓視窗保持開啟。
3. 按 `讀取團隊卡片`，選一張卡，按 `允許讀取這張卡`。
4. 用你的面板做出草稿。
5. 核對全部文字，再按 `確認分享` 或 `取消分享`。

完整範例是[任務清單](../examples/field-tasks/README.md)。

## 使用 React

建立專案時把 `dom` 換成 `react`。範本從 `@pawprint/plugin-sdk/base` 匯入，這個入口沒有 Pawprint 的資料方法。要用 `ctx.workspace()`、`ctx.git`、`ctx.selection` 或 `ctx.card`，請改從 `@pawprint/plugin-sdk` 匯入。

```tsx
import { definePlugin } from '@pawprint/plugin-sdk';
import { createRoot } from 'react-dom/client';

const view = createRoot(document.getElementById('root')!);

definePlugin({
  activate(ctx) {
    const draw = (name: string) => view.render(<main>{name}</main>);
    draw('Panel ready');
    if (ctx.has('workspace.active')) {
      ctx.workspace().then((workspace) => draw(workspace.name), () => draw('Unavailable'));
    }
  },
  deactivate() {
    view.unmount();
  },
});
```

## 在既有專案加入 SDK

不能用建立工具時才用這個方法。把 [SDK 壓縮檔](../sdk/pawprint-plugin-sdk-1.2.0.tgz)複製到空資料夾，在那裡執行。

```sh
npm init -y
npm pkg set type=module
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz typescript@5.9.3
npx --no-install pawplugin init demo.hello dom
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.hello.paw
```

- 資料夾裡已經有 `manifest.json`、`src` 或 `dist` 時，`pawplugin init` 會停止。這時請從[範本](../templates/dom/README.md)手動複製檔案。
- `pawplugin` 不檢查型別。請複製 [tsconfig.json](../templates/dom/tsconfig.json)，再執行 `npx --no-install tsc --noEmit`。
- `pawplugin` 不檢查權限名稱。請複製 [check-author.ts](../tools/check-author.ts)，再執行 `node check-author.ts manifest.json`。專案必須設定 `type=module`，上面的指令已經設好。
- 請保留 `--no-install`。少了它，`npx` 可能下載到同名但無關的套件。

## 邊改邊看

> 載入資料夾需要 Pawprint Desktop。已對照 Desktop 原始碼，這一版文件沒有在程式裡實際操作。

1. 執行 `npm run dev`。原始檔一有變動，它就重建 `dist`。它不檢查型別、不開視窗，也不產生 `.paw`。按 Ctrl+C 停止。
2. 在 Desktop 右側的外掛清單按 `開發者模式`，選擇含有 `manifest.json` 的資料夾。看不到清單時才按 `外掛`。
3. 每次重建後按 `重新載入`，並同意新版本。在那之前 Desktop 會繼續用舊的那份。
4. 改了 `manifest.json` 之後，要先重新啟動 `npm run dev`。

面板裡不能開瀏覽器開發者工具。除錯時請把訊息寫在自己的面板上。開發者模式下，外掛清單的 `最近請求` 也會顯示最後一次呼叫和結果。

同一個外掛 ID 只能有一個來源。要在資料夾和同 ID 的 `.paw` 之間切換，請先移除已安裝的那個。
