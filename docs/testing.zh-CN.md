# 测试与交付

[繁體中文](testing.md) · [English](testing.en.md) · **简体中文** · [日本語](testing.ja.md)

[开发者首页](../README.zh-CN.md) · [快速开始](quickstart.zh-CN.md) · [操作指南](guides.zh-CN.md) · [排查问题](troubleshooting.zh-CN.md)

没有 Desktop 也能测试插件的大部分内容。权限、分享和外观仍要在真正的程序里检查。

| 层级 | 需要 | 能证明什么 |
|---|---|---|
| 自动测试 | Node.js | 你的逻辑搭配真的 SDK 和模拟的 Desktop 能运作 |
| 一台 Mac | Desktop | 安装、同意、沙盒和布局能运作 |
| 两个人 | Desktop、一个团队和第二台设备 | 分享能运作，没装插件的队友看到正确文字 |

## 自动测试

```sh
npm run build
npm test
```

`npm test` 运行 `testing` 里的文件。它们加载真的 SDK，并用模拟的 Desktop [mock-host.ts](../testing/mock-host.ts) 代替主程序。它只在内存里放虚构数据，不连到任何地方。

| 控制项 | 模拟什么 |
|---|---|
| `createMockHost(permissions)` | 以这些权限开始。默认是 `selection.read` 和 `card.propose`。 |
| `host.allowNote(text, version)` | 用户允许一张便签 |
| `host.allowCard(payload, version)` | 用户允许一张由你的插件创建的卡片 |
| `host.changeSource()` | 有人改了来源卡片 |
| `host.failNext(operation, code)` | 下一次 `selection.read` 或 `card.propose` 以这个代码失败 |
| `host.preview` | 等待中的草稿，没有就是 `undefined` |
| `host.confirm()` | 用户确认。返回 `created`、`updated`、`conflict` 或 `no-draft`。 |
| `host.cancel()` | 用户取消 |
| `host.publications` | 到目前为止确认过的全部内容 |
| `host.command(id)` | 用户按下命令 |
| `host.stop()` | Desktop 停止面板 |

[author-support.test.ts](../testing/author-support.test.ts) 演示怎么把它接到 SDK。`window.extension` 只能像这个文件一样用在测试，插件代码必须使用 `ctx`。

模拟的 Desktop 不包含 Git 历史，调用一律得到 `denied`。它也不包含沙盒、大小和时间上限，以及布局。

## 取得 Desktop

目前没有公开下载。预览版只支持 Apple 芯片的 Mac，没有 Windows 版。编写、构建和测试插件则不限系统。

1. 开一个[预览申请](https://github.com/yuipan0611/pawprint-developers/issues/new?template=desktop-preview.md)。这个 issue 是公开的，请不要放个人信息、团队网址或真实白板内容。
2. 维护者会回复是否有可用的版本，需要时另外安排测试团队。不保证回复时间。
3. 在那之前，请交付 `.paw` 和测试结果，并把 Desktop 检查标成未做。

## 检查下载的文件

校验和能证明文件发布后没有改变。请在本仓库的根目录运行。

```sh
shasum -a 256 -c checksums.sha256
```

每一行结尾都应该是 `OK`。在 Windows 请用 PowerShell 运行 `Get-FileHash -Algorithm SHA256 <file>`，再和 [checksums.sha256](../checksums.sha256) 比对。起始项目 ZIP 有[自己的校验和](../starters/pawprint-team-starter-sdk-1.2.0.zip.sha256)。

## 交付插件

1. 增加 `manifest.json` 的 `version`。
2. 运行 `npm run build` 和 `npm test`。
3. 发送 `.paw` 文件、它的 SHA-256 校验和，以及一份简短的测试清单。没测的也要写明。
4. 如果连源代码一起给，请附上 `package-lock.json` 和 SDK 的 `.tgz` 文件。

目前没有插件商店，也不会自动更新。每个版本都由对方手动安装，并重新同意。

## 在 Desktop 检查

> 需要 Pawprint Desktop。已对照 Desktop 源代码，这一版文档没有在程序里实际操作。

请使用虚构数据。

| 操作 | 应该看到 |
|---|---|
| 安装 `.paw`，看同意界面 | ID、版本和权限正确 |
| 不勾可选权限就启用 | 面板能打开，并说明少了什么 |
| 按每一个命令 | 第一个面板有反应 |
| 禁用、重新启用、移除 | 没有旧数据，也没有错误 |
| 把窗口缩到最小 | 滚动后可以碰到所有内容 |
| Git 插件：选文件夹、切换分支、新增提交 | 清掉旧的行，加载新的 |

## 两个人一起检查

> 需要 Pawprint Desktop 和一个团队。已对照 Desktop 源代码，这一版文档没有在程序里实际操作。

A 使用 Desktop 和你的插件。B 在另一台设备用浏览器，不安装任何东西。两人都是同一个测试团队的成员。

| 操作 | 应该看到 |
|---|---|
| A 在两张便签中允许一张 | 面板只显示那一张 |
| A 提出草稿后取消 | B 看不到新卡片 |
| A 提出草稿，B 移动来源便签，A 再确认 | Desktop 拒绝，并请 A 重新读取 |
| A 提出并确认 | B 看到一张新卡片，文字完整 |
| B 移动卡片，再重新打开白板 | 位置保留，文字不变 |
| A 允许那张插件卡片，修改后确认 | B 在同一个位置看到同一张卡的新文字 |

## 检查本仓库

修改本仓库时，请在根目录运行。需要连到 npm。

```sh
npm run verify
```

它会比对校验和、重建两个模板和两个示例、创建两个新项目并运行测试。接着检查文档：链接、四种语言、API 参考、清单文件规则和代码示例。`npm run check:docs` 只运行不需要安装的文档检查。

## 已经测过什么

- 自动：`npm run verify` 涵盖的全部内容，加上在 Windows 测试起始项目。
- 手动，在一台 Apple 芯片的 Mac 上使用 Desktop 0.3.0：两个示例插件，以及两个虚构账号之间的分享。
- 还没有：两台真实设备、登录正式服务，以及在 Desktop 0.8.0-beta.2 运行这些插件包。
