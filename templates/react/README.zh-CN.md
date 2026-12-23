# React 模板

[繁體中文](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md)

[开发者首页](../../README.zh-CN.md) · [快速开始](../../docs/quickstart.zh-CN.md) · [清单文件](manifest.json) · [代码](src/main.tsx)

用 React 19 做的面板，附一个 `打聲招呼`（打声招呼）命令。它不请求任何权限，从 `@pawprint/plugin-sdk/base` 导入。要使用工作区、Git 或卡片，请改从 `@pawprint/plugin-sdk` 导入。

## 使用

请在本仓库的根目录执行，用创建工具复制一份：

```sh
node tools/create.ts react my.panel
cd my.panel
npm ci --ignore-scripts
npm run build
npm test
```

新文件夹可以独立使用，也包含检查器和测试。

## 直接构建模板

在这个文件夹执行 `npm ci --ignore-scripts`，再执行 `npm run build`，会得到 `demo.react.paw`。模板从 `../../sdk` 读取 SDK，所以要保留仓库的文件夹结构。模板本身没有测试。`npm test` 只能在创建工具生成的项目里使用。

接下来请看[操作指南](../../docs/guides.zh-CN.md)。
