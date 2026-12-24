# 排查问题

[繁體中文](troubleshooting.md) · [English](troubleshooting.en.md) · **简体中文** · [日本語](troubleshooting.ja.md)

[开发者首页](../README.zh-CN.md) · [错误与上限](errors-and-limits.zh-CN.md) · [清单文件](manifest.zh-CN.md) · [测试](testing.zh-CN.md)

先找到你看到的现象，再试右边的做法。`ctx` 调用的错误代码有[专门一页](errors-and-limits.zh-CN.md#错误代码)。

## 安装与构建

| 看到什么 | 原因和做法 |
|---|---|
| PowerShell 说不能运行脚本 | 把 `npm` 改打 `npm.cmd`，把 `npx` 改打 `npx.cmd`。 |
| `node tools/create.ts` 显示 `Unknown file extension ".ts"` 或语法错误 | Node.js 太旧，请安装 22.18 或更新版本。 |
| npm 显示 `EINTEGRITY` | SDK 的 `.tgz` 被改过或重新打包。请用 [sdk](../sdk/README.zh-CN.md) 里的原始文件。 |
| npm 找不到 `pawprint-plugin-sdk-1.2.0.tgz` | 模板和示例需要本仓库的文件夹结构。创建工具做的项目需要自己文件夹里的 `.tgz`。 |
| 创建工具显示 `同名檔案或資料夾已存在` | 已有同名的文件或文件夹。请换 ID，或换上层文件夹。 |
| `Choose a new project folder.` | `pawplugin init` 需要没有 `manifest.json`、`src` 和 `dist` 的文件夹。 |
| `ENOENT` 加上 `lstat 'dist'` | 还没构建。请运行 `npm run build`。 |
| `ENOENT` 加上 `src/panel.html` | 清单文件的某个 `page` 在 `src` 里没有对应的文件。 |
| `Invalid` 后面接字段名称 | 见[清单文件检查的错误消息](manifest.zh-CN.md#清单文件检查的错误消息)。 |
| `Unknown Pawprint capability` | 权限名称拼错。见[权限列表](permissions.zh-CN.md#权限列表)。 |
| `requires hostApi` | 提高 `hostApi`。见[怎么选](permissions.zh-CN.md#选择-hostapi)。 |
| `npm test` 还是看到旧文字 | 测试读的是构建后的插件包。请先运行 `npm run build`。 |
| 新增的测试没有运行，或出现 `TS5097` | 项目来自旧的起始项目 ZIP，或 1.2.1 以前的开发包。请看[要改的地方](testing.zh-CN.md#旧的起始项目和旧项目要改的地方)。 |

## 在 Desktop 安装

| 看到什么 | 原因和做法 |
|---|---|
| 插件包被拒绝 | 文件被手动改过、有不认识的必要权限，或 `hostApi` 对这版 Desktop 太新。请对文件运行 `pawplugin check`。 |
| `Invalid source mismatch`，或插件 ID 已安装 | 一个 ID 只能有一个来源，文件路径不同也算不同来源。请用新文件覆盖原本的文件再安装，或先移除已安装的插件。 |
| `Invalid installation limit`，不能再安装更多插件 | Desktop 最多装 12 个。请移除一个。 |
| 看不到插件列表 | Desktop 显示 `私人筆記` 时会隐藏插件。请切换到 `白板`。 |
| 重启程序或换文件夹后插件被禁用 | 读 Git 的插件本来就会这样，请重新同意。 |

## 面板问题

| 看到什么 | 原因和做法 |
|---|---|
| 面板空白 | 确认 `src/panel.html` 有 `root` 元素，而且 `activate` 真的画了东西。 |
| `外掛已停止` 和一个代码 | 见[面板停止代码](errors-and-limits.zh-CN.md#面板停止代码)。 |
| 按一下面板就停止 | 处理函数抛出错误。请用 `try`/`catch` 包住每个 `await`。 |
| 命令没有反应 | `ctx.onCommand` 的 ID 和清单文件不同，或处理函数不在第一个面板。 |
| `fetch`、远程图片或网页字体失败 | 沙盒没有网络。图片请用 `data:` 网址打包进去。字体文件一律被挡，`data:` 字体也一样，请用系统字体。 |
| 存好的设置不见了 | 没有持久保存。插件要设计成每次重新开始。 |
| `alert` 或表单没反应 | 沙盒两个都挡。请在面板显示文字，按钮用 `type="button"`。 |
| 看不到修改 | 开发者模式要等构建完成，再按 `重新載入` 并同意。 |
| 看不到清单文件的修改 | 重新启动 `npm run dev`，再到 Desktop 重新加载。 |
| `onWorkspaceChanged` 从来不运行 | 目前的 Desktop 不会发送这个事件。工作区改变时面板会停止。 |

## Git

| 看到什么 | 原因和做法 |
|---|---|
| `ctx.workspace()` 没有 `git` | 没有拿到 `git.history.read`。 |
| `no_workspace` | 用户还没按 `選取 Git 資料夾`。 |
| `not_git` | 请选根目录。不支持浅克隆或部分克隆、工作树和子模块文件夹。请用 `git clone` 做普通克隆。 |
| 一直出现 `history_changed` | 有程序不断新增提交或抓取更新，请等它完成。 |
| `too_large` | 仓库的分支和标签合计超过 1,024 个，或列表超过 128 KiB。一次读一个分支也没有用。请减少本地分支、远程追踪分支和标签，或改选其他仓库。 |

## 团队卡片

| 看到什么 | 原因和做法 |
|---|---|
| 打不开团队白板 | 请用结尾是 `/teams/<team-id>/board` 的完整网址，开头必须是 `https://`。 |
| 没有列出卡片 | 确认账号属于该团队、登录窗口还开着，而且白板上有[可以读的卡片](card-contract.zh-CN.md#哪些卡片可以读)。 |
| `read` 得到 `failed` | 没有允许的卡片，或卡片已变更。请重新允许。 |
| `propose` 得到 `invalid` | 文字违反[规则](card-contract.zh-CN.md#文字规则)。常见原因是某行太长或含有网址。 |
| `propose` 得到 `failed` | 已有草稿在等待，或票据过期。请看主界面。 |
| 草稿不见了 | 用户离开了面板。请重新允许卡片并再次提案。 |
| 同一张卡出现两份 | 同一张便签确认了两份草稿。要修改请选插件卡片。 |
| 队友不能修改卡片 | 网页白板只显示文字。修改需要 Desktop 和你的插件。 |

## 还是解决不了

请开一个 [issue](https://github.com/yuipan0611/pawprint-developers/issues)。附上开发包版本、SDK 版本、操作系统、`node --version` 的结果、完整消息，以及能重现问题的最小示例。issue 是公开的，不要放个人信息、密钥、团队网址或真实白板内容。
