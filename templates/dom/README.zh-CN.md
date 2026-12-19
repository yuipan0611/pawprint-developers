# 原生 DOM 模板

[繁體中文](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md)

[开发者首页](../../README.zh-CN.md) · [程序入口](src/main.tsx) · [声明](manifest.json)

用最少依赖创建侧栏，注册「打聲招呼」指令。这个模板使用 `@pawprint/plugin-sdk`，选用 `workspace.active` 权限。没有授权时显示 `Panel ready`，授权后显示工作区名称。

在开发包根目录创建可移动的新项目。

```sh
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

要直接测试原始模板，在 `templates/dom` 运行`npm ci --ignore-scripts` 和 `npm run build` 两条命令，输出 `demo.hello.paw`。修改文本和交互从 [main.tsx](src/main.tsx) 开始，HTML 和样式放在 [panel.html](src/panel.html)。开发时运行 `npm run dev`，再从 Desktop 开发者模式选择项目文件夹。

若要把文本送到团队白板，请先读[单卡授权示例](../../docs/sdk-guide.zh-CN.md#团队文本卡片)。

生成的新项目包含能力检查与模拟测试。直接构建原始模板时，在开发包根目录运行 `npm run verify` 验证上述工具。请参阅[作者工具和面板限制](../../docs/author-tooling.zh-CN.md)。
