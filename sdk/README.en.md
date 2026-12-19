# @pawprint/plugin-sdk 1.2.0

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[Developer home](../README.en.md) · [Full guide](../docs/sdk-guide.en.md) · [Permissions and versions](../docs/permissions.en.md)

Copy [pawprint-plugin-sdk-1.2.0.tgz](pawprint-plugin-sdk-1.2.0.tgz) to your Node.js project root and run these commands beside `package.json`. Installing the archive locally gives you the SDK without access to Pawprint's private source.

```sh
npm install --save-dev --ignore-scripts ./pawprint-plugin-sdk-1.2.0.tgz
npm ls @pawprint/plugin-sdk
```

You can now run `npx --no-install pawplugin`. For a new project, see the [plain DOM](../docs/sdk-guide.en.md#plain-dom) or [React](../docs/sdk-guide.en.md#react) setup. If your project already has a `src/` folder or `manifest.json`, use the templates as manual integration references.

| SDK entry point | Use | Included TypeScript sources |
|---|---|---|
| `@pawprint/plugin-sdk/base` | Host-independent lifecycle, capability checks, commands, and events | [base.ts](types/base.ts) |
| `@pawprint/plugin-sdk` | Pawprint workspace, one-card authorization, draft proposals, and read-only Git | [index.ts](types/index.ts) · [git.ts](types/git.ts) |

The files in `types/` come directly from the SDK archive and can be read offline. Import through the package entry points above so the bundler uses the matching runtime code. The SDK includes the `pawplugin` CLI.

This archive was built with Node.js 24.18.0 and npm 11.16.0. Use the [SHA-256 checksums](../checksums.sha256) to verify the supplied file.
Use `npx --no-install tsc --noEmit` before packing, and the [author tooling](../docs/author-tooling.en.md) to check permission names and compatibility. SDK CLI pack/build does not type check. See the [team-card contract](../docs/card-contract.en.md) for the full card API.
