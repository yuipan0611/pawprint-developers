# Pawprint plugin starter

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Starter version: **1.2.2**. It contains SDK 1.2.0 and needs Host API 1.2.0.

This folder is a complete TypeScript plugin project. You can start without Pawprint Desktop or a team account. The first install needs the npm registry.

## First use

1. Install [Node.js](https://nodejs.org/en/download) 22.18 or newer. Version 24 is recommended.
2. Extract the ZIP and open a terminal in the `team.hello` folder. You should see `package.json` in it.
3. Run one line at a time. If a line fails, stop and fix that first.

Windows:

```bat
npm.cmd ci --ignore-scripts
npm.cmd run build
npm.cmd test
```

macOS or Linux:

```sh
npm ci --ignore-scripts
npm run build
npm test
```

You now have `team.hello.paw`, and all 5 tests pass. To move to another computer, keep the `.tgz` file and `package-lock.json` and install again. Do not copy `node_modules`.

## Make it your own

| File | Purpose |
|---|---|
| `src/main.tsx` | The code |
| `src/panel.html` | HTML and styles of the panel |
| `manifest.json` | ID, version, commands, panels and permissions |
| `testing/starter-panel.test.ts` | Checks the built panel, also when a read times out. If you change what the panel does, change this too. |
| `testing/author-support.test.ts` | Checks permission names, the text rules for cards and the sharing flow. It does not test your own features. |
| `testing/team-card-panel.tsx` | A sample that shares a card. It is not used by default. |

- To add a test, put a file whose name ends in `.test.ts` into `testing`. `npm test` runs it automatically.
- Always build before testing, because the panel tests read the built files.
- To change the ID, edit `id` in `manifest.json` and the `.paw` file name in the `build` command in `package.json`. Every plugin needs its own ID.

## What these tests do not cover

The tests use a simulated Desktop. They do not cover the sandbox, the layout, Git history or real sharing. Check those in Pawprint Desktop, as described in [Testing and delivery](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/testing.en.md). When you deliver a plugin, say what you did not test.

Do not put passwords, keys, personal data or real board content into the project or the `.paw`.

More: [Quickstart](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/quickstart.en.md) · [Guides](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/guides.en.md) · [Troubleshooting](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/troubleshooting.en.md)
