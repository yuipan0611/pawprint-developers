# Plain DOM Template

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[Developer home](../../README.en.md) · [Entry point](src/main.tsx) · [Manifest](manifest.json)

Build a sidebar with minimal dependencies and register the **Say Hello (打聲招呼)** command. This template uses `@pawprint/plugin-sdk` and requests optional `workspace.active` access. The panel shows `Panel ready` when you decline that permission, or the current workspace name when you grant it.

From the kit root, generate a portable project.

```sh
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

To build the original template, run the `npm ci --ignore-scripts` and `npm run build` in `templates/dom`. The output is `demo.hello.paw`. Edit [main.tsx](src/main.tsx) to change the text and interactions. Use [panel.html](src/panel.html) for HTML and styling. For development, run `npm run dev` and select the project folder from Desktop's **Developer Mode (開發者模式)**.

To share text to a team board, start with the [one-card authorization example](../../docs/sdk-guide.en.md#team-text-cards).

Generated projects include the capability checker and synthetic tests. For direct template builds use `npm run verify` at kit root to verify those tools. See [author tools and panel restrictions](../../docs/author-tooling.en.md).
