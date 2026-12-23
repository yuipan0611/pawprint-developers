# 操作指南

[繁體中文](guides.md) · [English](guides.en.md) · **简体中文** · [日本語](guides.ja.md)

[开发者首页](../README.zh-CN.md) · [快速开始](quickstart.zh-CN.md) · [API 参考](api-reference.zh-CN.md) · [测试与交付](testing.zh-CN.md)

每一节解决一件事。这里假设你已经用[创建工具](quickstart.zh-CN.md#5-用自己的-id-创建插件)做好项目。除非示例以 `import` 开头，否则都放在 `activate(ctx)` 里。

## 加一个命令

命令是插件列表上的一个按钮。按下后会打开第一个面板，并调用你的处理函数。

按下命令时，Desktop 会先断开团队白板的连接。所以命令的处理函数不能读取团队卡片，也不能提出草稿。这两件事请用面板里的按钮。

1. 在 `manifest.json` 的 `contributes.commands` 声明。

   ```json
   { "id": "refresh", "title": "Refresh" }
   ```

2. 在 `activate` 里处理。两边的 ID 要相同。没有处理函数的命令按了不会有反应。

   ```ts
   ctx.onCommand('refresh', () => {
     status.textContent = 'Refreshed at ' + new Date().toLocaleTimeString();
   });
   ```

3. 运行 `npm run build`。如果 `pawplugin dev` 正在跑，要重新启动，因为它只读一次 manifest。

## 使用可选权限

把权限列在 `optionalPermissions`，然后处理三种情况：有拿到、没拿到、等待途中失去。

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

## 读取 Git 历史

插件可以读取用户在 Desktop 选定的一个文件夹的提交记录。它不能读文件内容、不能修改任何东西，也不能连到远程。

1. 在 `manifest.json` 设置最低 Host API 和两个必要权限。请删掉 `optionalPermissions`，因为同一个权限只能出现一次。

   ```json
   {
     "hostApi": "^1.1.0",
     "permissions": ["workspace.active", "git.history.read"]
   }
   ```

2. 读第一页，再跟着 `next` 往下读，直到它是 `null`。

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

3. 读一个提交的详情。很长的消息和文件列表也会分页。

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

4. 处理错误。代码是 `history_changed` 时，表示读取途中仓库变了。请清掉旧数据，从第一页重读。

   ```ts
   try {
     await loadHistory();
   } catch (error) {
     const code = error instanceof Error ? error.message : 'failed';
     status.textContent = code === 'history_changed' ? 'History changed. Reload.' : 'Git: ' + code;
   }
   ```

请用户先在 Desktop 按 `選取 Git 資料夾`，选好仓库的根目录，再同意启用插件。启用后才选文件夹会禁用插件，要重新同意一次。请看[支持的仓库](api-reference.zh-CN.md#支持的仓库)。完整示例是 [GitGraph](../examples/gitgraph/README.zh-CN.md)。

## 把文字卡片分享给团队

用户从团队白板允许一张卡，你的面板把它变成草稿，再由用户在 Desktop 确认。请先读[分享如何运作](concepts.zh-CN.md#team-card-flow)。

1. 在 `manifest.json` 设置这些字段。删掉 `optionalPermissions`。没有要处理命令的话，把 `contributes.commands` 设成 `[]`。读卡和提出草稿要由面板里的按钮触发，不能用命令，因为按下命令时团队白板已经断线。

   ```json
   {
     "hostApi": "^1.2.0",
     "permissions": ["selection.read", "card.propose"]
   }
   ```

2. 用项目内附的示例取代面板。在 Windows 命令提示符，第一行请改成 `copy testing\team-card-panel.tsx src\main.tsx`。

   ```sh
   cp testing/team-card-panel.tsx src/main.tsx
   npm run build
   npm test
   ```

3. 修改这份[示例面板](../testing/team-card-panel.tsx)。它的核心很短。

   ```ts
   const card = await ctx.selection.read();
   const draft: CardPayload = card.kind === 'note'
     ? { title: 'Tasks', lines: card.text.split('\n').map((line) => line.trim()).filter(Boolean) }
     : card.payload;
   await ctx.card.propose(card.ticket, draft);
   status.textContent = 'Draft sent. Confirm it in the main window.';
   ```

4. 提案前先检查文字。[card-payload.ts](../testing/card-payload.ts) 的 `isCardPayload()` 用的规则和 Desktop 相同。不合格就让用户自己改，不要偷偷截断。
5. 调用 `propose` 之后，界面上不要写“已分享”，因为插件不知道结果。请用户去看主界面。

用户在 Desktop 的操作：

> 需要 Pawprint Desktop 和一个团队。已对照 Desktop 源代码，这一版文档没有在程序里实际操作。

1. 打开你的面板，粘贴团队白板的完整网址，按 `開啟團隊白板`。网址长得像 `https://your-host/teams/<team-id>/board`。
2. 在新窗口登录，并让窗口保持打开。
3. 按 `讀取團隊卡片`，选一张卡，按 `允許讀取這張卡`。
4. 用你的面板做出草稿。
5. 核对全部文字，再按 `確認分享` 或 `取消分享`。

完整示例是[任务清单](../examples/field-tasks/README.zh-CN.md)。

## 使用 React

创建项目时把 `dom` 换成 `react`。模板从 `@pawprint/plugin-sdk/base` 导入，这个入口没有 Pawprint 的数据方法。要用 `ctx.workspace()`、`ctx.git`、`ctx.selection` 或 `ctx.card`，请改从 `@pawprint/plugin-sdk` 导入。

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

## 在既有项目加入 SDK

不能用创建工具时才用这个方法。把 [SDK 压缩包](../sdk/pawprint-plugin-sdk-1.2.0.tgz)复制到空文件夹，在那里运行。

```sh
npm init -y
npm pkg set type=module
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz typescript@5.9.3
npx --no-install pawplugin init demo.hello dom
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.hello.paw
```

- 文件夹里已经有 `manifest.json`、`src` 或 `dist` 时，`pawplugin init` 会停止。这时请从[模板](../templates/dom/README.zh-CN.md)手动复制文件。
- `pawplugin` 不检查类型。请复制 [tsconfig.json](../templates/dom/tsconfig.json)，再运行 `npx --no-install tsc --noEmit`。
- `pawplugin` 不检查权限名称。请复制 [check-author.ts](../tools/check-author.ts)，再运行 `node check-author.ts manifest.json`。项目必须设置 `type=module`，上面的命令已经设好。
- 请保留 `--no-install`。少了它，`npx` 可能下载到同名但无关的 npm 包。

## 边改边看

> 加载文件夹需要 Pawprint Desktop。已对照 Desktop 源代码，这一版文档没有在程序里实际操作。

1. 运行 `npm run dev`。源文件一有变动，它就重建 `dist`。它不检查类型、不开窗口，也不生成 `.paw`。按 Ctrl+C 停止。
2. 在 Desktop 右侧的插件列表按 `開發者模式`，选择含有 `manifest.json` 的文件夹。看不到列表时才按 `外掛`。
3. 每次重建后按 `重新載入`，并同意新版本。在那之前 Desktop 会继续用旧的那份。
4. 改了 `manifest.json` 之后，要先重新启动 `npm run dev`。

面板里不能开浏览器开发者工具。调试时请把消息写在自己的面板上。开发者模式下，插件列表的 `最近請求` 也会显示最后一次调用和结果。

同一个插件 ID 只能有一个来源。要在文件夹和同 ID 的 `.paw` 之间切换，请先移除已安装的那个。
