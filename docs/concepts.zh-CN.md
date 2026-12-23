# 概念说明

[繁體中文](concepts.md) · [English](concepts.en.md) · **简体中文** · [日本語](concepts.ja.md)

[开发者首页](../README.zh-CN.md) · [快速开始](quickstart.zh-CN.md) · [操作指南](guides.zh-CN.md) · [API 参考](api-reference.zh-CN.md)

设计插件之前请先读这页。它说明哪些东西在哪里运行、谁同意什么、数据能留多久。

## 有哪些部分

```mermaid
flowchart LR
    P["插件面板<br/>你的代码"] <-->|"ctx"| D["Pawprint Desktop<br/>宿主"]
    U(["用户"]) -->|"同意"| D
    D -->|"读取提交记录"| G["本地 Git 文件夹"]
    D <-->|"一次一张卡"| B["团队白板<br/>在网页服务上"]
    W["队友的浏览器"] <--> B
```

| 部分 | 是什么 |
|---|---|
| Pawprint Desktop，也叫宿主 | 安装并运行插件的 Mac 程序。它能访问硬盘和网络，你的插件不能。 |
| 插件 | 你写的代码，打包成一个 `.paw` 文件。 |
| 面板 | 插件显示在 Desktop 侧边栏的页面。 |
| SDK | npm 包 `@pawprint/plugin-sdk`，提供类型、`ctx` 对象和 `pawplugin` 构建工具。 |
| Host API | Desktop 提供给插件的一组方法，有自己的版本号。SDK 会替你调用。 |
| 团队白板 | Pawprint 网页服务上的共用白板，队友用浏览器打开。 |

插件只在 Desktop 运行。网页白板不会加载插件代码，只会把分享出来的卡片显示成纯文字。

## 面板的一生

1. 用户打开面板或按下命令。Desktop 开一个全新的空白页，加载你的代码。
2. 运行 `activate(ctx)`，必须在 5 秒内完成。
3. 面板会一直运行，直到被停止。回到插件列表只是把面板藏起来，你的代码还在跑。
4. 面板停止时，`ctx` 立刻失效，接着 `deactivate()` 最多有 300 ms 可以清理。如果是崩溃或出错，不会调用 `deactivate()`。

这些动作会停止面板：关闭面板、打开同一插件的另一个面板、禁用、更新或移除插件、切换工作区、结束 Desktop。更换或解除 Git 文件夹，也会停止并禁用有 `git.history.read` 权限的插件。

只要有一个没接住的错误，或没处理的 Promise 拒绝，面板也会停止。Desktop 会显示 `外掛已停止` 和[停止代码](errors-and-limits.zh-CN.md#面板停止代码)。事件处理函数里的每个 `await` 都要用 `try`/`catch` 包起来。

一个插件同时只有一个运行中的面板。命令一律送到 manifest 里的第一个面板。

## 权限

插件一开始拿不到任何用户数据。它在 `manifest.json` 列出想要的权限，由用户决定。

- `permissions` 是必要权限。用户全部接受，或是不启用。
- `optionalPermissions` 是可选权限。只有一个默认不勾的复选框，勾了就全部给。没拿到时插件也要能用。
- 用 `ctx.has()` 检查有没有拿到。之后的调用仍可能失败，因为授权随时可能结束。

一次同意只对一个工作区里的同一份插件包有效。插件包内容变了、工作区换了，用户都要重新同意。会读 Git 的插件，在换文件夹或重启 Desktop 后也要重新同意。

完整列表见[权限与版本](permissions.zh-CN.md)。

## 沙盒

沙盒是限制程序能做什么的封闭环境。每个面板都在自己的沙盒里运行。

| 可以用 | 不能用 |
|---|---|
| DOM、内联样式、SVG、canvas | 任何网络：`fetch`、WebSocket、WebRTC、远程图片。字体文件也不行，包括 `data:` 字体 |
| `data:` 网址的图片 | 摄像头、麦克风、屏幕录制、定位、通知 |
| 打包在插件包里的 JavaScript | Node.js、文件、其他程序、Desktop 的页面 |
| 面板运行期间的内存 | 持久保存。`localStorage` 每次都从空的开始 |
| | 内嵌框架、worker、开新窗口、换页、提交表单、`alert`、`confirm`、`prompt`、下载 |
| | `eval`、WebAssembly、浏览器开发者工具 |

面板宽 360 CSS 像素，高度跟着窗口走。内容较长时请让它可以滚动。

## 把卡片分享给团队
<a id="team-card-flow"></a>

插件永远不能自己写入团队白板。它把草稿交给 Desktop，由用户确认。

```mermaid
sequenceDiagram
    actor U as 用户
    participant D as Desktop
    participant P as 插件面板
    participant B as 团队白板
    U->>D: 登录，选一张卡并允许读取
    P->>D: ctx.selection.read()
    D-->>P: 卡片内容和票据
    P->>D: ctx.card.propose(ticket, payload)
    D-->>P: status: pending
    D->>U: 显示草稿的全部文字
    alt 用户取消
        U->>D: 取消
        D->>D: 丢弃草稿
    else 用户确认
        U->>D: 确认
        D->>B: 来源卡片没变才写入
    end
```

- **票据**（ticket）是代表这一次同意的随机值，不是卡片 ID。
- `pending` 表示草稿正在等用户。用户最后怎么决定，插件不会收到通知。
- 只要离开面板，就算只是回到插件列表，团队白板也会断线，草稿会被丢掉。按下命令也一样。

详细规则见[卡片契约](card-contract.zh-CN.md)。

## 信任

插件包没有签名，Desktop 会把每个插件都标成来源未验证。ID 里的发布者名称，例如 `team.hello` 的 `team`，只是自称。校验和能证明文件没被改过，不能证明是谁做的。只安装你信任的人给的插件包。
