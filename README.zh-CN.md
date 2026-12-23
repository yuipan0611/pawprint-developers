# Pawprint 插件开发包

[繁體中文](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md)

Pawprint 是给团队用的白板，分成两部分：队友用浏览器打开的网页白板，以及处理私人工作的 Mac 程序 **Pawprint Desktop**。这个开发包让你用 TypeScript 为 Pawprint Desktop 写插件。插件会在 Desktop 侧边栏加上自己的面板。

> **状态：开发者预览。** SDK 1.2.0 现在就能用，但 Pawprint Desktop [还没有公开下载](docs/testing.zh-CN.md#取得-desktop)。没有它也能编写、构建和测试插件。API 之后仍可能改变。

## 插件能做什么

| 插件可以 | 插件不可以 |
|---|---|
| 显示自己的面板，用原生 DOM 或 React 制作 | 在网页白板或手机上运行 |
| 在插件列表加上按钮 | 使用网络或调用 AI 服务 |
| 读取用户选定的一个本地 Git 文件夹的提交记录 | 读取文件，或修改 Git 仓库 |
| 读取用户允许的一张团队卡片 | 读取整个白板、其他卡片，或谁在线 |
| 提出一张文字卡片，由用户确认 | 自己写入白板，或在卡片加上图片和按钮 |
| 面板运行期间把数据放在内存 | 保存数据、在后台运行或发送通知 |
| | 使用摄像头或麦克风 |

如果你的想法需要右列的东西，这个 SDK 做不到。原因和细节见[概念说明](docs/concepts.zh-CN.md)。

## 适合谁

- **开发者**：会基本的 TypeScript 和命令行即可，不需要认识 Pawprint。
- **AI 编程助手**：从 [AGENTS.md](AGENTS.md) 开始，所有页面的索引在 [llms.txt](llms.txt)。

## 开始

需要 [Node.js](https://nodejs.org/en/download) 22.18 或更新版本。[下载起始项目](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip)，解压后在 `team.hello` 文件夹运行。Windows 请把 `npm` 打成 `npm.cmd`。

```sh
npm ci --ignore-scripts
npm run build
npm test
```

会得到插件 `team.hello.paw`，并有 4 项测试通过。[快速开始](docs/quickstart.zh-CN.md)会解释每一步，并演示怎么用自己的 ID 创建插件。

> 起始项目的 ZIP 较旧：你新增的测试不会运行，而且一次读取超时就可能停止面板。开始修改前，请先改[这几处](docs/testing.zh-CN.md#起始项目和旧项目的差异)。

## 文档

| 我想要 | 页面 |
|---|---|
| 做出第一个插件 | [快速开始](docs/quickstart.zh-CN.md) |
| 了解哪些东西在哪里运行、谁同意什么 | [概念说明](docs/concepts.zh-CN.md) |
| 加命令、读 Git、分享卡片、使用 React | [操作指南](docs/guides.zh-CN.md) |
| 查方法或类型 | [API 参考](docs/api-reference.zh-CN.md) |
| 查清单文件字段或 `pawplugin` 命令 | [清单文件、插件包与命令行](docs/manifest.zh-CN.md) |
| 选择权限、确认版本 | [权限与版本](docs/permissions.zh-CN.md) |
| 知道团队卡片的精确规则 | [卡片契约](docs/card-contract.zh-CN.md) |
| 查错误代码或上限 | [错误与上限](docs/errors-and-limits.zh-CN.md) |
| 测试、取得 Desktop、交付插件 | [测试与交付](docs/testing.zh-CN.md) |
| 解决问题 | [排查问题](docs/troubleshooting.zh-CN.md) |
| 查名词或 Desktop 按钮 | [术语表](docs/glossary.zh-CN.md) |
| 看改了什么 | [变更记录](CHANGELOG.zh-CN.md) |

## 仓库里有什么

| 路径 | 内容 |
|---|---|
| [starters](starters/pawprint-team-starter-sdk-1.2.0.zip) | 现成项目的 ZIP 文件 |
| [sdk](sdk/README.zh-CN.md) | SDK 的 npm 压缩包，以及可以阅读的类型 |
| `templates` | [原生 DOM](templates/dom/README.zh-CN.md) 和 [React](templates/react/README.zh-CN.md) 模板 |
| `examples` | 读取 Git 的 [GitGraph](examples/gitgraph/README.zh-CN.md)，以及分享卡片的[任务清单](examples/field-tasks/README.zh-CN.md) |
| `packages` | 上面两个示例的 `.paw` 文件 |
| `testing` | 模拟的 Desktop、示例测试和示例卡片面板 |
| `tools` | 项目创建工具和检查器 |

## 版本

开发包 1.2.1 · SDK 1.2.0 · Host API 1.2.0 · 在 Desktop 0.3.0 测试过。见[兼容性表](docs/permissions.zh-CN.md#兼容性)。

[1.2.1 发行版](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1)是固定的副本，里面的文档较旧，SDK 则相同。

## 帮助与许可证

问题和错误反馈请开 [issue](https://github.com/yuipan0611/pawprint-developers/issues)。内容是公开的，不要放个人信息、密钥或团队网址。

GitGraph 示例采用 [MIT 许可证](examples/gitgraph/LICENSE)。仓库的其他部分还没选定许可证，再分发之前请先开 issue 询问。
