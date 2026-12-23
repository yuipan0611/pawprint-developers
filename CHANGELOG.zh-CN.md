# 变更记录

[繁體中文](CHANGELOG.md) · [English](CHANGELOG.en.md) · **简体中文** · [日本語](CHANGELOG.ja.md)

[开发者首页](README.zh-CN.md) · [兼容性](docs/permissions.zh-CN.md#兼容性)

这里记录开发包的变更：文档、模板、示例和工具。SDK 有自己的版本。

## 未发布

SDK 维持 1.2.0，Host API 维持 1.2.0。你的插件不需要修改或重新构建。

### 文档

- 为第一次接触 Pawprint 的人重写，包含快速开始、概念说明、操作指南、完整 API 参考、排查问题和术语表。
- 新增给 AI 编程助手用的 [AGENTS.md](AGENTS.md) 和 [llms.txt](llms.txt)。
- 旧页面 `sdk-guide` 和 `author-tooling` 只留下指向新页面的链接。

### 更正

- 以前把 `workspace.changed` 写成可以用的事件，其实没有任何 Desktop 版本会发送它。
- 补上：只要有一个没接住的错误，或没处理的 Promise 拒绝，面板就会停止。
- 补上：回到插件列表会让团队白板断线，并丢掉草稿。

### Desktop 影响插件的变动

以下是比对 Desktop 0.8.0-beta.2 和 0.3.0 的源代码得到的：

- 部分克隆的 Git 仓库现在会被拒绝，代码是 `not_git`。
- 用户可以自己创建和命名工作区。
- 如果团队服务支持，分享插件卡片的人可以在网页白板撤回它。

### 工具

- `npm run verify` 也会检查文档，并同时构建多个项目。
- 新增 `npm run check:docs`。

## 1.2.1 之后，2026-12-20

- 新增[起始项目](starters/pawprint-team-starter-sdk-1.2.0.zip)，已在 Windows 测试。1.2.1 的 ZIP 没有包含它。

## 1.2.1，2026-12-19

- 新增权限检查器、模拟的 Desktop、作者测试，以及团队卡片的示例面板。
- 新增卡片契约，文档增加到四种语言。

## 1.2.0，2026-12-16

- 首次公开开发包：SDK 1.2.0、两个模板和两个示例。
