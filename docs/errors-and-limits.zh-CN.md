# 错误与上限

[繁體中文](errors-and-limits.md) · [English](errors-and-limits.en.md) · **简体中文** · [日本語](errors-and-limits.ja.md)

[开发者首页](../README.zh-CN.md) · [API 参考](api-reference.zh-CN.md) · [排查问题](troubleshooting.zh-CN.md)

所有错误代码和数值上限都集中在这页。

## 错误代码

`ctx` 的调用失败时会以 `Error` 拒绝，`message` 是下列代码之一。以后的版本可能增加代码，所以一定要处理不认识的值。

```ts
try {
  await ctx.workspace();
} catch (error) {
  const code = error instanceof Error ? error.message : 'failed';
  status.textContent = code === 'denied' ? 'Permission missing' : 'Try again (' + code + ')';
}
```

### 通用代码

| 代码 | 原因 | 怎么处理 |
|---|---|---|
| `denied` | 没拿到权限，或面板已经停止 | 关闭该功能。调用前先用 `ctx.has()` 检查。 |
| `invalid` | 参数格式不对、消息太大，或卡片文字违反规则 | 修正输入。同样的调用再试也会失败。 |
| `failed` | Desktop 做不到。以卡片来说：没有允许的卡片、卡片已变更、票据不对、已有草稿在等待，或团队服务拒绝。 | 保留用户的文字，请对方看主界面并重新允许卡片。 |
| `timeout` | 2.5 秒内没有回应，结果不明。 | 读取可以提供重试。`propose` 要先请用户看主界面。 |
| `cancelled` | 调用途中授权结束 | 清掉旧数据，面板即将停止。 |
| `busy` | 同时超过 8 个调用 | 等前面的调用完成。不要每一行各发一个调用。 |
| `version` | SDK 和 Desktop 的版本对不上 | 改用[兼容性表](permissions.zh-CN.md#兼容性)里的 Desktop 版本。 |

### Git 代码

只有 `ctx.git` 的方法会用到，另外也可能出现通用代码。

| 代码 | 原因 | 怎么处理 |
|---|---|---|
| `no_workspace` | 还没选 Git 文件夹 | 请用户按 `選取 Git 資料夾`。 |
| `not_git` | 文件夹不是[支持的仓库](api-reference.zh-CN.md#支持的仓库) | 请用户改选普通、完整克隆的根目录。 |
| `empty` | 仓库没有任何提交 | 显示空白状态。 |
| `workspace_changed` | 文件夹被换掉，或 `git.workspace` 的值是旧的 | 清掉旧数据，重新调用 `ctx.workspace()`。 |
| `history_changed` | 读第一页之后，分支、标签或 `HEAD` 移动了 | 清掉旧的行，从第一页重读。 |
| `invalid_cursor` | 游标不存在、太旧，或搭配了不同的 `ref` 或 `limit` | 从第一页重读。 |
| `unknown_ref` | 没有这个分支或标签 | 从 `HistoryPage.refs` 选名称。 |
| `unknown_commit` | 这个面板没有加载过那个提交 | 先加载包含它的历史页。 |
| `too_large` | 通常是仓库的本地分支、远程追踪分支和标签太多。每次读取都会先列出全部，所以改 `ref` 或 `limit` 没有用。少数情况是单个提交的信息或文件列表太大。 | 插件无法绕过。请用户减少本地的分支和标签，或改选其他仓库。如果只有 `ctx.git.commit` 失败，就略过那个提交的详情。 |
| `unavailable` | 找不到 Git、运行超过 2.2 秒，或结果不如预期 | 提供重试。 |

### 立即抛出的错误

| 消息 | 原因 | 怎么处理 |
|---|---|---|
| `Duplicate command handler` | 用同一个 ID 调用了两次 `ctx.onCommand` | 只注册一次，或先调用 `dispose()`。 |

## 面板停止代码

面板因问题停止时，插件列表会显示 `外掛已停止` 和下列其中一个代码。用户可以重新打开面板。

| 停止代码 | 原因 |
|---|---|
| `activation_failed` | `activate` 失败，或调用 `definePlugin` 之后的任何时候出现没接住的错误、没处理的拒绝 |
| `startup_timeout` | `activate` 没有在 5 秒内完成，或代码在调用 `definePlugin` 之前就出错 |
| `unresponsive` | 代码卡住页面约 4 秒，例如跑很长的循环 |
| `crashed` | 页面的进程结束，例如内存不足 |
| `load_failed` | 页面加载失败 |
| `isolation_lost` | 沙盒无法维持 |
| `closed` | 页面意外消失 |

## 上限

这些数字适用于 SDK 1.2.0 和 Host API 1.2.0。“字符”指 JavaScript 的 `length`。

### 插件包与清单文件

| 项目 | 上限 |
|---|---|
| `.paw` 文件 | 4 MiB |
| `manifest.json` | 32 KiB |
| 面板 | 1 到 12 个 |
| 命令 | 0 到 12 个 |
| 命令或面板的标题 | 72 个字符 |
| 任何 ID 或权限名称 | 80 个字符 |
| 一份列表里的权限 | 24 项 |
| 资源路径 | 119 个字符 |
| `version` 的每个数字 | 999999 |
| 一个 Desktop 安装的插件 | 12 个 |

### 面板与调用

| 项目 | 上限 |
|---|---|
| `activate` 的时间 | 5 秒 |
| `deactivate` 的时间 | 300 ms |
| 一次调用的时间 | 2.5 秒 |
| 同时进行的调用 | 每个面板 8 个 |
| 请求大小 | JSON 16 KiB |
| 回复大小 | JSON 16 KiB，`ctx.git` 是 256 KiB |
| 等待 `activate` 的命令 | 16 个，之后的会丢掉。 |
| 面板宽度 | 360 CSS 像素 |

### Git

| 项目 | 上限 |
|---|---|
| 每页提交 | 1 到 50 个 |
| 分支和标签 | 1,024 个，且 JSON 不超过 128 KiB |
| 仍有效的游标 | 每个面板最近 256 个 |
| 每个提交页的消息文字 | 8,192 个字符 |
| 每个提交页的文件 | 100 个，且 JSON 不超过 96,000 字节 |
| 作者名称 | 超过 120 个字符会截断 |
| 主题 | 超过 260 个字符会截断 |
| 单次 Git 命令的输出 | 4 MiB |
| 单次 Git 命令的时间 | 2.2 秒 |
| `.git` 里的项目 | 250,000 个 |
| Git 配置文件 | 1 MiB |

### 团队卡片

| 项目 | 上限 |
|---|---|
| 等待中的草稿 | 1 份 |
| 标题 | 1 到 80 个字符 |
| 行数 | 1 到 12 行 |
| 每行 | 1 到 160 个字符 |
| 来源便签 | 写成 JSON 字符串后 8,000 字节 |
