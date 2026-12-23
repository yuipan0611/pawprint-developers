# 清单文件、插件包与命令行

[繁體中文](manifest.md) · [English](manifest.en.md) · **简体中文** · [日本語](manifest.ja.md)

[开发者首页](../README.zh-CN.md) · [API 参考](api-reference.zh-CN.md) · [权限与版本](permissions.zh-CN.md) · [错误与上限](errors-and-limits.zh-CN.md)

清单文件（manifest）是项目根目录的 `manifest.json`。它告诉 Desktop 插件叫什么、加了什么、想访问什么。这页的规则都有自动检查，会拿真正的 `pawplugin check` 逐条验证。

## 示例

```json
{
  "manifestVersion": 1,
  "id": "my.hello",
  "version": "0.1.0",
  "hostApi": "^1.2.0",
  "entry": "dist/main.js",
  "contributes": {
    "commands": [{ "id": "hello", "title": "Say hello" }],
    "panels": [
      { "id": "home", "title": "Hello", "location": "sidebar", "page": "dist/panel.html" }
    ]
  },
  "permissions": [],
  "optionalPermissions": ["workspace.active"]
}
```

## 字段

每一层都不接受不认识的字段。文件必须是 UTF-8，最大 32 KiB。

| 字段 | 类型 | 必填 | 规则 | 示例 |
|---|---|---|---|---|
| `manifestVersion` | 数字 | 是 | 固定是 1 | `1` |
| `id` | 字符串 | 是 | 用点连接两段以上。每段以小写字母开头，后面可接小写字母、数字或连字符。总长最多 80 个字符。 | `"my.hello"` |
| `version` | 字符串 | 是 | 三个数字。不能有前导零，不能有 `-beta` 这类后缀，每个最大 999999。 | `"0.1.0"` |
| `hostApi` | 字符串 | 是 | 精确版本，或 `^` 加版本。见[怎么选](permissions.zh-CN.md#选择-hostapi)。 | `"^1.2.0"` |
| `entry` | 字符串 | 是 | JavaScript 的输出位置。见[资源路径](#资源路径)。 | `"dist/main.js"` |
| `contributes` | 对象 | 是 | 只能有 `commands` 和 `panels` | 见上方 |
| `contributes.commands` | 数组 | 是 | 0 到 12 项。没有就写 `[]`。 | `[]` |
| `contributes.commands[].id` | 字符串 | 是 | 可用的字和 `id` 相同，但一段就够。命令和面板之间也不能重复。 | `"hello"` |
| `contributes.commands[].title` | 字符串 | 是 | 按钮文字。1 到 72 个字符，不能全是空白，不能有控制字符。 | `"Say hello"` |
| `contributes.panels` | 数组 | 是 | 1 到 12 项 | 见上方 |
| `contributes.panels[].id` | 字符串 | 是 | 规则同命令 ID | `"home"` |
| `contributes.panels[].title` | 字符串 | 是 | 规则同命令标题 | `"Hello"` |
| `contributes.panels[].location` | 字符串 | 是 | 固定是 `sidebar` | `"sidebar"` |
| `contributes.panels[].page` | 字符串 | 是 | HTML 的输出位置。见[资源路径](#资源路径)。 | `"dist/panel.html"` |
| `permissions` | 字符串数组 | 是 | 插件少了就不能运作的[权限](permissions.zh-CN.md#权限列表)，最多 24 项。没有就写 `[]`。 | `[]` |
| `optionalPermissions` | 字符串数组 | 否 | 少了也能运作的权限，最多 24 项。同一个权限在两份列表里合计只能出现一次。 | `["workspace.active"]` |

长度用 JavaScript 的 `length` 计算，一个表情符号算 2 或更多。

### 资源路径

`entry` 和 `page` 必须长得像 `dist/name.js` 和 `dist/name.html`。名称可用英文字母、数字、`_` 和 `-`，不能有子文件夹。整段路径要少于 120 个字符。

## 项目文件

| 文件 | 用途 |
|---|---|
| `manifest.json` | 清单文件 |
| `src/main.tsx` | 你的代码。构建一律从这里开始，把导入的东西全部打包进 `entry`。 |
| `src/panel.html` | 页面 `dist/panel.html` 的 HTML。规则是 `src/name.html` 会变成 `dist/name.html`。 |
| `dist/` | 构建结果，不要手动修改。 |

HTML 文件是片段，不是完整网页。Desktop 会补上文档类型、UTF-8 设置和脚本。请放一个让代码填内容的元素，例如 `<div id="root"></div>`。样式写在 `<style>` 里。不要加 `<script>` 或连到其他文件，沙盒会挡掉。

## 清单文件检查的错误消息

`pawplugin check`、`build`、`dev` 和 `pack` 遇到第一个问题就停止，并输出下列其中一条消息。

| 消息 | 原因 |
|---|---|
| `Invalid manifest fields` | 最外层有不认识的字段，或内容不是对象 |
| `Invalid manifestVersion` | 值不是 1 |
| `Invalid id` | ID 不合规则。常见原因是少了点，或有大写字母。 |
| `Invalid version` | 不是三个单纯的数字 |
| `Invalid hostApi` | 格式不对，或这版 SDK 没有提供那个版本 |
| `Invalid asset path .js` | `entry` 不合路径规则 |
| `Invalid asset path .html` | `page` 不合路径规则 |
| `Invalid contributes` | `contributes` 里有不认识的字段 |
| `Invalid commands` | 缺少列表、列表太长，或某一项有不认识的字段 |
| `Invalid commands.id` | 用了不允许的字，或 ID 重复 |
| `Invalid commands.title` | 空白、太长，或含有控制字符 |
| `Invalid panels` | 缺少列表、列表为空或太长，或某一项有不认识的字段 |
| `Invalid panels.id` | 用了不允许的字，或 ID 重复，包括和命令重复 |
| `Invalid panels.title` | 空白、太长，或含有控制字符 |
| `Invalid location` | 值不是 `sidebar` |
| `Invalid permissions` | 列表不是数组或太长，也可能是少了 `permissions`。 |
| `Invalid permission id` | 用了不允许的字，或同一个权限列了两次 |

## 命令行

SDK 内含 `pawplugin` 命令。在项目文件夹用 `npx --no-install pawplugin <command>` 运行。创建工具做出的项目已把它包成 npm 命令。

| 命令 | 做什么 |
|---|---|
| `pawplugin init <id> [dom\|react]` | 在目前文件夹创建 `manifest.json` 和 `src`。默认是 `dom`。 |
| `pawplugin build` | 把代码打包到 `dist` |
| `pawplugin dev` | 同 `build`，之后源文件一变动就重建，直到你停止它。 |
| `pawplugin pack` | 同 `build`，再写出 `<id>.paw` |
| `pawplugin check` | 检查目前文件夹的清单文件和构建结果 |
| `pawplugin check <file>` | 检查一个 `.paw` 文件 |

成功时，`check` 会输出插件 ID 和摘要。失败时，命令会输出原因，退出码是 1。

`pawplugin` **不会**检查 TypeScript 类型，也不检查权限名称。在创建工具做出的项目里，`npm run build` 会在打包前先做这两项。

| npm 命令 | 运行什么 |
|---|---|
| `npm run check` | `tsc --noEmit` 和 [check-author.ts](../tools/check-author.ts)，后者检查权限的名称、版本和依赖关系 |
| `npm run build` | `npm run check`，再运行 `pawplugin pack` 和 `pawplugin check` |
| `npm run dev` | `pawplugin dev` |
| `npm test` | `testing` 里所有文件名以 `.test.ts` 结尾的测试 |

## `.paw` 文件

`.paw` 是一个 UTF-8 的 JSON 对象，最大 4 MiB，没有压缩也没有签名。

| 字段 | 内容 |
|---|---|
| `manifest` | 清单文件 |
| `files` | 路径对应到文件文本的对象。刚好包含 `entry` 文件和所有 `page` 文件，每个文件都不能是空白。 |
| `digest` | `JSON.stringify({ manifest, files })` 的 SHA-256，以十六进制表示 |

一律用 `pawplugin pack` 生成。手动改过的文件会检查失败，显示 `Invalid digest`。摘要能证明内容没变，不能证明是谁做的。

拿到文件的人都能读到插件包里的所有内容。绝对不要放密钥或密码。
