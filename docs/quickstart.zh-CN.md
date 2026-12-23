# 快速开始

[繁體中文](quickstart.md) · [English](quickstart.en.md) · **简体中文** · [日本語](quickstart.ja.md)

[开发者首页](../README.zh-CN.md) · 下一篇：[概念说明](concepts.zh-CN.md)

在自己的电脑上做出一个能用的插件、跑完测试，再改一次内容。步骤 1 到 5 不需要 Pawprint Desktop。看不懂的词请查[术语表](glossary.zh-CN.md)。

## 开始之前

- 安装 [Node.js](https://nodejs.org/en/download) 22.18 或更新版本，建议用 24。npm 会一起装好。
- 第一次安装需要网络，依赖包来自公开的 npm。
- 在 Windows 上，本页的 `npm` 都改打 `npm.cmd`，可避开 PowerShell 挡下脚本文件的规则。

## 1. 取得起始项目

```sh
curl -LO https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip
unzip pawprint-team-starter-sdk-1.2.0.zip
cd team.hello
```

也可以用浏览器[下载 ZIP](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip)，解压后在 `team.hello` 文件夹打开终端。

## 2. 构建并测试

```sh
npm ci --ignore-scripts
npm run build
npm test
```

完成后会多一个 `team.hello.paw`，测试摘要应显示 `pass 4` 和 `fail 0`。`.paw` 就是打包成单一文件的插件。

## 3. 看懂代码

打开 `src/main.tsx`。下面是它的精简版。

```ts
import { definePlugin } from '@pawprint/plugin-sdk';

const root = document.getElementById('root')!;

definePlugin({
  activate(ctx) {
    const status = document.createElement('p');
    status.textContent = 'Panel ready';
    root.append(status);
    ctx.onCommand('hello', () => {
      status.textContent = 'Hello from a command';
    });
  },
  deactivate() {
    root.replaceChildren();
  },
});
```

- `definePlugin` 注册插件，只调用一次。
- `activate` 在用户打开面板时运行，负责画出界面。
- `ctx` 是插件和 Desktop 沟通的管道。这里用它接收 `hello` 命令，这个命令声明在 `manifest.json`。
- `deactivate` 在面板关闭时运行，负责清理。

## 4. 改一个地方

> 起始项目的 ZIP 较旧：你新增的测试不会运行，而且一次读取超时就可能停止面板。开始修改前，请先改[这几处](testing.zh-CN.md#起始项目和旧项目的差异)。

1. 在 `src/main.tsx` 把 `Hello from a command` 改成 `Hello, team`。
2. 重新构建并测试。

   ```sh
   npm run build
   npm test
   ```

3. 会有一项测试失败，因为 `testing/starter-panel.test.ts` 还在等旧文字。把那里也改掉，再跑一次 `npm test`，就会全部通过。

每次都要先构建再测试。那项测试读的是构建后的插件包，不是你的源代码。

## 5. 用自己的 ID 创建插件

起始项目的 ID 固定是 `team.hello`。要做自己的插件，请用开发包里的创建工具。把 `my.hello` 换成自己的 `publisher.name`。要用 React 就把 `dom` 换成 `react`。

```sh
git clone https://github.com/yuipan0611/pawprint-developers.git
cd pawprint-developers
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

会生成 `my.hello.paw`，摘要显示 `pass 3`。新文件夹已包含所需的全部文件，可以搬到任何位置。

## 6. 在 Desktop 打开

> 需要 Pawprint Desktop。以下步骤已对照 Desktop 源代码，这一版文档没有在程序里实际操作。

目前没有公开的 Desktop 安装包，请看[如何取得](testing.zh-CN.md#取得-desktop)。Desktop 界面是繁体中文，下面的按钮名称与界面相同。

1. 在右侧的插件列表按 `安裝套件`，选择你的 `.paw` 文件。列表默认是打开的，看不到时才按 `外掛`。
2. 核对 ID、版本和权限，按 `確認並啟用`。
3. 按 `Hello 面板` 打开面板，界面显示 `Panel ready`。
4. 回到插件列表按 `打聲招呼`，面板会显示命令的文字。

## 接下来

- [概念说明](concepts.zh-CN.md)：哪些东西在哪里运行、用户要同意什么。
- [操作指南](guides.zh-CN.md)：读 Git 历史、分享卡片、使用 React。
- [排查问题](troubleshooting.zh-CN.md)：上面有步骤失败时看这里。
