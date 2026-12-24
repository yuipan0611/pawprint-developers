# 权限与版本

[繁體中文](permissions.md) · [English](permissions.en.md) · **简体中文** · [日本語](permissions.ja.md)

[开发者首页](../README.zh-CN.md) · [概念说明](concepts.zh-CN.md#权限) · [清单文件](manifest.zh-CN.md) · [API 参考](api-reference.zh-CN.md)

## 权限列表

目前存在的权限只有这些。

| 权限 | 最低 Host API | 还需要 | 可以取得什么 |
|---|---|---|---|
| `workspace.active` | 1.0.0 | — | [ctx.workspace](api-reference.zh-CN.md#ctxworkspace)：目前打开的工作区名称 |
| `git.history.read` | 1.1.0 | `workspace.active` | [ctx.git](api-reference.zh-CN.md#ctxgithistory)：一个选定文件夹的提交、作者、消息、分支名称和变更文件名 |
| `selection.read` | 1.2.0 | — | [ctx.selection.read](api-reference.zh-CN.md#ctxselectionread)：用户允许的一张团队卡片的文字 |
| `card.propose` | 1.2.0 | `selection.read` | [ctx.card.propose](api-reference.zh-CN.md#ctxcardpropose)：一份必须由用户确认的草稿 |

- 必要权限所需要的另一个权限，也必须列为必要。可选权限所需要的另一个，列在哪一份列表都可以。
- 要求越少越好。提交消息和文件名可能含有私人信息。
- `pawplugin` 会接受拼错的名称。必要权限不认识时，Desktop 会拒绝安装。可选权限不认识时，Desktop 会忽略。请运行 `npm run check` 提早发现这类错误。

没有任何权限可以使用网络、文件、剪贴板、通知、其他卡片、团队成员数据或私人工作区的白板。

## 选择 hostApi

`hostApi` 写的是插件能用的最旧 Host API。看你列出的权限，在“最低 Host API”列取最大的数字，前面加 `^`。

| 你的插件用到 | 填写 |
|---|---|
| 没有权限，或只有 `workspace.active` | `^1.0.0` |
| `git.history.read` | `^1.1.0` |
| `selection.read` 或 `card.propose` | `^1.2.0` |

`^1.1.0` 表示 1.1.0 或之后的任何 1.x 版本。没有 `^` 就只接受那一个版本。`>=1.0.0` 或 `1.x` 等其他写法都无效。

## 兼容性

| SDK | Host API | Desktop | 新增了什么 |
|---|---|---|---|
| 1.0.0 | 1.0.0 | 0.1.0 | 面板、命令、`workspace.active` |
| 1.1.0 | 1.1.0 | 0.2.0 | `git.history.read` |
| 1.2.0 | 1.2.0 | 0.3.0 | `selection.read`、`card.propose` |
| 1.2.0 | 1.2.0 | 0.8.0-beta.2 | 插件 API 没有新增。周边变动见[变更记录](../CHANGELOG.zh-CN.md)。 |

这里只提供 SDK 1.2.0。本仓库的插件包是在 Desktop 0.3.0 测试的。0.8.0-beta.2 只比对过源代码：SDK、清单文件规则和面板沙盒都和 0.3.0 相同。

分享卡片还需要支持文字卡片的团队服务，也就是 `cardApi: 1`。

## 容易搞混的版本号

| 号码 | 在哪里 | 意义 |
|---|---|---|
| 开发包版本 1.2.2 | 本仓库的 `package.json` | 文档、模板和工具的版本 |
| SDK 版本 1.2.0 | `.tgz` 的文件名 | npm 包的版本 |
| Host API 版本 1.2.0 | `hostApi` | Desktop 提供给插件的接口 |
| 插件版本 | 你的清单文件里的 `version` | 由你决定，每次发布都要增加。 |
| `manifestVersion` | 你的清单文件 | 清单文件格式的版本，固定是 1。 |
| `schemaVersion` | [Selection](api-reference.zh-CN.md#selection) | 卡片格式的版本，固定是 1。 |
