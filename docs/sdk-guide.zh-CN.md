# Pawprint 插件 SDK 1.2

[繁體中文](sdk-guide.md) · [English](sdk-guide.en.md) · **简体中文** · [日本語](sdk-guide.ja.md)

[开发者首页](../README.zh-CN.md) · [权限与兼容性](permissions.zh-CN.md) · [安装与测试](testing.zh-CN.md) · [作者工具与验收](author-tooling.zh-CN.md) · [团队卡片契约](card-contract.zh-CN.md)

准备 Node.js 22.18 或更新版本及 [SDK 1.2.0 压缩包](../sdk/pawprint-plugin-sdk-1.2.0.tgz)。桌面操作以 Pawprint Desktop 0.3.0 为准。此版用本地文件分发。下列两个示例各用一个空目录，先复制 SDK 压缩包，再运行指令。若想直接使用附带锁文件和构建命令的模板，请用[开发包创建工具](../README.zh-CN.md#创建第一个插件)。

## 原生 DOM

优先使用[开发包的创建工具](../README.zh-CN.md#创建第一个插件)，会自动附带类型配置和验证工具。如果只有 SDK 压缩包，在空目录运行以下命令，并将 [DOM tsconfig.json](../templates/dom/tsconfig.json) 保存到项目根目录。

```sh
npm init -y
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz typescript@5.9.3
npx --no-install pawplugin init demo.hello dom
npx --no-install tsc --noEmit
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.hello.paw
```

按照[作者工具指南](author-tooling.zh-CN.md)执行额外的 manifest 能力检查。在「外掛 → 開發者模式」选择包含 `manifest.json` 的目录。未授权显示 `Panel ready`，同意可选权限后才显示工作区名称。按「打聲招呼」测试命令。

## React

在另一个空目录中使用 SDK 压缩包及 [React tsconfig.json](../templates/react/tsconfig.json)。

```sh
npm init -y
npm install --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz react@19.3.1 react-dom@19.3.1
npm install --ignore-scripts --save-dev typescript@5.9.3 @types/react@19.3.3 @types/react-dom@19.3.0
npx --no-install pawplugin init demo.react react
npx --no-install tsc --noEmit
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.react.paw
```

React 模板只导入 `@pawprint/plugin-sdk/base`。已用最小测试适配器与 Pawprint 适配器验证。其他产品的实际集成待验证。

## 修改与交付

- 修改 `src/main.tsx` 和 `src/panel.html`，用 `npx --no-install pawplugin dev` 监听来源。修改 manifest 后重新启动构建工具。每次构建完成后在 Desktop 按「重新載入」，重新核对插件包与授权。取消会继续沿用旧快照。开发模式可以看最近的工作区请求结果与故障代码。
- `npx --no-install pawplugin pack` 会重新构建并输出 `<id>.paw`。`check` 不带文件名时验文件夹，带文件名时验封装。将文件交给用户从「安裝套件」选择。同一 ID 变更来源前先移除旧版。发行前可另外核对 SHA-256 摘要，摘要本身无法证明作者身份。
- `.paw` 是上限 4 MiB 的 UTF-8 JSON，包含 manifest、files 与 digest。每个插件只有一个 `dist/*.js` 入口与 1 至 12 个侧栏 HTML，文件名限英数、下划线及连字符。JS 依赖需全部打包，样式放在 HTML 或程序内。外部网络、安装脚本、任意文件与终端均未开放。不要将密钥放入前端套件。

## API

`definePlugin({ activate, deactivate })` 会在打开面板时调用 `activate(ctx)`。指令从第一个面板进入。每个插件同时保留一个面板。「外掛清單」保留运行状态，「關閉面板」会收回信道。停用、切换工作区或移除会撤销访问。`deactivate` 最多有 300 毫秒可清理，请随时准备处理非预期结束。

| 接口 | 行为 |
|---|---|
| `ctx.has(key)` | 返回启用时授予的能力。后续请求仍可能因撤权失败。 |
| `ctx.onCommand(id, fn)` | 接收已声明的指令。调用返回对象的 `dispose()` 解除绑定。 |
| `ctx.onEvent(key, fn)` | 订阅产品适配器允许的事件。可个别解除。 |
| `@pawprint/plugin-sdk` 的 `ctx.workspace()` | 须申请 `workspace.active`，默认返回 `{name}`，获准读取 Git 时另含 `git`。请处理由于拒绝或撤销授权而被拒绝的 Promise。 |
| `ctx.onWorkspaceChanged(fn)` | 工作区名称变更时提示插件重新查询。预览版两个本地工作区的名称固定，切换会终止旧面板，须重新授权。 |

以 `publisher.name` 作为插件 ID，名称使用小写英数、连字符、点分段，每段首字须为字母。`hostApi` 接受精确版号或 `^1.0.0` 形式的稳定兼容版。必要能力放 `permissions`，可降级的能力放 `optionalPermissions`。未签名私用安装包只供可信来源试用。

## 本地 Git 只读能力

在 manifest 使用 `"hostApi": "^1.1.0"`，同时申请 `workspace.active` 和 `git.history.read`。用户在 Desktop 选择 Git 根目录，再完成启用。更换目录、工作区或重新启动须重新确认。只传文件夹显示名称与此次启用的短期令牌，插件无法传入任何路径或命令。

```ts
const active = await ctx.workspace();
if (active.git) {
  const { workspace } = active.git;
  const page = await ctx.git.history(workspace, null, null, 50);
  if (page.rows.length) {
    const detail = await ctx.git.commit(workspace, page.version, page.rows[0].sha);
  }
}
```

- `history(workspace, ref, cursor, limit)` 接受返回的完整引用名称，或以 null 合并本地分支、远程追踪引用、标签及 HEAD。limit 为 1 至 50。用同一组参数与 `next` 续读，时间字段为 Unix 秒。版本、目标或授权不同时舍弃旧页。
- `commit(workspace, version, sha, cursor)` 只收目前已加载的完整 SHA。以 `next` 接续拼合消息及文件名，直到 null。合并提交以第一个父提交为基准，根提交与空树比。文件状态 A、D、M、T 分别表示添加、删除、修改与类型变更。更名以删除和添加表示。无文件内容。
- 错误由 Promise 拒绝，`Error.message` 采 [GitError](../sdk/types/git.ts) 或宿主错误码。遇到 `history_changed`、`workspace_changed` 或 `cancelled` 时清除旧界面并重新查找或提示重新授权。空库、未指定与不支持的目录分别为 `empty`、`no_workspace`、`not_git`。
- 选择可信的本地完整 Git 工作目录。macOS 预览版使用 `/usr/bin/git`，此前使用 Git 2.54 验证。排除链接工作树、裸库、浅克隆、元数据符号链接、额外配置文件引用与外部对象库。上限为 1,024 个 Git 引用、128 KiB 的引用数据、250,000 个元数据目录条目、Git 单次输出 4 MiB、每次回复 256 KiB、每个面板最近 256 个游标。请依上限处理错误。未提供远程操作或工作树写入。

## 团队文本卡片

先阅读[完整卡片契约](card-contract.zh-CN.md)，了解 ticket、`pending`、错误、源版本、文本格式与取消后如何重试。在开发包根目录创建自己的 DOM 项目。

```sh
node tools/create.ts dom my.tasks
cd my.tasks
npm ci --ignore-scripts
```

修改 `manifest.json` 的以下字段，保留现有 entry 和 panels，将 `contributes.commands` 设为 `[]`，并删除 `optionalPermissions`。

```json
{
  "hostApi": "^1.2.0",
  "permissions": ["selection.read", "card.propose"]
}
```

将附带的[最小文本卡片面板](../testing/team-card-panel.tsx)复制覆盖到新项目的 `src/main.tsx`，即 `cp testing/team-card-panel.tsx src/main.tsx`。它只使用 SDK 和公开卡片验证器，可以读取授权便签或自己的兼容插件卡，编辑文本、分行验证 payload，提交提案前重新核对来源并保留草稿。结果不明时会提示用户先查看主界面。执行以下命令。

```sh
npm run build
npm test
```

从「外掛 → 安裝套件」安装 `my.tasks.paw`。Desktop 主界面连接可信的团队主白板网址（`https://你的主机/teams/团队标识码/board`，本地测试可用 HTTP 环回地址），在独立窗口登录并保持打开。读取团队卡片，选一张再按「允許讀取這張卡」，在面板按 Load authorized card，检查内容后按 Send draft for preview，到主界面确认或取消。确认后到 Web 白板查看内容。读取自己的兼容原卡可以更新；从便签提交提案会创建新卡。

[作者工具与测试](author-tooling.zh-CN.md)说明固定版本下载、Desktop 预览申请、面板限制、模拟宿主和双设备验收。
