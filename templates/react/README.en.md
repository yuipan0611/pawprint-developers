# React Template

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[Developer home](../../README.en.md) · [Entry point](src/main.tsx) · [Manifest](manifest.json)

Build a sidebar with React 19 and TypeScript. The template imports only `@pawprint/plugin-sdk/base` and requires no data access. It displays `Panel ready` on opening. **Say Hello (打聲招呼)** updates the message. Closing the panel unmounts the React components.

From the kit root, generate a portable project.

```sh
node tools/create.ts react my.panel
cd my.panel
npm ci --ignore-scripts
npm run build
npm test
```

To build the original template, run the `npm ci --ignore-scripts` and `npm run build` in `templates/react`. The output is `demo.react.paw`. Edit `draw` in [main.tsx](src/main.tsx) to change the interface. For development, run `npm run dev` and load the project folder from Desktop's **Developer Mode (開發者模式)**.

To use Pawprint workspace or card APIs, import `definePlugin` from `@pawprint/plugin-sdk` and review [Versions and Permissions](../../docs/permissions.en.md).

Generated projects include the capability checker and synthetic tests. For direct template builds use `npm run verify` at kit root to verify those tools. See [author tools and panel restrictions](../../docs/author-tooling.en.md).
