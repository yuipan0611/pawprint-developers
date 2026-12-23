# @pawprint/plugin-sdk 1.2.0

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[Developer home](../README.en.md) · [API reference](../docs/api-reference.en.md) · [Command line](../docs/manifest.en.md#command-line) · [Permissions and versions](../docs/permissions.en.md)

Copy [pawprint-plugin-sdk-1.2.0.tgz](pawprint-plugin-sdk-1.2.0.tgz) into your Node.js project and run this in the folder that contains `package.json`.

```sh
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz
npm ls @pawprint/plugin-sdk
```

You can then use `npx --no-install pawplugin`. If you start from nothing, use [the generator](../docs/quickstart.en.md#5-create-a-plugin-with-your-own-id) instead. It also sets up types, checkers and tests.

| Import from | Contains | Types |
|---|---|---|
| `@pawprint/plugin-sdk` | Everything: workspace, Git and team cards, plus the next row | [index.ts](types/index.ts) · [git.ts](types/git.ts) |
| `@pawprint/plugin-sdk/base` | Only starting and stopping a panel, `ctx.has`, commands and events | [base.ts](types/base.ts) |

The files in `types` come straight from the SDK archive and are there to read. In your code, import from the two package names above.

The README inside the archive is older and still describes `onWorkspaceChanged` as a working hint. No Desktop version sends that event. Where the two differ, follow the documentation in this repository.

The archive was made with Node.js 24.18.0 and npm 11.16.0. You can [verify it](../docs/testing.en.md#check-downloaded-files) with [checksums.sha256](../checksums.sha256).
