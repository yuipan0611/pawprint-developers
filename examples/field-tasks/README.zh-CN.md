# 任务清单 · studio.tasks 0.1.0

[繁體中文](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md)

[开发者首页](../../README.zh-CN.md) · [安装包](../../packages/studio.tasks.paw) · [权限说明](../../docs/permissions.zh-CN.md)

这个示例将团队白板的一张便签转成可勾选的清单。其他成员只要打开 Web 团队白板，就能看到静态文本和勾选状态，并可拖动卡片。编辑任务需使用兼容的桌面插件。

## 独立构建

保留开发包的目录结构，进入 `examples/field-tasks`。SDK 由 [sdk 目录](../../sdk/README.zh-CN.md)提供。Node.js 22.18 以上，第一次需下载锁文件中的公开工具。

```sh
npm ci --ignore-scripts
npm ls --depth=0
npm run build
```

输出 `studio.tasks.paw`。唯一直接依赖是开发用 SDK 和 TypeScript。开发者可单独拿 [SDK 指南](../../docs/sdk-guide.zh-CN.md#团队文本卡片)与 SDK 压缩包，按完整的新项目流程创建原生 DOM 项目。已拷贝这份示例时不必再次初始化。

## 安装与使用

1. 从 Desktop 0.3.0 的「外掛 → 安裝套件」选择 `studio.tasks.paw`，核对来源、`selection.read`、`card.propose`。只有确认来源可信后才启用。
2. 按「開啟任務清單」，粘贴已支持插件卡片的 Pawprint 团队白板网址。按「開啟團隊白板」，在新窗口登录并保持打开。此功能读取团队主白板，不会上传本地白板。
3. 回桌面主窗口按「讀取團隊卡片」。选一张便签并检查内容，按「允許讀取這張卡」，再按右侧「讀取已授權卡片」。每行转成一项任务，最多 12 项，每项最多 158 个 UTF-16 代码单元。
4. 修改清单、勾选任务，按「送交主畫面預覽」。在左侧确认团队、网址、账号、来源版本与全部内容。取消不会写入，按「確認分享」才会送出。
5. 要接续编辑时，请重新读取团队卡片，选插件卡片。选原便签会创建新清单。若结果未知，先查白板或重试原操作，避免另建重复清单。

## 验收范围

本示例由同一实作者以 SDK 在隔离目录创建，已用两个合成账号在同一部 Mac 验收。独立真人作者、双实机与正式登录仍待复验。详见[验收步骤](../../docs/testing.zh-CN.md)。

[完整团队卡片契约](../../docs/card-contract.zh-CN.md)涵盖 `pending`、票据状态、取消和冲突、文本格式。自制插件请按[作者工具与验收](../../docs/author-tooling.zh-CN.md)测试。
