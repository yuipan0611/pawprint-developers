# 安装、验证与故障排查

[繁體中文](testing.md) · [English](testing.en.md) · **简体中文** · [日本語](testing.ja.md)

[开发者首页](../README.zh-CN.md) · [权限与兼容性](permissions.zh-CN.md) · [SDK 指南](sdk-guide.zh-CN.md)

## 先核对文件

先按[固定版本下载与摘要](author-tooling.zh-CN.md)获取开发包。

在开发包根目录运行。macOS 可用第一行检查三份文件的 SHA-256。第二行会在临时目录重建两套模板和两个示例，首次运行需能下载 npm 依赖。

```sh
shasum -a 256 -c checksums.sha256
npm run verify
```

[检查程序](../tools/verify.ts)核对 [SDK](../sdk/README.zh-CN.md)、GitGraph 和任务清单的 SHA-256，再逐项运行 `npm ci --ignore-scripts`、TypeScript 检查、CLI 打包与验证安装包。最后比对两个示例新建的 `.paw` 与随附安装包。修改示例以后，安装包比对可能不同。开发自己的版本时，可在该项目单独运行 `npm run build`。

验证工具还会重建 DOM／React 新项目，检查能力、运行模拟测试及构建最小卡片面板。

## 安装与开发

1. 确认来源可信。打开 Pawprint Desktop 0.3.0，在「外掛 → 安裝套件」选择 [GitGraph](../packages/pawprint.gitgraph.paw) 或[任务清单](../packages/studio.tasks.paw)。安装包未签名，摘要只用来核对文件内容。
2. 检查插件 ID、版本、工作区与[必要能力](permissions.zh-CN.md)，确认后再启用。测试拒绝授权及撤权时，旧数据不应继续显示。
3. 开发期间可在模板项目运行 `npm run dev`，从 Desktop 的开发者模式选择含 `manifest.json` 的项目文件夹。构建完成后按「重新載入」。若改动声明，先重新启动构建工具。
4. 发给其他人试用前，在项目运行 `npm run build` 和 `npm test`。用干净的配置文件安装产出的 `.paw`，核对启用、停用、重新打开和移除。请使用合成数据。

## 操作检查

| 检查 | 可观察的结果 |
|---|---|
| DOM 模板拒绝可选权限 | 显示 `Panel ready`。按「打聲招呼」仍可更新文本 |
| React 模板不授予数据权限 | 面板可打开、运行指令及关闭 |
| [GitGraph](../examples/gitgraph/README.zh-CN.md) 选择完整 Git 项目 | 可切换分支、翻页和查看合并提交。换工作区后须重新确认 |
| [任务清单](../examples/field-tasks/README.zh-CN.md) 选择一张团队便签 | 取消分享不会创建卡片，选择来源过期后要重读。确认才添加一张卡 |
| 另一个账号未安装插件 | Web 可看到静态文本。拖动、重新打开后内容仍在。原作者重装兼容插件后，可选择同一卡接续编辑 |

## 常见问题

| 现象 | 建议处理 |
|---|---|
| 找不到 `.tgz` | 模板与示例默认读取 `../../sdk/`。请保留整份开发包的结构。用 `tools/create.ts` 创建的新项目则须保留自己的 SDK 压缩包 |
| npm 报错 `EINTEGRITY` | 先核对随附 SDK 摘要与锁文件，使用该版原始压缩包。避免自行重新压缩或移除完整性检查 |
| 插件 ID 已安装 | 同 ID 需要改换来源时，先确认要保留的数据，再从管理界面移除旧版。自制插件宜用自己的发布者名称 |
| Git 历史为空或已过期 | 确认选到一般 Git 根目录，至少有一次提交。切换或更新历史后重新读取 |
| 无法读取团队卡片 | 确认团队服务支持文本卡片、账号已加入该团队，且登录窗口仍打开。再于主窗口授权单张卡 |
| 未安装插件的用户只能看文本 | 静态预览支持查看与拖动。需编辑插件特有内容时再安装兼容版本 |

## 验证范围

开发包可在个别项目中重建。先前的桌面验证使用 Apple Silicon Mac、合成数据、同机两个账号与模拟登录服务。`npm run verify` 仅验文件与构建流程。独立开发者试用、跨两台实机的协作及正式服务登录仍待验。

固定版本、能力和类型检查、模拟宿主、`pending` 结果不明、Desktop 获取方式及双设备完整验收请参阅[作者工具与独立验收](author-tooling.zh-CN.md)。团队卡片的具体错误与重试规则见[卡片契约](card-contract.zh-CN.md)。
