# GitGraph 0.1.0

[繁體中文](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md)

[开发者首页](../../README.zh-CN.md) · [安装包](../../packages/pawprint.gitgraph.paw) · [权限说明](../../docs/permissions.zh-CN.md)

Pawprint Desktop 首个官方插件。用公开 SDK 的原生 DOM 模板制作，从一般的「安裝套件」入口加载。宿主不预装 GitGraph，用户可取消、停用及移除。这是未签名的本地预览版。

## 安装与使用

1. 在 Pawprint Desktop 0.2.0 或 0.3.0 上方按「選取 Git 資料夾」，选一个可信且含完整 `.git` 目录的本地项目。预览版在 macOS 使用 `/usr/bin/git`。暂不支持裸库、浅克隆、链接工作树、外部对象库或引用其他配置文件的仓库。
2. 在「外掛」按「安裝套件」，选择 `pawprint.gitgraph.paw`。核对来源、版本、目前工作区、文件夹及两项权限。来源未验证时只安装已自行核对的套件。
3. 按「確認並啟用」再按「開啟 GitGraph」。用菜单切换分支或标签，点猫掌标示路径。按提交列可看完整消息、SHA、父提交与文件名。合并提交以第一父提交为基准。点底部按钮续读，每页最多 50 笔。
4. 历史异动时按「重新載入」。更换文件夹、切换工作区或重启后，重新核对并授权。返回「外掛清單」可停用或移除。

[声明](manifest.json)要求 `workspace.active` 与 `git.history.read`。插件只拿到工作区名称、文件夹名称、短期令牌和只读历史。提交消息和相对文件名可能含私人信息。插件不取得工作区文件内容、不上传、不运行 Git 指令。

### 创建合成测试仓库

可在尚无 `pawprint-git-demo` 的上层目录运行下列指令，再于 Desktop 选择新建的文件夹。示范作者只套用到这两笔本地提交。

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

## 独立构建

保留开发包的目录结构，进入 `examples/gitgraph`。SDK 由 [sdk 目录](../../sdk/README.zh-CN.md)提供。使用 Node.js 22.18 以上与 npm 运行下列指令。第一次需下载锁文件中的开发工具。

```sh
npm ci --ignore-scripts
npm ls --depth=0
npm run build
```

[开发依赖](package.json)只有 `@pawprint/plugin-sdk` 1.2.0 与 TypeScript 5.9.3。SDK 的打包工具使用 esbuild。项目不依赖宿主源代码或运行期套件。`build` 依序检查类型、运行 `pawplugin pack` 与 `pawplugin check pawprint.gitgraph.paw`。开发时可用 `npm run dev` 搭配 Desktop 的开发文件夹模式。

锁文件保留两种已核对的 SDK 压缩包摘要。Node.js 22.23.5 搭配 npm 10.9.9 和 Node.js 24.18.0 搭配 npm 11.16.0 的压缩结果不同，解压后的 tar 数据完全相同。若自行重打包得到其他摘要，先核对来源和内容。

参考 [Git 只读契约](../../docs/sdk-guide.zh-CN.md#本地-git-只读能力)和[验收步骤](../../docs/testing.zh-CN.md)。

## 来源与授权

[版面计算](src/graph.ts)与 [SVG 猫掌绘制](src/draw.ts)改编自 [Pawprint GitGraph v0.1.1](https://github.com/yuipan0611/pawprint-git-graph/tree/c3341f50e64c7ea42df5581771958e30c4ed7a8a/editor)，保留 [MIT 授权](LICENSE)及套件内的授权声明。改用本地图形类型，移除原有通信依赖。[数据取得、生命周期与交互](src/main.tsx)使用 Desktop SDK。[侧栏](src/panel.html)自带样式。

固定版本、权限检查器和 Desktop 预览申请见[作者工具](../../docs/author-tooling.zh-CN.md)。
