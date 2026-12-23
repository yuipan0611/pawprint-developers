# 示例：GitGraph

[繁體中文](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md)

[开发者首页](../../README.zh-CN.md) · [安装包](../../packages/pawprint.gitgraph.paw) · [代码](src/main.tsx) · [清单文件](manifest.json)

这个插件把本地 Git 仓库的提交历史画成图。可以用它学习[读取 Git 历史](../../docs/guides.zh-CN.md#读取-git-历史)。它的 ID 是 `pawprint.gitgraph`，版本 0.1.0。它没有内置在 Desktop，安装方式和其他插件一样。

## 值得看的地方

- 它需要两个权限：`workspace.active` 和 `git.history.read`。
- 每次加载 50 个提交，再用游标往下读。
- 历史或文件夹改变时，会清掉旧的行。
- 它拿不到文件内容。不过提交消息和文件名仍可能含有私人信息。

## 在 Desktop 试用

> 需要 Pawprint Desktop。上次手动操作是在 Desktop 0.3.0，这一版文档没有在程序里实际操作。

1. 按 `選取 Git 資料夾`，选择[支持的仓库](../../docs/api-reference.zh-CN.md#支持的仓库)的根目录。
2. 在右侧的插件列表按 `安裝套件`，选择 `pawprint.gitgraph.paw`。看不到列表时才按 `外掛`。核对文件夹和权限后按 `確認並啟用`。
3. 按 `開啟 GitGraph`。可以选分支、点猫爪标示路径，或点一行看提交的详情。
4. 有新提交之后，在面板按 `重新載入`。

### 创建测试用的仓库

请在还没有 `pawprint-git-demo` 的文件夹运行。名称和地址是虚构的，只用在这两个提交。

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

## 构建

SDK 从 `../../sdk` 读取，所以要保留仓库的文件夹结构。请在 `examples/gitgraph` 运行。

```sh
npm ci --ignore-scripts
npm run build
```

会得到 `pawprint.gitgraph.paw`，和仓库里的安装包完全相同。

## 来源与许可证

[布局计算](src/graph.ts)和[猫爪绘制](src/draw.ts)改编自 [Pawprint GitGraph v0.1.1](https://github.com/yuipan0611/pawprint-git-graph/tree/c3341f50e64c7ea42df5581771958e30c4ed7a8a/editor)。这个示例采用 [MIT 许可证](LICENSE)，许可证内容也包含在插件包里。
