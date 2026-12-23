# Plain DOM template

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[Developer home](../../README.en.md) · [Quickstart](../../docs/quickstart.en.md) · [Manifest](manifest.json) · [Code](src/main.tsx)

A panel without a framework, with one command, `打聲招呼` (Say hello). It asks for the optional permission `workspace.active`. If it is granted, the panel shows the workspace name. If not, it shows `Panel ready`.

## Use it

Run the generator in the root of this repository to make your own copy:

```sh
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

The new folder works on its own and includes the checkers and tests.

## Build the template itself

In this folder, run `npm ci --ignore-scripts` and then `npm run build`. You get `demo.hello.paw`. The template reads the SDK from `../../sdk`, so keep the folder structure of the repository. The template itself has no tests. `npm test` works only in a project made by the generator.

Continue with the [guides](../../docs/guides.en.md).
