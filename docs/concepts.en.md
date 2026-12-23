# Concepts

[繁體中文](concepts.md) · **English** · [简体中文](concepts.zh-CN.md) · [日本語](concepts.ja.md)

[Developer home](../README.en.md) · [Quickstart](quickstart.en.md) · [Guides](guides.en.md) · [API reference](api-reference.en.md)

Read this page before you design a plugin. It explains what runs where, who approves what, and how long data lives.

## The parts

```mermaid
flowchart LR
    P["Plugin panel<br/>your code"] <-->|"ctx"| D["Pawprint Desktop<br/>the host"]
    U(["User"]) -->|"approves"| D
    D -->|"reads commits"| G["Local Git folder"]
    D <-->|"one card at a time"| B["Team board<br/>in the web service"]
    W["Teammate's browser"] <--> B
```

| Part | What it is |
|---|---|
| Pawprint Desktop, also called the host | The Mac app that installs and runs plugins. It has access to the disk and the network. Your plugin does not. |
| Plugin | Your code, packed into one `.paw` file. |
| Panel | The page your plugin shows in the Desktop sidebar. |
| SDK | The npm package `@pawprint/plugin-sdk`. It gives you types, the `ctx` object, and the `pawplugin` build tool. |
| Host API | The versioned set of methods that Desktop offers to plugins. The SDK calls it for you. |
| Team board | A shared whiteboard in the Pawprint web service. Teammates open it in a browser. |

Plugins run in Desktop only. The web board never loads plugin code. It shows a shared card as plain text.

## Life of a panel

1. The user opens a panel or clicks a command. Desktop starts a new, empty page and loads your code.
2. `activate(ctx)` runs. It must finish within 5 seconds.
3. The panel stays active until something stops it. Returning to the plugin list hides the panel, but your code keeps running.
4. When the panel stops, `ctx` no longer works. `deactivate()` then has up to 300 ms to clean up. After a crash or an error, `deactivate()` is not called.

These actions stop a panel: closing it, opening another panel of the same plugin, disabling, updating or removing the plugin, switching workspace, and quitting Desktop. Changing or clearing the Git folder also stops and disables every plugin with the permission `git.history.read`.

One uncaught error or unhandled promise rejection also stops the panel. Desktop then shows `外掛已停止` (Plugin stopped) with a [stop code](errors-and-limits.en.md#panel-stop-codes). Put `try`/`catch` around every `await` in your event handlers.

A plugin has one active panel at a time. Commands always go to the first panel in the manifest.

## Permissions

A plugin starts with no access to user data. It lists what it wants in `manifest.json`, and the user decides.

- `permissions` are required. The user accepts all of them or does not enable the plugin.
- `optionalPermissions` are optional. One checkbox, off by default, grants all of them. Your plugin must also work without them.
- Check a grant with `ctx.has()`. A later call can still fail, because access can end at any time.

An approval covers one exact package in one workspace. The user must approve again after the package changes or the workspace changes. For a plugin that reads Git, the user must also approve again after choosing another folder or restarting Desktop.

See [Permissions and versions](permissions.en.md) for the full list.

## The sandbox

A sandbox is a closed environment that limits what code can do. Each panel runs in its own.

| Available | Not available |
|---|---|
| DOM, inline styles, SVG, canvas | Network of any kind: `fetch`, WebSocket, WebRTC, remote images. Font files do not load either, even as `data:` |
| Images as `data:` URLs | Camera, microphone, screen capture, location, notifications |
| JavaScript bundled into your package | Node.js, files, other programs, the Desktop page |
| Memory while the panel is active | Lasting storage. `localStorage` starts empty every time |
| | Frames, workers, new windows, page navigation, form submission, `alert`, `confirm`, `prompt`, downloads |
| | `eval`, WebAssembly, browser developer tools |

The panel is 360 CSS pixels wide. Its height follows the window. Make long content scroll.

## Sharing a card with the team
<a id="team-card-flow"></a>

A plugin can never write to the team board by itself. It hands Desktop a draft, and the user confirms it.

```mermaid
sequenceDiagram
    actor U as User
    participant D as Desktop
    participant P as Plugin panel
    participant B as Team board
    U->>D: Sign in, choose one card, allow it
    P->>D: ctx.selection.read()
    D-->>P: Card content and a ticket
    P->>D: ctx.card.propose(ticket, payload)
    D-->>P: status: pending
    D->>U: Show the full text of the draft
    alt User cancels
        U->>D: Cancel
        D->>D: Drop the draft
    else User confirms
        U->>D: Confirm
        D->>B: Write, if the source card has not changed
    end
```

- A **ticket** is a random value that stands for this one approval. It is not a card ID.
- `pending` means that the draft is waiting for the user. The plugin is never told what the user decided.
- Leaving the panel, even to return to the plugin list, disconnects the team board and drops the draft. Clicking a command does the same.

The exact rules are in the [card contract](card-contract.en.md).

## Trust

Packages are not signed. Desktop shows every plugin as unverified. The publisher part of an ID, such as `team` in `team.hello`, is only a claim. A checksum shows that a file has not changed. It does not show who made it. Install packages only from people you trust.
