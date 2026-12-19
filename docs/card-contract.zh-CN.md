# 团队文本卡片契约 · Host API 1.2.0

[繁體中文](card-contract.md) · [English](card-contract.en.md) · **简体中文** · [日本語](card-contract.ja.md)

[开发者首页](../README.zh-CN.md) · [SDK 指南](sdk-guide.zh-CN.md) · [测试工具](author-tooling.zh-CN.md)

本页描述 SDK 1.2.0 与支持 `cardApi: 1` 的团队主白板。第三方可以使用公开类型和下列行为设计插件。所有分享操作由用户在 Desktop 主界面确认。

## 授权与来源

声明 `hostApi: "^1.2.0"`、必要权限 `selection.read`、`card.propose`。`ctx.has()` 用于判断启用时授予的能力；每次请求仍可能因宿主撤权、切区或服务状态失败。用户先在独立团队窗口登录，在主界面按「讀取團隊卡片」，选一张卡并按「允許讀取這張卡」。

```ts
type Selection = { ticket: string; version: number } & (
  | { kind: 'note'; text: string }
  | { kind: 'plugin-card'; schemaVersion: 1; payload: CardPayload }
);
type CardPayload = { title: string; lines: string[] };
```

- `ctx.selection.read()` 只返回已授权的一张卡。便签可包含换行，须非空白且 `JSON.stringify(text)` 的 UTF-8 长度最多 8,000 字节。长度符合不保证整段可直接成为 `CardPayload` 一行。
- `plugin-card` 仅限相同插件 ID、`schemaVersion: 1`、有效文字 payload，以及预览不存在或与 payload 衍生的文字一致。其他插件、未知版本及不兼容卡片不会出现在可选清单。
- `version` 是来源卡片版本，移动也可能变更版本。`ticket` 是此次单卡授权的不透明代号。SDK 不提供卡片 ID；不同授权的 ticket 或相同文字／版本不足以证明同一卡。相同有效授权下重新读取回同一 ticket。不要保存 ticket、猜测卡片身份或跨面板使用。
- `schemaVersion: 1` 是宿主文本卡片数据格式的版本，与插件 manifest 的 `version` 分开。插件不能指定新的 schemaVersion，也无法附自己的隐藏字段。旧客户端可能只显示未知版本的静态预览。

## 提案与票据生命周期

`ctx.card.propose(ticket, payload)` 返回 `Promise<{status: 'pending'}>`。成功代表主界面已创建待确认草稿。SDK 1.2 没有分享结果事件、等待结果的 promise、草稿查询或由程序取消／确认草稿的 API。

| 场景 | 1.2.0 的行为与作者处理 |
|---|---|
| 刚允许一张卡 | 取得新的 ticket。有效期间可多次 read；每次 read 会重新核对来源版本与账号。 |
| 一份草稿 pending | 同一面板只能保留一份草稿，再次 propose 失败，不能替换草稿。请保留编辑内容，引导用户回主界面确认或取消。 |
| 取消或成功确认 | 宿主清除选择、草稿与 ticket。重试须回主界面重新读取、选择并允许。插件收不到确认或取消结果。 |
| 确认时来源、账号或权限变更 | 宿主拒绝写入并清除选择。主界面显示需重新读取与预览；插件收不到专属冲突码。 |
| 确认时结果未知 | 宿主保留已审阅的同一操作以便主界面重试。请用户查白板或由主界面重试原操作，避免插件另发一笔提案。若取消未知结果，仍可能已分享。 |
| reset、重新读取／选择、退出登录／换账号、断开团队、关闭面板、停用、换工作区 | 选择失效或现有授权无法再通过检查。需重新授权；不能跨工作区或启用使用票据。 |
| 请求被拒绝或超时 | 失败本身不保证票据消耗或草稿不存在。没有公开的固定票据秒数；以主界面状态为准。先保留草稿、核对主界面是否已有提案，再重新选择。 |

从便签提案会保留便签并**新增一张**插件卡；从同一插件的兼容卡提案会更新原卡并保留位置。若从同一便签确认两次新提案，就可能创建两张卡。

送出前重新读取并比对同一 ticket、version 及内容。不同时停止，让人重新选择及核对草稿，不能只靠内容相等推定来源。`propose()` 准备草稿时可能尚未发现来源变更版本，服务器在用户确认的写入事务内重新检查版本。因此 `pending` 不能证明分享成功或数据仍是最新版。UI 可显示「已提交至主界面预览，请确认分享」，直到用户自己核对结果。

## Promise 错误

SDK 以 rejected Promise 传递 `Error.message`；处理未知消息和非 Error 的例外。以下为 Host API 1.2 的通用代码，并无团队卡片专属错误 enum。

| 代码 | 时机 |
|---|---|
| `denied` | 未取得需要的能力或通道已不允许该请求。 |
| `invalid` | 参数形状／payload 无效、超过消息限制，或回复未通过格式验证。 |
| `failed` | 宿主操作失败，例如没有有效选择、来源已变更版本、错误 ticket、已有 pending 草稿、团队读取失败。无法由此代码确定是哪一种。 |
| `timeout` | 宿主操作超时，预览版单次桥接约 2.5 秒。结果可能不明。 |
| `cancelled` | 启用通道已失效、撤销、中止或 SDK 未得到有效回复。主界面取消分享并不会向插件送出此代码。 |
| `busy` | 同时请求超过 8 笔或请求重复。等待目前操作，不盲目重复提交。 |
| `version` | 协议版本不匹配，确认 Desktop 与 SDK 兼容。 |

一般请求与卡片回复上限各 16 KiB（JSON UTF-8）。处理错误时保留用户编辑，在面板显示中性提示，请人核对主界面后重试。Git 专用错误见 SDK 的 `GitError`；团队卡片的 `failed` 不等于 Git 的 `history_changed`。

## 文本格式与实现检查

`CardPayload` 必须为只含 `title`、`lines` 的 JSON 对象。标题 1–80 UTF-16 单位；1–12 行，每行 1–160 UTF-16 单位。字符串须非空、Unicode 完整、已去除头尾空白；宿主会拒绝不合规内容。Emoji 可占两个或更多单位，JavaScript `length` 为判定依据。宿主以 `[title, ...lines].join('\n')` 产生可见预览。

每个字段拒绝 Unicode 控制字符 `Cc`、行／段落分隔 `Zl`/`Zp`、格式控制 `Cf`（U+200D 零宽连接符除外）、`<`、`>`、不分大小写的 `\b(?:https?|data|javascript|file):` 及任何 `//`。例如 `https:example`、`file:`、`//`、换行、Tab 都会拒绝；单独 `example.com` 可通过此规则。这不是网址识别服务。不要把任何私人 URL 放入分享文字。

[公开检查函数](../testing/card-payload.ts) 的 `isCardPayload()` 可在送出前检查同一格式；`noteLines(text)` 示范如何分割 CRLF、LF、CR、Unicode 行／段落分隔并去除空行及头尾空白。保留原文与草稿，若分割后不符格式，让用户修改，不要截断长行或偷偷丢掉超出的行。使用 `textContent` 或 React 文字节点呈现。

## 外部作者验收

依[测试工具及验收流程](author-tooling.zh-CN.md)实现以下场景：无授权、跨卡授权、空／超长／多行、取消后重授权、旧版本冲突、超时与结果未知、同一便签重复提案、读取兼容原卡更新及未安装端移动后重开。模拟宿主可验证 SDK 返回及插件端的处理；真实分享、权限 UI 与协作需用兼容 Desktop、团队服务和两名测试成员验收。
