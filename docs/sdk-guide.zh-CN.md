# Pawprint 插件 SDK 1.2

[繁體中文](sdk-guide.md) · [English](sdk-guide.en.md) · **简体中文**

[开发者首页](../README.zh-CN.md) · [权限与兼容性](permissions.zh-CN.md) · [安装与测试](testing.zh-CN.md)

准备 Node.js 22.18 或更新版本及 [SDK 1.2.0 压缩包](../sdk/pawprint-plugin-sdk-1.2.0.tgz)。桌面操作以 Pawprint Desktop 0.3.0 为准。此版用本地文件分发。下列两个示例各用一个空目录，先复制 SDK 压缩包，再运行指令。若想直接使用附带锁文件和构建命令的模板，请用[开发包创建工具](../README.zh-CN.md#创建第一个插件)。

## 原生 DOM

```sh
npm init -y
npm install --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz
npx --no-install pawplugin init demo.hello dom
npx --no-install pawplugin build
npx --no-install pawplugin check
```

在「外掛 → 開發者模式」选择含 `manifest.json` 的目录，确认名称、工作区与权限。无授权时示范面板显示 `Panel ready`。同意可选权限后才显示工作区名称。按「打聲招呼」测试指令。

## React

```sh
npm init -y
npm install --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz react@19.3.1 react-dom@19.3.1
npm install --ignore-scripts --save-dev typescript@5.9.3 @types/react@19.3.3 @types/react-dom@19.3.0
npx --no-install pawplugin init demo.react react
npx --no-install pawplugin pack
npx --no-install pawplugin check demo.react.paw
```

React 模板只加载 `@pawprint/plugin-sdk/base`。宿主只要支持兼容的指令和面板就能加载这份构建。已用最小测试适配器与 Pawprint 适配器验证，其他产品待实际集成。

## 修改与交付

- 修改 `src/main.tsx` 和 `src/panel.html`，用 `npx --no-install pawplugin dev` 监听来源。修改 manifest 后重新启动构建工具。每次构建完成后在 Desktop 按「重新載入」，重新核对插件包与授权。取消会继续沿用旧快照。开发模式可以看最近的工作区请求结果与故障代码。
- `npx --no-install pawplugin pack` 会重新构建并输出 `<id>.paw`。`check` 不带文件名时验文件夹，带文件名时验封装。将文件交给用户从「安裝套件」选择。同一 ID 变更来源前先移除旧版。发行前可另外核对 SHA-256 摘要，摘要本身无法证明作者身份。
- `.paw` 是上限 4 MiB 的 UTF-8 JSON，包含 manifest、files 与 digest。每个插件只有一个 `dist/*.js` 入口与 1 至 12 个侧栏 HTML，文件名限英数、下划线及连字符。JS 依赖需全部打包，样式放在 HTML 或程序内。外部网络、安装脚本、任意文件与终端均未开放。不要将密钥放入前端套件。

## API

`definePlugin({ activate, deactivate })` 会在打开面板时调用 `activate(ctx)`。指令从第一个面板进入。每个插件同时保留一个面板。「外掛清單」保留运行状态，「關閉面板」会收回信道。停用、切换工作区或移除会撤销访问。`deactivate` 最多有 300 毫秒可清理，请随时准备处理非预期结束。

| 接口 | 行为 |
|---|---|
| `ctx.has(key)` | 同时具备宿主能力与授权才返回 true。 |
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

适用于支持团队卡片的 Desktop 0.3.0 和团队服务。插件只需此 SDK、开发者自己的程序和一般打包工具。从原生 DOM 模板开始，在 manifest 设置 `"hostApi": "^1.2.0"`、`"permissions": ["selection.read","card.propose"]`，移除模板的 `optionalPermissions`。保留既有入口和侧栏，将 `src/main.tsx` 换成以下最小示例。

```ts
import { definePlugin } from '@pawprint/plugin-sdk';

definePlugin({
  activate(ctx) {
    const button = document.createElement('button');
    const status = document.createElement('p');
    button.textContent = '预览任务卡';
    document.getElementById('root')!.append(button, status);
    button.onclick = async () => {
      try {
        const selected = await ctx.selection.read();
        const payload = selected.kind === 'note'
          ? { title: '任务', lines: [selected.text.trim()] }
          : selected.payload;
        await ctx.card.propose(selected.ticket, payload);
        status.textContent = '请回到桌面主窗口确认分享。';
      } catch {
        status.textContent = '请先选择并允许读取一张单行短便签，或检查文本长度。';
      }
    };
  },
});
```

运行 `npx --no-install pawplugin pack`，再用 `npx --no-install pawplugin check demo.hello.paw` 验证。文件名依你设置的 ID 而定。

1. 用户从「安裝套件」核对权限后打开面板。桌面主窗口粘贴信任的 `https://你的主机/teams/团队标识符/board`，在独立窗口登录。测试可用 HTTP 回环地址。窗口须保持打开。
2. 回主窗口按「讀取團隊卡片」，选择一张便签，检查文本后按「允許讀取這張卡」。示例使用单行 160 个 UTF-16 代码单元内的纯文本。从同一白板选择自己兼容的插件卡片可更新原件。
3. 按插件内的“预览任务卡”。在主窗口确认账号、白板、插件、来源及全部分享文本。取消时不送出。确认后由团队服务核对写入范围。另一位成员只须打开 Web 团队白板，就能查看和拖动。
4. 切换工作区、关闭连接或面板后需重新选择。更新权限、版本或重新安装时，请重新检查授权。兼容性测试至少涵盖未授权读取、取消分享、来源改版、重送和未安装用户移动后重新打开。

| 接口 | 公开契约 |
|---|---|
| `ctx.selection.read()` | 异步返回 `ticket`、`version` 及所选卡片。便签只有 `kind: 'note'` 与 `text`，原卡只有 `kind: 'plugin-card'`、`schemaVersion: 1` 与 `payload`。不传账号、组别、凭证、其他卡片或回复。便签文本 JSON 编码后最多 8,000 字节。 |
| `ctx.card.propose(ticket, payload)` | 提出一次草稿，成功返回 `{ status: 'pending' }`，仍待用户操作。插件无权指定作者、板、位置、目标 ID 或替用户确认。失败需重新核对选择及版本。 |
| `CardPayload` | 仅有 `{ title: string, lines: string[] }`。标题为 1 至 80 个 UTF-16 代码单元，1 至 12 行文本，每行 1 至 160 个代码单元。每行去除头尾空白。拒绝控制字符、尖括号、网址及额外字段。宿主用换行串接全部字段作静态预览。 |

请使用 `textContent` 呈现选择文本。已交给插件的数据可能仍存在该面板内存。处理另一张敏感卡片前请关闭面板，仅使用信任的套件。插件可收到 `denied`、`cancelled`、`failed`、`timeout` 或 `invalid` 等拒绝结果，请保留用户未送出的变更并允许重试。旧版或宿主缺少能力时应停用相应功能。
