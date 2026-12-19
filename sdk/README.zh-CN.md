# @pawprint/plugin-sdk 1.2.0

[繁體中文](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md)

[开发者首页](../README.zh-CN.md) · [完整指南](../docs/sdk-guide.zh-CN.md) · [权限与版本](../docs/permissions.zh-CN.md)

将 [pawprint-plugin-sdk-1.2.0.tgz](pawprint-plugin-sdk-1.2.0.tgz) 拷贝到自己的 Node.js 项目根目录，在 `package.json` 旁运行下列指令。使用本地压缩包安装，无需取得 Pawprint 的私有源代码。

```sh
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz
npm ls @pawprint/plugin-sdk
```

安装后可使用 `npx --no-install pawplugin`。空项目的完整初始化步骤见[原生 DOM](../docs/sdk-guide.zh-CN.md#原生-dom)或 [React](../docs/sdk-guide.zh-CN.md#react)。已经有 `src/` 或 `manifest.json` 的项目请引用模板手动集成。

| SDK 入口 | 用途 | 随附原始类型 |
|---|---|---|
| `@pawprint/plugin-sdk/base` | 通用生命周期、能力查找、指令与事件 | [base.ts](types/base.ts) |
| `@pawprint/plugin-sdk` | Pawprint 工作区、单卡授权、提出草稿与只读 Git | [index.ts](types/index.ts) · [git.ts](types/git.ts) |

`types/` 内的文件直接取自 SDK 压缩包，供脱机查阅。程序请从上表套件入口导入，让打包工具使用相符的运行程序。`pawplugin` 已随 SDK 提供。

这份压缩包使用 Node.js 24.18.0 与 npm 11.16.0 制作。[SHA-256 记录](../checksums.sha256)可用来核对本份压缩包。
SDK CLI 的 pack/build 不执行 TypeScript 类型检查，请先 `npx --no-install tsc --noEmit`，并使用[作者工具](../docs/author-tooling.zh-CN.md)检查 Pawprint 权限和兼容版本。完整卡片 API 见[团队卡片契约](../docs/card-contract.zh-CN.md)。
