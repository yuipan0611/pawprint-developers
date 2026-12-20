# 作者工具与独立验收 · 开发包 1.2.1

[繁體中文](author-tooling.md) · [English](author-tooling.en.md) · **简体中文** · [日本語](author-tooling.ja.md)

[开发者首页](../README.zh-CN.md) · [SDK 指南](sdk-guide.zh-CN.md) · [卡片契约](card-contract.zh-CN.md)

## 取得固定版本与环境

开发包 1.2.1 使用原版 SDK 1.2.0、Host API 1.2.0，新增文件与作者工具。本地需要 Node.js **22.18 或更新版本**及 npm，建议使用 Node.js 24。首次安装仍需 npm 包来源。取得一份版本固定的开发包，避免混用其他同名 ZIP。

1. 到 [1.2.1 预览版本](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1) 下载 `pawprint-developers-1.2.1.zip` 及相应 `.sha256`；或 clone 后 checkout 标签 `v1.2.1`。
2. 在 ZIP 所在目录执行 `shasum -a 256 -c pawprint-developers-1.2.1.zip.sha256`。解压后进入开发包根目录执行 `shasum -a 256 -c checksums.sha256`。Windows PowerShell 可用 `Get-FileHash -Algorithm SHA256 <file>` 并逐项比对。摘要用于完整性，发布者身份仍须自行核对。
3. 保留开发包版本、SDK 摘要和 `package-lock.json`。内容改动时使用新的开发包版本与 ZIP 文件名；SDK 压缩包只有 SDK 内容变更才升版。一个发布版本的 ZIP 与摘要发布后应固定，GitHub 的 Code → Download ZIP 是目前分支快照，可能变动。

本开发包允许在未安装 Desktop 的环境完成编写、类型检查、打包、包验证及模拟测试。完整桌面验收需要兼容且来源已验证的 Desktop 0.3.0（或支持 Host API 1.2.0 的兼容版）、以及支持 `cardApi: 1` 的隔离团队主白板。现阶段未提供公开 Desktop 安装包或自动开通的测试团队。

