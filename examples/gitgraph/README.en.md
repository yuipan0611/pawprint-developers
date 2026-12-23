# Example: GitGraph

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[Developer home](../../README.en.md) · [Package](../../packages/pawprint.gitgraph.paw) · [Code](src/main.tsx) · [Manifest](manifest.json)

This plugin draws the commit history of a local Git repository. Use it to learn [reading Git history](../../docs/guides.en.md#read-git-history). Its ID is `pawprint.gitgraph`, version 0.1.0. It is not built into Desktop and is installed like any other plugin.

## What to look at

- It needs two permissions, `workspace.active` and `git.history.read`.
- It loads 50 commits at a time and continues with the cursor.
- It clears old rows when the history or the folder changes.
- It never receives file contents. Commit messages and file names can still contain private information.

## Try it in Desktop

> Needs Pawprint Desktop. Last run by hand in Desktop 0.3.0. Not run in the app for this edition.

1. Click `選取 Git 資料夾` (Select Git folder) and choose the root of a [supported repository](../../docs/api-reference.en.md#supported-repositories).
2. In the plugin list on the right, click `安裝套件` (Install package) and choose `pawprint.gitgraph.paw`. Click `外掛` (Plugins) only if you do not see the list. Check the folder and the permissions and click `確認並啟用` (Confirm and enable).
3. Click `開啟 GitGraph` (Open GitGraph). Choose a branch, click a paw to highlight its path, or click a row to see the details of a commit.
4. After new commits, click `重新載入` (Reload) in the panel.

### Make a repository to test with

Run this in a folder that does not contain `pawprint-git-demo` yet. The name and address are made up and are used only for these two commits.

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

## Build it

Keep the folder structure of the repository, because the SDK is read from `../../sdk`. Run this in `examples/gitgraph`.

```sh
npm ci --ignore-scripts
npm run build
```

You get `pawprint.gitgraph.paw`, which is identical to the package in this repository.

## Source and license

The [graph layout](src/graph.ts) and the [paw drawing](src/draw.ts) are adapted from [Pawprint GitGraph v0.1.1](https://github.com/yuipan0611/pawprint-git-graph/tree/c3341f50e64c7ea42df5581771958e30c4ed7a8a/editor). This example has an [MIT license](LICENSE). The license text is also inside the package.
