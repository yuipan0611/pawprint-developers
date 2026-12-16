# Pawprint Plugin Developer Guide

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md)

**Developer kit 1.2.0** · SDK 1.2.0 · Host API 1.2.0 · Pawprint Desktop 0.3.0 · Local preview, December 16, 2026

Build sidebar panels and commands for Pawprint Desktop with TypeScript. This kit includes the SDK, plain DOM and React templates, two buildable examples, and ready-to-install `.paw` packages. If you only want to try an existing plugin, start with “Install an example.”

| What you want to do | Where to start |
|---|---|
| Install a ready-made plugin | [GitGraph](examples/gitgraph/README.en.md) · [Task List](examples/field-tasks/README.en.md) · [Packages](packages/) |
| Create your first plugin | [Plain DOM template](templates/dom/README.en.md) · [React template](templates/react/README.en.md) |
| Use the SDK in an existing project | [SDK archive](sdk/pawprint-plugin-sdk-1.2.0.tgz) · [Installation and types](sdk/README.en.md) |
| Look up the API and capabilities | [Lifecycle and API](docs/sdk-guide.en.md#api) · [Read-only Git](docs/sdk-guide.en.md#read-only-local-git) · [Team text cards](docs/sdk-guide.en.md#team-text-cards) |
| Test and deliver | [Versions and permissions](docs/permissions.en.md) · [Installation, testing, and troubleshooting](docs/testing.en.md) · [SHA-256 checksums](checksums.sha256) |

## Get the kit

Clone with Git, or choose **Code → Download ZIP** on GitHub and open the extracted kit's root folder.

```sh
git clone https://github.com/yuipan0611/pawprint-developers.git
cd pawprint-developers
```

- **To build and verify plugins**, use Node.js 22.18 or later and npm. The kit was prepared with Node.js 24.18.0 and npm 11.16.0. The first dependency install needs access to npm.
- **To run a plugin in Desktop**, obtain a compatible build of Pawprint Desktop separately. This guide uses preview version 0.3.0. The kit provides the plugins and SDK. Desktop preview controls appear in Traditional Chinese, so the steps below include their on-screen labels.
- **To try GitGraph**, use a local Git repository with at least one commit and check the [repository requirements](examples/gitgraph/README.en.md#install-and-use). **To try Task List sharing**, you need a team service that supports text cards, an account, and access to the team's main board.

## Build your first plugin

1. Run these commands from the kit root. Replace `my.hello` with your own `publisher.name` plugin ID. To use React, change `dom` to `react` in the first command.

   ```sh
   node tools/create.ts dom my.hello
   cd my.hello
   npm ci --ignore-scripts
   npm run build
   ```

2. Look for `my.hello.paw` in the project folder. `npm run build` runs the TypeScript checks, packs the plugin, and verifies the package.
3. In Desktop, choose **Plugins (外掛) → Install Package (安裝套件)** and select the file. Review the ID, source, version, and permissions. Choose **Confirm and Enable (確認並啟用)**.
4. Open the panel. With the optional permission declined, the plain DOM template first shows `Panel ready`. Return to the plugin list and choose **Say Hello (打聲招呼)**. The panel should show `Hello from a command`.

The generated project includes its own SDK `.tgz`, lockfile, and template files. You can move the whole folder and build it on its own. Keep the `.tgz` and `package-lock.json` together. To generate the project elsewhere, go to the intended parent folder and run the kit's `tools/create.ts` using its full path. The tool exits if a folder with that ID already exists.

### Edit and preview the panel in Desktop

| File | What it controls |
|---|---|
| `manifest.json` | Plugin ID and version, Host API range, sidebar, commands, and permissions |
| `src/main.tsx` | Panel startup, rendering, command handlers, and cleanup on close |
| `src/panel.html` | The sidebar HTML and container. Templates mount the interface into `#root` |
| `package.json` | Build, type-check and watch commands, plus dependency versions |

Run `npm run dev` in the new project and wait for the first build. In Desktop, choose **Plugins (外掛) → Developer Mode (開發者模式)** and select the folder containing `manifest.json`. After changing the code or HTML, wait for the build, select **Reload (重新載入)**, and confirm. If you edit the manifest, restart `npm run dev` before reloading in Desktop. If a development folder and package share an ID, remove the existing entry from the plugin list before switching sources.

## Install an example

1. Download the relevant `.paw` or use the copy in the kit's `packages/` directory. Both are unsigned local preview packages. Compare their hashes with the [SHA-256 checksums](checksums.sha256).
2. Follow the example's instructions. Use **Plugins (外掛) → Install Package (安裝套件)** in Desktop to review the source and permissions. Select the local Git root in Desktop before installing GitGraph.

| Example | What it demonstrates | Files |
|---|---|---|
| [GitGraph](examples/gitgraph/README.en.md) | Read authorized local Git history, load more results, switch branches, and display commit details | [Package](packages/pawprint.gitgraph.paw) · [Entry point](examples/gitgraph/src/main.tsx) · [Manifest](examples/gitgraph/manifest.json) |
| [Task List](examples/field-tasks/README.en.md) | Read one authorized sticky note, propose a draft, let the user confirm sharing, and view a static preview on the web board | [Package](packages/studio.tasks.paw) · [Entry point](examples/field-tasks/src/main.tsx) · [Manifest](examples/field-tasks/manifest.json) |

Keep the kit's directory structure when building a project directly under `templates/` or `examples/`. Those projects load the SDK through `../../sdk/`.

## Verify and deliver

Run `npm run verify` from the kit root. It checks three SHA-256 hashes, rebuilds two templates and two examples in a temporary directory, and compares the two example outputs byte for byte with the supplied packages. Use the original kit for those comparisons.

Before delivering your own plugin, run `npm run build` in its project and install the output in a clean Desktop profile. Use synthetic data to check opening, declining optional permissions, disabling, re-enabling, and removing the plugin. You can give trusted testers the verified `.paw` and its SHA-256 checksum. For source handoff, include the lockfile and matching SDK archive.

The build check covers files and packaging. For Desktop operations, team sharing, and the scope of earlier validation, see [Installation, testing, and troubleshooting](docs/testing.en.md).
