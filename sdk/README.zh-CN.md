# @pawprint/plugin-sdk 1.2.0

[繁體中文](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md)

[开发者首页](../README.zh-CN.md) · [API 参考](../docs/api-reference.zh-CN.md) · [命令行](../docs/manifest.zh-CN.md#命令行) · [权限与版本](../docs/permissions.zh-CN.md)

把 [pawprint-plugin-sdk-1.2.0.tgz](pawprint-plugin-sdk-1.2.0.tgz) 复制到 Node.js 项目，在 `package.json` 所在的文件夹执行。

```sh
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz
npm ls @pawprint/plugin-sdk
```

之后就能使用 `npx --no-install pawplugin`。从零开始时，建议改用[创建工具](../docs/quickstart.zh-CN.md#5-用自己的-id-创建插件)，它会一起准备类型设置、检查器和测试。

| 导入来源 | 内容 | 类型 |
|---|---|---|
| `@pawprint/plugin-sdk` | 全部方法：工作区、Git、团队卡片，加上下一行的内容 | [index.ts](types/index.ts) · [git.ts](types/git.ts) |
| `@pawprint/plugin-sdk/base` | 只有面板的启动与停止、`ctx.has`、命令和事件 | [base.ts](types/base.ts) |

`types` 里的文件直接取自 SDK 压缩包，方便阅读。代码请从上面两个包名导入。

压缩包里的 README 比较旧，仍把 `onWorkspaceChanged` 写成可以用的提示。没有任何 Desktop 版本会发送这个事件。两边不同时，请以本仓库的文档为准。

压缩包由 Node.js 24.18.0 和 npm 11.16.0 制作。可以用 [checksums.sha256](../checksums.sha256) [核对](../docs/testing.zh-CN.md#检查下载的文件)。
