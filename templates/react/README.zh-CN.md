# React 模板

[繁體中文](README.md) · [English](README.en.md) · **简体中文**

[开发者首页](../../README.zh-CN.md) · [程序入口](src/main.tsx) · [声明](manifest.json)

这个模板用 React 19 和 TypeScript 制作侧栏。只导入 `@pawprint/plugin-sdk/base`，不要求数据权限。打开面板时显示 `Panel ready`，按「打聲招呼」可更新文本。关闭面板时会卸载 React 组件。

在开发包根目录创建可移动的新项目。

```sh
node tools/create.ts react my.panel
cd my.panel
npm ci --ignore-scripts
npm run build
```

要直接测试原始模板，在 `templates/react` 运行最后两行，输出 `demo.react.paw`。修改 [main.tsx](src/main.tsx) 的 `draw` 可替换界面。开发时运行 `npm run dev`，再从 Desktop 的开发者模式加载项目文件夹。

需要 Pawprint 工作区或卡片接口时，请从 `@pawprint/plugin-sdk` 导入 `definePlugin`，并核对[版本与权限](../../docs/permissions.zh-CN.md)。
