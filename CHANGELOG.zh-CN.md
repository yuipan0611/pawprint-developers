# 变更记录

[繁體中文](CHANGELOG.md) · [English](CHANGELOG.en.md) · **简体中文** · [日本語](CHANGELOG.ja.md)

[开发者首页](README.zh-CN.md) · [兼容性](docs/permissions.zh-CN.md#兼容性)

这里记录开发包的变更：文档、模板、示例和工具。SDK 有自己的版本。

## 1.2.2，2026-12-24

SDK 维持 1.2.0，Host API 维持 1.2.0。已经做好的 `.paw` 可以继续使用。如果你的代码来自 DOM 模板，建议补上 `ctx.workspace()` 的错误处理，见下方“工具”。

### 起始项目

- 新的起始项目是 [pawprint-team-starter-1.2.2.zip](starters/pawprint-team-starter-1.2.2.zip)。它取代 `pawprint-team-starter-sdk-1.2.0.zip`，那个文件在 1.2.1 发布后的 2026-12-20 提供，没有放进任何发行版。
- 更换的原因：在旧文件里，你新增的测试不会运行，却显示通过。用户授予 `workspace.active` 后，一次超时也会停止面板。
- 换新文件名是因为旧文件的校验和已经公开。旧文件已从仓库移除，只留在 Git 历史里。
- 已经下载旧文件的人，请看[要改的地方](docs/testing.zh-CN.md#旧的起始项目和旧项目要改的地方)。
- ZIP 改由 `npm run starter` 从模板生成。`npm run verify` 会在两边不一致时失败。

### 文档

- 为第一次接触 Pawprint 的人重写，包含快速开始、概念说明、操作指南、完整 API 参考、排查问题和术语表。
- 新增给 AI 编程助手用的 [AGENTS.md](AGENTS.md) 和 [llms.txt](llms.txt)。
- 旧页面 `sdk-guide` 和 `author-tooling` 只留下指向新页面的链接。

### 更正

- 以前把 `workspace.changed` 写成可以用的事件，其实没有任何 Desktop 版本会发送它。
- 补上：只要有一个没接住的错误，或没处理的 Promise 拒绝，面板就会停止。
- 补上：回到插件列表会让团队白板断线，并丢掉草稿。
- 补上：按下命令也会让团队白板断线，所以命令不能读卡或提出草稿。
- Git 的 `too_large` 通常是分支和标签太多。以前建议改 `ref` 或 `limit`，其实没有用。
- 插件列表默认是打开的。以前的步骤要你先按 `外掛`，反而会关掉它。

### Desktop 影响插件的变动

以下是比对 Desktop 0.8.0-beta.2 和 0.3.0 的源代码得到的：

- 部分克隆的 Git 仓库现在会被拒绝，代码是 `not_git`。
- 用户可以自己创建和命名工作区。
- 如果团队服务支持，最初创建插件卡片的人可以在网页白板撤回它。

### 工具

- `npm run verify` 也会检查文档，并同时构建多个项目。
- 新增 `npm run check:docs`。
- 创建工具生成的项目，`npm test` 会运行 `testing` 里所有的测试文件。以前只运行一个固定的文件，新增的测试没有运行也显示通过。
- DOM 模板会接住 `ctx.workspace()` 的错误。以前一次超时就会停止面板。
- 模板允许导入路径写 `.ts`。模拟的 Desktop 会在按下命令时清掉已允许的卡片。

## 1.2.1，2026-12-19

- 新增权限检查器、模拟的 Desktop、作者测试，以及团队卡片的示例面板。
- 新增卡片契约，文档增加到四种语言。

## 1.2.0，2026-12-16

- 首次公开开发包：SDK 1.2.0、两个模板和两个示例。
