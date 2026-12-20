# Pawprint 插件开发者指南

[繁體中文](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md)

**[下载小组起始包 ZIP](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip)**　·　[文件校验码](starters/pawprint-team-starter-sdk-1.2.0.zip.sha256)　·　[Windows 测试记录](https://github.com/yuipan0611/pawprint-developers/actions/workflows/team-starter.yml)

用 TypeScript 开发 Pawprint Desktop 的侧边栏面板和命令。使用小组起始包，在自己的电脑上就能完成首次构建和模拟测试。

## 在 Windows 上构建第一个插件

安装 [Node.js 24](https://nodejs.org/en/download)，解压 ZIP，在 `team.hello` 目录打开命令提示符。首次安装需要连接 npm。

```bat
npm.cmd ci --ignore-scripts
npm.cmd run build
npm.cmd test
```

**预期结果**　生成 `team.hello.paw`，4 项测试通过。修改 `src/main.tsx` 后重新运行最后两行。macOS 请将 `npm.cmd` 换成 `npm`。

## 插件如何连接白板？

```mermaid
flowchart LR
    P["插件面板"] --> S["Plugin SDK"]
    S -.->|本地测试| M["模拟桌面程序"]
    S -->|安装 .paw| D["Pawprint Desktop"]
    D -->|用户确认分享| B["团队白板"]
    classDef local fill:#e6f4ef,stroke:#35846c,color:#113e32
    classDef live fill:#e8f0fc,stroke:#4675ab,color:#163557
    classDef stub fill:#fff2d9,stroke:#b77916,color:#613d0c
    class P,S local
    class D,B live
    class M stub
```

起始示例只显示问候语。要分享卡片，插件先提交草稿，用户在 Desktop 中确认后才会发送到团队白板。 [查看分享流程图](docs/author-tooling.zh-CN.md#team-card-flow)

**交给组员测试**　把 `.paw` 和测试结果交给有兼容版 Desktop 的组员。安装、授权和分享需要在实际程序中验证。

## 完整开发包和参考资料

小组起始包已包含 SDK、原生 DOM 模板和测试。如需从头创建项目或使用 React，请用下方的完整开发包。

| 想做的事 | 从这里开始 |
|---|---|
| 直接安装现成插件 | [GitGraph](examples/gitgraph/README.zh-CN.md) · [任务清单](examples/field-tasks/README.zh-CN.md) · [安装包](packages/) |
| 创建第一个插件 | [原生 DOM 模板](templates/dom/README.zh-CN.md) · [React 模板](templates/react/README.zh-CN.md) |
| 在现有项目中使用 SDK | [SDK 压缩包](sdk/pawprint-plugin-sdk-1.2.0.tgz) · [安装与类型](sdk/README.zh-CN.md) |
| 查找接口与能力 | [生命周期与 API](docs/sdk-guide.zh-CN.md#api) · [只读 Git](docs/sdk-guide.zh-CN.md#本地-git-只读能力) · [团队文本卡片](docs/sdk-guide.zh-CN.md#团队文本卡片) |
| 团队卡片完整契约 | [API、票据、错误及数据格式](docs/card-contract.zh-CN.md) |
| 作者工具与真实宿主验收 | [固定版下载、面板环境、能力检查、模拟宿主、Desktop 申请](docs/author-tooling.zh-CN.md) |
| 测试及交付 | [版本与权限](docs/permissions.zh-CN.md) · [安装、验证与故障排查](docs/testing.zh-CN.md) · [SHA-256 摘要](checksums.sha256) |

<details>
<summary>展开完整开发包的安装、项目创建与交付步骤</summary>

**开发包 1.2.1** · SDK 1.2.0 · Host API 1.2.0 · Pawprint Desktop 0.3.0 · 2026-12-19 开发包预览

## 获取开发包

下载[开发包 1.2.1 与 SHA-256](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1)，或通过 Git 获取固定标签。先按[完整性检查](docs/author-tooling.zh-CN.md)核对 ZIP；只靠开发包即可构建并运行模拟测试。

```sh
git clone --branch v1.2.1 https://github.com/yuipan0611/pawprint-developers.git
cd pawprint-developers
```

- **构建与验证**需要 Node.js 22.18 或更新版本及 npm。开发包使用 Node.js 24.18.0 和 npm 11.16.0 制作。首次安装构建依赖需要连到 npm。
- **在桌面运行**需要另备兼容的 Pawprint Desktop。本文以 0.3.0 预览版为准。预览界面使用繁体中文，文中保留实际按钮名称。目前没有公开安装包和自动开通的测试团队，请按[预览申请](docs/author-tooling.zh-CN.md)获取兼容环境。
- **试用 GitGraph**需要一份至少有一次提交的本地 Git 仓库，请参阅 [Git 目录限制](examples/gitgraph/README.zh-CN.md#安装与使用)。**试用任务清单的分享流程**需要支持文本卡片的团队服务、可登录的账号及团队主白板。

## 创建第一个插件

1. 在开发包根目录创建新项目。`my.hello` 是插件标识符，可换成自己的 `publisher.name`。要使用 React，将第一行的 `dom` 改为 `react`，其余步骤相同。

   ```sh
   node tools/create.ts dom my.hello
   cd my.hello
   npm ci --ignore-scripts
   npm run build
   npm test
   ```

2. 确认项目目录产生 `my.hello.paw`。`npm run build` 会先做 TypeScript 类型和权限检查，再打包和验证安装包。`npm test` 运行附带的模拟测试。
3. 在 Desktop 打开「外掛 → 安裝套件」并选择该文件。核对插件 ID、来源、版本及权限后，按「確認並啟用」。
4. 打开面板。原生 DOM 模板没有取得可选权限时，会先显示 `Panel ready`。回插件列表按「打聲招呼」，面板应显示 `Hello from a command`。

新项目已包含 SDK 的 `.tgz`、锁文件和模板，可把整个文件夹移到其他位置并独立构建。请把 `.tgz` 与 `package-lock.json` 一起保留。要直接在其他位置创建项目，先切到目标上层目录，再以完整路径运行开发包的 `tools/create.ts`。工具要求新目录名称可用，遇到同名目录会结束。

### 修改面板并在桌面试运行

| 文件 | 负责的内容 |
|---|---|
| `manifest.json` | 插件 ID、版本、Host API 兼容范围、侧栏、指令与权限 |
| `src/main.tsx` | 面板启动、渲染、指令处理与关闭时的清理 |
| `src/panel.html` | 侧栏 HTML 与容器，模板从 `#root` 挂载界面 |
| `package.json` | 构建、类型检查、监听指令及依赖版本 |

在新项目运行 `npm run dev`，等候首次构建完成。从「外掛 → 開發者模式」选择含 `manifest.json` 的项目目录。修改程序或 HTML 后等候构建完成，再按「重新載入」及确认。若修改 manifest，先停止并重新运行 `npm run dev`，再从 Desktop 重新加载。开发文件夹与安装套件若使用同一 ID，切换来源前先从插件列表移除原项目。

## 安装示例

1. 下载对应的 `.paw`，或使用本地开发包 `packages/` 中的同一文件。两个安装包都属于未签名的本地预览版。可先比对 [SHA-256 记录](checksums.sha256)。
2. 选择对应的使用流程，再从 Desktop 的「外掛 → 安裝套件」核对来源和权限。GitGraph 请先在 Desktop 选择本地 Git 仓库根目录。

| 示例 | 可用来学什么 | 文件 |
|---|---|---|
| [GitGraph](examples/gitgraph/README.zh-CN.md) | 从获授权的本地仓库读取只读历史、分页、切换分支及显示提交详情 | [安装包](packages/pawprint.gitgraph.paw) · [主程序](examples/gitgraph/src/main.tsx) · [权限声明](examples/gitgraph/manifest.json) |
| [任务清单](examples/field-tasks/README.zh-CN.md) | 读取一张获授权的便签、提出草稿、让用户确认分享，以及在 Web 白板查看静态预览 | [安装包](packages/studio.tasks.paw) · [主程序](examples/field-tasks/src/main.tsx) · [权限声明](examples/field-tasks/manifest.json) |

直接构建 `templates/` 或 `examples/` 下的原始项目时，保留开发包目录结构，这些项目通过 `../../sdk/` 读取 SDK。

## 验证及交付

在开发包根目录运行 `npm run verify`。工具会比对三份文件的 SHA-256，并在临时目录重建两套模板和两个示例，再逐字节比对两个示例产物与附带安装包，重建两个新项目及运行模拟测试，并构建最小卡片面板。请在原始开发包中运行这项比对。

交付自制插件前，请在自己的项目运行 `npm run build` 和 `npm test`，再用干净的 Desktop 配置文件安装产物。以合成数据验证打开、拒绝可选权限、停用、重新启用及移除。可将验过的 `.paw` 与文件 SHA-256 交给可信的试用者。若要一起交付源代码，附上锁文件与相符的 SDK 压缩包。

构建验证只涵盖文件及打包。桌面操作、团队分享及先前验收的环境请见 [安装、验证与故障排查](docs/testing.zh-CN.md)。

</details>
