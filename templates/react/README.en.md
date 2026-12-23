# React template

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[Developer home](../../README.en.md) · [Quickstart](../../docs/quickstart.en.md) · [Manifest](manifest.json) · [Code](src/main.tsx)

A panel built with React 19, with one command, `打聲招呼` (Say hello). It asks for no permissions and imports from `@pawprint/plugin-sdk/base`. To use the workspace, Git or cards, import from `@pawprint/plugin-sdk`.

## Use it

Run the generator in the root of this repository to make your own copy:

```sh
node tools/create.ts react my.panel
cd my.panel
npm ci --ignore-scripts
npm run build
npm test
```

The new folder works on its own and includes the checkers and tests.

## Build the template itself

In this folder, run `npm ci --ignore-scripts` and then `npm run build`. You get `demo.react.paw`. The template reads the SDK from `../../sdk`, so keep the folder structure of the repository. The template itself has no tests. `npm test` works only in a project made by the generator.

Continue with the [guides](../../docs/guides.en.md).
