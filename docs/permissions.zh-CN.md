# 版本与权限

[繁體中文](permissions.md) · [English](permissions.en.md) · **简体中文** · [日本語](permissions.ja.md)

[开发者首页](../README.zh-CN.md) · [SDK 指南](sdk-guide.zh-CN.md) · [验收步骤](testing.zh-CN.md)

## 怎么选版本

SDK 是构建工具，Desktop 是运行插件的主程序，`manifest.json` 的 `hostApi` 指定插件需要的宿主接口。本开发包提供 SDK 1.2.0，配合 Desktop 0.3.0 与 Host API 1.2.0 测试。

| 项目 | 声明的 Host API | 必要权限 | 用户还需要做什么 |
|---|---|---|---|
| [原生 DOM](../templates/dom/manifest.json) | `^1.2.0` | 无 | 可选择要不要分享工作区名称 |
| [React](../templates/react/manifest.json) | `^1.2.0` | 无 | 打开面板或按指令 |
| [GitGraph](../examples/gitgraph/manifest.json) | `^1.1.0` | `workspace.active`、`git.history.read` | 在主程序挑选本地 Git 仓库根目录 |
| [任务清单](../examples/field-tasks/manifest.json) | `^1.2.0` | `selection.read`、`card.propose` | 在独立窗口登录，授权单张卡，再确认要分享的草稿 |

`^1.2.0` 接受同一主版本中 1.2.0 及以上的稳定接口。GitGraph 以 SDK 1.2.0 构建，沿用 Host API 1.1.0 的接口。插件自己的 `version` 以及卡片的 `schemaVersion` 各自管理。

## 按需申请权限

把必要能力写进 `permissions`。用户拒绝后仍可提供其他功能的能力放在 `optionalPermissions`。例如只在有授权时显示工作区名称，可以这样写。

```ts
if (ctx.has('workspace.active')) {
  const workspace = await ctx.workspace();
  label.textContent = workspace.name;
} else {
  label.textContent = '工作区名称未分享';
}
```

请在外层处理请求失败。授权可能在等待回复时撤销。关闭面板、切换工作区、变更 Git 目录或账号后，清除旧界面与令牌，必要时请用户重新选择。

| 能力 | 可以使用的数据或方法 | 限制 |
|---|---|---|
| `workspace.active` | `ctx.workspace()` 获取当前工作区名称 | 只会在另获 Git 授权时附短期 Git 令牌及显示名称 |
| `git.history.read` | `ctx.git.history()`、`ctx.git.commit()` | 需搭配工作区授权。只取提交信息与文件名，不能读取工作区文件或运行命令 |
| `selection.read` | `ctx.selection.read()` 取得已授权的一张卡、来源版本与 `ticket` | 便签只提供文本。插件卡须为同一插件的兼容数据版 |
| `card.propose` | `ctx.card.propose(ticket, payload)` | 需有效选择。成功返回 `pending` 代表已送交主窗口预览，用户确认后才送出 |

## 分享团队文本卡片

本版适用同一团队的主白板。从便签分享会保留原便签并创建新卡，选择自己的兼容卡片则更新原卡。草稿仅有标题和 1 至 12 行文本。详见[格式与长度](sdk-guide.zh-CN.md#团队文本卡片)。

- 标明分享目的。让用户核对全部文本，避免把未选内容、凭证或本地路径放入草稿。
- 收到版本冲突就重新读取并预览。送出后结果未知时，先查白板或由主程序重试原操作。
- 其他成员可以在 Web 读预览、拖动、重新打开。修改清单内容需要安装兼容插件。缺少可用预览时，Web 显示插件标识符和提示。
- 未开放任意文件、终端或外部网络。插件内请使用 `textContent` 或 React 的一般文本节点呈现用户输入。

请参阅[完整团队卡片契约](card-contract.zh-CN.md)了解票据生命周期、格式、错误与重试。`pending` 没有最终分享结果通知。开发时使用[额外能力检查器](author-tooling.zh-CN.md)验证已知权限、最低 Host API 和依赖能力。`ctx.has()` 反映启用时核准的能力；后续请求仍可能因撤权失败。
