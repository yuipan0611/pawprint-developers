# GitGraph 0.1.0

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[Developer home](../../README.en.md) · [Package](../../packages/pawprint.gitgraph.paw) · [Permissions](../../docs/permissions.en.md)

GitGraph is the first official Pawprint Desktop plugin. It uses the public SDK's plain DOM template and is installed through **Install Package (安裝套件)**. This unsigned local preview is a separate install. You can cancel installation, disable the plugin, or remove it.

## Install and use

1. In Pawprint Desktop 0.2.0 or 0.3.0, choose **Select Git Folder (選取 Git 資料夾)** and select a trusted local repository with a complete `.git` directory. The macOS preview uses `/usr/bin/git`. Bare repositories, shallow clones, linked worktrees, external object stores, and repositories that include additional config files are unsupported.
2. Under **Plugins (外掛)**, choose **Install Package (安裝套件)** and select `pawprint.gitgraph.paw`. Review the source, version, current workspace, folder, and both permissions. Install only a package whose source you have verified.
3. Choose **Confirm and Enable (確認並啟用)** followed by **Open GitGraph (開啟 GitGraph)**. Use the selector to switch branches or tags. Select a paw to highlight its path, or a commit row to read the full message, SHA, parents, and file names. Merge details are relative to the first parent. Use the bottom button to load more, up to 50 commits per page.
4. Choose **Reload (重新載入)** when the history changes. Review and authorize access again after switching folders or workspaces, or restarting. Return to the plugin list to disable or remove GitGraph.

The [manifest](manifest.json) requests `workspace.active` and `git.history.read`. The plugin receives the workspace name, folder label, a short-lived token, and read-only history. Commit messages and relative file names may contain private information. Working file contents, uploads, and command execution are outside the plugin API.

### Make a synthetic test repository

Run these commands from a parent directory where `pawprint-git-demo` does not exist. Select the resulting folder in Desktop. The sample identity applies only to these two local commits.

```sh
mkdir pawprint-git-demo
cd pawprint-git-demo
git init
printf '# Field Notes\n' > notes.md
git add notes.md
git -c user.name="Pawprint Demo" -c user.email="demo@example.invalid" commit -m "Add field notes"
printf '\nPack a field notebook.\n' >> notes.md
git add notes.md
git -c user.name="Pawprint Demo" -c user.email="demo@example.invalid" commit -m "Add a packing reminder"
```

## Build on its own

Keep the kit's directory structure and open `examples/gitgraph`. The SDK comes from the [sdk directory](../../sdk/README.en.md). Use Node.js 22.18 or later and npm. The first run downloads the tools pinned in the lockfile.

```sh
npm ci --ignore-scripts
npm ls --depth=0
npm run build
```

The [development dependencies](package.json) are `@pawprint/plugin-sdk` 1.2.0 and TypeScript 5.9.3. The SDK bundler uses esbuild. The build is independent of the host source and runtime packages. `build` checks TypeScript, runs `pawplugin pack`, and then runs `pawplugin check pawprint.gitgraph.paw`. Use `npm run dev` with Desktop's developer folder mode during development.

The lockfile records two verified SDK archive hashes. Node.js 22.23.5 with npm 10.9.9 and Node.js 24.18.0 with npm 11.16.0 produce different compressed outputs containing identical tar data. Check the source and contents if repacking produces a different hash.

See the [read-only Git contract](../../docs/sdk-guide.en.md#read-only-local-git) and [manual checks](../../docs/testing.en.md#manual-checks).

## Source and license

The [graph layout](src/graph.ts) and [SVG paw drawing](src/draw.ts) are adapted from [Pawprint GitGraph v0.1.1](https://github.com/yuipan0611/pawprint-git-graph/tree/c3341f50e64c7ea42df5581771958e30c4ed7a8a/editor). The [MIT license](LICENSE) and the bundled license notice are preserved. The port uses local graph types and replaces the original transport dependency. [Data access, lifecycle, and interactions](src/main.tsx) use the Desktop SDK. The [sidebar](src/panel.html) includes its own styles.

See [author tooling](../../docs/author-tooling.en.md) for versioned downloads, capability checks and Desktop preview access.
