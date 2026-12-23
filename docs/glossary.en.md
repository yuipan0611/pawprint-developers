# Glossary

[繁體中文](glossary.md) · **English** · [简体中文](glossary.zh-CN.md) · [日本語](glossary.ja.md)

[Developer home](../README.en.md) · [Concepts](concepts.en.md)

## Terms

| Term | Meaning |
|---|---|
| Bridge | The connection between a panel and Desktop. You use it through `ctx`. |
| Capability | Another word for permission. It appears in some messages and type names. |
| Card | An item on a board. This documentation deals with sticky notes and plugin cards. |
| Checksum | A short value computed from a file, here SHA-256. If the file changes, the value changes. |
| Command | A button in the plugin list that calls your code |
| Context, `ctx` | The object that `activate` receives. It contains every method a plugin can call. |
| Cursor | An opaque value for loading the next page of a long list |
| Desktop | Pawprint Desktop, the Mac app that runs plugins |
| Digest | The checksum stored inside a `.paw` file |
| Draft | Card text that a plugin proposed and the user has not confirmed yet |
| Host | The app that runs a plugin. Here, always Desktop. |
| Host API | The versioned set of methods that Desktop offers to plugins |
| Kit | This repository: documentation, SDK archive, templates, examples and tools |
| Manifest | `manifest.json`, which describes a plugin to Desktop |
| Panel | The page a plugin shows in the Desktop sidebar |
| `.paw` | A plugin packed into one file |
| Payload | The content of a plugin card: a title and lines of text |
| Plugin card | A card created by a plugin. The web board shows it as static text. |
| Private workspace | A workspace stored on one Mac. Plugins cannot read its board. |
| Publisher | The first part of a plugin ID. Nobody verifies it. |
| Sandbox | The closed environment a panel runs in |
| SDK | The npm package `@pawprint/plugin-sdk` |
| Selection | The one card that the user has allowed a plugin to read |
| Simulated Desktop | The stand-in for Desktop that the automatic tests use, also called mock host |
| Source card | The card a draft was made from |
| Starter | The ready-made project in the ZIP file |
| Team board | A shared board in the Pawprint web service |
| Ticket | A random value that stands for one approval to read a card |
| Workspace | A project that the user opens in Desktop. Permissions are granted per workspace. |

## Buttons and labels in Desktop

The Desktop interface is in Traditional Chinese. This documentation uses the exact labels.

| Label | Meaning and effect |
|---|---|
| `外掛` | Plugins. Opens or closes the plugin list on the right. It is open by default. |
| `安裝套件` | Install package. Choose a `.paw` file. |
| `開發者模式` | Developer mode. Choose a project folder. |
| `確認並啟用` | Confirm and enable. Accepts the required permissions. |
| `一併授予可用的選用權限` | Also grant the available optional permissions |
| `取消` | Cancel. Nothing is installed or enabled. |
| `停用` | Disable. Stops the plugin and withdraws its permissions. |
| `重新啟用` | Enable again, after another check of the permissions |
| `移除` | Remove the installed plugin |
| `重新載入` | Reload. Switches to the rebuilt version. |
| `外掛清單` | Plugin list. Shown only as the icon ‹. Hides the panel and returns to the list. |
| `關閉面板` | Close panel. Shown only as the icon ×. Stops the panel. |
| `最近請求` | Last request. Shows the last call and its result. |
| `外掛已停止` | Plugin stopped, because of a problem |
| `選取 Git 資料夾` | Select Git folder, the repository that plugins may read |
| `白板` | Board. Shows the board and the plugins. |
| `私人筆記` | Private notes. Shows the notes and hides the plugins. |
| `開啟團隊白板` | Open team board. Opens the sign-in window. |
| `讀取團隊卡片` | Read team cards. Lists the cards that can be read. |
| `允許讀取這張卡` | Allow reading this card, and no other |
| `清除選取` | Clear selection. Withdraws this approval. |
| `確認分享` | Confirm sharing. Writes the draft to the team board. |
| `取消分享` | Cancel sharing. Drops the draft. |
| `重試同一筆` | Retry the same one, when the result is unknown |
| `停止重試` | Stop retrying |
| `中斷連線` | Disconnect from the team board |
| `撤回外掛卡片` | Withdraw plugin card, on the web board |
