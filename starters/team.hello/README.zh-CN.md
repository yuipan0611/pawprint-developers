# Pawprint 插件起始项目

[繁體中文](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md)

起始包版本：**1.2.2**，内含 SDK 1.2.0，需要 Host API 1.2.0。

这个文件夹是完整的 TypeScript 插件项目。没有 Pawprint Desktop 或团队账号也能开始。第一次安装需要连到 npm。

## 第一次使用

1. 安装 [Node.js](https://nodejs.org/en/download) 22.18 或更新版本，建议用 24。
2. 解压 ZIP，在 `team.hello` 文件夹打开终端。这个文件夹里要看得到 `package.json`。
3. 每次运行一行。有任何一行报错，就先停下来处理。

Windows：

```bat
npm.cmd ci --ignore-scripts
npm.cmd run build
npm.cmd test
```

macOS 或 Linux：

```sh
npm ci --ignore-scripts
npm run build
npm test
```

完成后会多一个 `team.hello.paw`，5 项测试全部通过。换电脑时请保留 `.tgz` 和 `package-lock.json`，再安装一次，不要复制 `node_modules`。

## 改成自己的插件

| 文件 | 用途 |
|---|---|
| `src/main.tsx` | 代码 |
| `src/panel.html` | 面板的 HTML 和样式 |
| `manifest.json` | ID、版本、命令、面板和权限 |
| `testing/starter-panel.test.ts` | 检查构建后的面板，包括读取超时。改了面板的行为，这里也要一起改。 |
| `testing/author-support.test.ts` | 检查权限名称、卡片文字规则和分享流程。它不会测你写的功能。 |
| `testing/team-card-panel.tsx` | 分享卡片的示例，默认没有用到 |

- 新增测试时，在 `testing` 放一个文件名以 `.test.ts` 结尾的文件。`npm test` 会自动运行它。
- 每次都要先构建再测试，因为面板的测试读的是构建后的文件。
- 要换 ID，请改 `manifest.json` 的 `id`，以及 `package.json` 里 `build` 命令的 `.paw` 文件名。每个插件都要有不同的 ID。

## 这些测试没有包含的

测试用的是模拟的 Desktop，不包含沙盒、布局、Git 历史和真正的分享。这些要在 Pawprint Desktop 里检查，做法见[测试与交付](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/testing.zh-CN.md)。交付时请写明哪些没有测。

不要把密码、密钥、个人信息或真实白板的内容放进项目或 `.paw`。

更多说明：[快速开始](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/quickstart.zh-CN.md) · [操作指南](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/guides.zh-CN.md) · [排查问题](https://github.com/yuipan0611/pawprint-developers/blob/main/docs/troubleshooting.zh-CN.md)