在 [开发者预览申请](https://github.com/yuipan0611/pawprint-developers/issues/new?template=desktop-preview.md) 填写操作系统、CPU 架构、开发包／SDK 版本、插件 ID 与需要的能力。维护者确认兼容性、提供所需固定版安装包、SHA-256 与隔离测试团队的取得方式。公开 issue 只填写合成示例和上述信息，实际邀请、团队网址及登录信息需另外交付。等待测试环境时可先完成本地工作，真实宿主验收标记待验。

## 从零开始并检查 manifest

```sh
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

改用 React 时把 `dom` 换成 `react`。创建工具会复制 SDK、锁文件、类型配置、[能力检查器](../tools/check-author.ts)及[测试工具](../testing/)。将新项目移到其他位置仍可独立构建。`npm run check` 先执行 `tsc --noEmit` 再检查 Pawprint 能力；`npm run build` 接着执行 `pawplugin pack` 与 `pawplugin check`。SDK CLI 的 `build`／`pack` 使用 esbuild，并不进行 TypeScript 类型检查；`check` 验证声明结构、资源文件、兼容于当前 Host API 的范围及摘要。它不核对已知权限名称、能力引入版本或依赖能力。使用额外的公开检查器后才可检测 `selection.raed` 和 `^1.0.0` 搭配团队卡片等错误。

| 能力 | 最早 Host API | 依赖能力 |
|---|---|---|
| `workspace.active` | 1.0.0 | — |
| `git.history.read` | 1.1.0 | `workspace.active` |
| `selection.read` | 1.2.0 | — |
| `card.propose` | 1.2.0 | `selection.read` |

依最早使用的能力设置 manifest 的最低兼容版。若某项为必要权限，其依赖能力也需列为必要；若为选用，需同时声明并在程序中检查有效权限。此为 Pawprint 1.2 作者检查器的规则；通过仍需宿主实际验收。

手动初始化或现有项目需安装 TypeScript 5.9.3（React 还需 React 19.3.1、React DOM 19.3.1 和对应 19.3 版类型），复制[类型配置](../templates/dom/tsconfig.json)或 [React 配置](../templates/react/tsconfig.json)。在项目目录执行 `npx --no-install tsc --noEmit`、`node /path/to/pawprint-developers/tools/check-author.ts manifest.json`、`npx --no-install pawplugin pack`、`npx --no-install pawplugin check my.hello.paw`。将路径与 `.paw` 文件名换为实际值，也可将检查器复制到项目。`node tools/check-author.ts my.hello.paw` 可核对包内声明。请以 `npx --no-install` 或 npm scripts 使用随包 CLI，避免抓取不同的同名包。

## 面板与 manifest

| 项目 | 目前契约 |
|---|---|
| 入口文件 | SDK CLI 固定从 `src/main.tsx` 构建单一 bundle 到 `manifest.entry`（例如 `dist/main.js`），不是由自定义来源文件名决定。可在入口 import 自己的模块。 |
| HTML | `contributes.panels[].page` 必须是 `dist/名称.html`，CLI 复制 `src/名称.html`；可有 1–12 个侧栏，`commands` 可为空数组、最多 12 个。ID 不可重复（跨两组），标题最多 72 UTF-16 单位。 |
| 文件环境 | 面板 HTML 作为片段由宿主产生 UTF-8 文件，再加载打包后的 ES module。提供 `<div id="root"></div>`。样式可写在片段的 `<style>` 或元素内，JS 由 bundle 提供，勿加入 inline script、额外 script 或外部样式。 |
| 执行与隔离 | DOM、React 文字及 data URI 图像可用。预览版侧栏宽约 360 CSS px，高度随窗口。请以 320–360 px 和不同高度测试、让内容可滚动。宿主没有公开深色主题事件或颜色契约，请自带可读样式。 |
| 限制 | 无 Node、宿主 DOM、外部网络、任意本地文件、外部程序、iframe／worker 或浏览器权限。禁止导航、打开新窗口、提交表单与 `alert`／`confirm`／`prompt`。使用面板内按钮和 DOM 控件，避免默认提交。独立内存会话，不能依赖重启后保存。 |
| 生命周期 | `activate` 须于约 5 秒内完成并注册命令，慢操作由后续用户互动触发。`deactivate` 最多 300 毫秒作清理。返回插件清单可保留面板，关闭、停用、换区、重载会终止原通道。 |

文件为 UTF-8，manifest 上限 32 KiB，完整 `.paw` 封装最多 4 MiB。资源文件需符合 `dist/[a-zA-Z0-9_-]+.js` 或 `.html`（相对路径长度少于 120 字符），不接受任意资源文件路径。命令可通过 `ctx.onCommand` 注册，重复注册同一 ID 会抛错。不使用 Hello 命令的团队卡插件应在 `manifest.json` 设 `"commands": []` 并移除相应 handler。详见[卡片契约](card-contract.zh-CN.md)。

## 使用真 SDK 的合成测试

开发包所附 `testing/` 已可离线运行（依赖装好后）。[mock-host.ts](../testing/mock-host.ts) 提供模拟单张卡授权、重新读取、提出预览、确认／取消、版本冲突、超时及撤权的控制器。它只使用合成数据；`history`、`commit` 等 Git 功能未模拟。`allowCard` 需由测试自行提供同一插件、schema 1 的有效数据。实际宿主会执行兼容卡片和身份检查。`preview`、`confirm()`、`publications` 等属测试控制器，可写断言，不能在生产插件调用。故障注入是立即回复指定错误，用来测处理逻辑，并非模拟所有竞态或服务不确定结果。

[author-support.test.ts](../testing/author-support.test.ts) 示范如何在 Node `EventTarget` 安装模拟到 `window.extension`，加载真的 `definePlugin`，测试 `ctx.selection.read()` 与 `ctx.card.propose()`。这是**仅供测试**的适配器；插件生产逻辑只使用公开 SDK 的 `ctx`，不要探查或调用 `window.extension`。若需要 DOM／React 组件测试，使用自己选择的 DOM 测试工具对同一适配器挂载面板；需另实际验证 Desktop 的隔离策略及显示效果。

执行 `npm test` 会跑能力检查、格式边界、读取与取消、冲突、超时、更新及停止的示例测试。扩充它以测自己的编辑器、错误消息和草稿恢复。包含 `isCardPayload()` 与 `noteLines()` 的[卡片验证器](../testing/card-payload.ts)可直接导入自己的 `src`。SDK 类型由 `@pawprint/plugin-sdk` 导入；测试时仍使用原始 SDK 压缩包。

## 真实 Desktop 与两台设备的验收

<a id="team-card-flow"></a>

```mermaid
sequenceDiagram
    actor U as 用户
    participant D as Pawprint Desktop
    participant P as 插件面板
    participant B as 团队白板
    U->>D: 选取一张卡片并授权
    P->>D: selection.read()
    D-->>P: 返回所选内容与票据
    P->>D: card.propose()
    D-->>P: pending
    D->>U: 显示待确认预览
    alt 取消
        U->>D: 取消
        D->>D: 丢弃草稿，不写入
    else 确认分享
        U->>D: 确认分享
        D->>B: 核对权限与来源版本
        B-->>D: 通过则写入，否则报告失败
    end
```

`pending` 只表示草稿已送到 Desktop。确认分享后，请另一位组员在网页重新打开白板，核对只有一张卡片且文字正确。

测试人员 A 使用固定版 Desktop、用本开发包开发的自定义插件；测试人员 B 在另一台设备使用 Web，两人登录不同的合成测试账号并加入同一支持 `cardApi: 1` 的团队，B 全程不安装插件。若环境缺失，保留本地构建和模拟测试结果，以下项目标为待验。

| 操作 | 预期行为 |
|---|---|
| 安装、拒授权、重新授权；准备两张便签，只允许其中一张 | 没有权限无法读取，未选便签文字不进面板或分享预览。 |
| 测空白、超长、换行文字及无效 payload | 保留原文并提示修改。宿主拒绝无效 payload。 |
| 提案、取消、重新选择授权；B 修改来源后 A 确认 | 取消不新增卡，过期来源不能覆盖。处理通用错误，重新读取再预览。 |
| A 提案，待确认时重复提交／切区／断线，另测超时 | 单一待确认草稿；结果未知时在主界面查核白板或重试原操作。不得靠新提案解决不明结果。 |
| A 确认一次，B 核对全数文字静态预览，拖动、保存、重开 | 一张新插件卡，位置改变但文字与插件数据保留。 |
| A 停用、移除、重新安装并授权，在兼容原卡上改内容 | B 看到同一张卡更新、位置保留。未知 schema 或其他插件卡不可编辑。 |

请保存开发包版本与摘要、SDK／Desktop／`.paw` 摘要、Node/npm 版本、插件 ID/版本、测试日期、各场景结果及最小重现步骤；区分本地格式／模拟测试、真实宿主、双实际设备和正式服务登录。可以在本地比较 B 的合成白板导出，核对卡片 ID、位置、版本及插件对象是否符合预期。勿上传导出原文件、账号、网址、凭证或私人数据。先前宿主团队测试使用同机两个合成账号，真人外部作者及双实际设备仍需各自验证。
