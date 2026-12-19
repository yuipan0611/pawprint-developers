# Versions and Permissions

[繁體中文](permissions.md) · **English** · [简体中文](permissions.zh-CN.md) · [日本語](permissions.ja.md)

[Developer home](../README.en.md) · [SDK guide](sdk-guide.en.md) · [Testing](testing.en.md)

## Choose the right versions

The SDK supplies development tools. Pawprint Desktop runs the plugin. The `hostApi` field in `manifest.json` declares the required host interface. This kit includes SDK 1.2.0 and was tested with Desktop 0.3.0 and Host API 1.2.0.

| Project | Declared Host API | Required permissions | What the user does |
|---|---|---|---|
| [Plain DOM](../templates/dom/manifest.json) | `^1.2.0` | None | Optionally shares the workspace name |
| [React](../templates/react/manifest.json) | `^1.2.0` | None | Opens the panel or runs the command |
| [GitGraph](../examples/gitgraph/manifest.json) | `^1.1.0` | `workspace.active`, `git.history.read` | Selects a local Git root in Desktop |
| [Task List](../examples/field-tasks/manifest.json) | `^1.2.0` | `selection.read`, `card.propose` | Signs in through a separate window, authorizes one card, and confirms a draft |

`^1.2.0` accepts stable interfaces in the same major version from 1.2.0 onward. GitGraph builds with SDK 1.2.0 and uses the Host API 1.1.0 interface. Manage the plugin's own `version` and the card's `schemaVersion` independently.

## Request only the permissions you need

Declare essential capabilities in `permissions`. Use `optionalPermissions` for capabilities the rest of the plugin can work without. For example, show a workspace name only when the user has granted access.

```ts
if (ctx.has('workspace.active')) {
  const workspace = await ctx.workspace();
  label.textContent = workspace.name;
} else {
  label.textContent = 'Workspace name not shared';
}
```

Handle rejected requests. Access can be revoked while a response is pending. After a panel closes or the workspace, Git folder, or account changes, clear old data and tokens and ask the user to reselect as needed.

| Capability | Data or method it enables | Scope |
|---|---|---|
| `workspace.active` | `ctx.workspace()` returns the current workspace name | A short-lived token and label are included only with a Git grant |
| `git.history.read` | `ctx.git.history()` and `ctx.git.commit()` | Requires workspace access. Reads commit information and file names only |
| `selection.read` | `ctx.selection.read()` returns one authorized card, its source version, and a `ticket` | Sticky notes provide text. Plugin cards must belong to the same plugin and have a compatible data version |
| `card.propose` | `ctx.card.propose(ticket, payload)` | Requires a valid selection. A `pending` result means the main window is awaiting user confirmation |

## Share a team text card

Sharing works on the main board of the connected team. A draft based on a sticky note creates a new card and preserves the source note. Selecting the plugin's own compatible card updates it. Drafts contain a title and 1–12 lines of text. See the [format and length limits](sdk-guide.en.md#team-text-cards).

- State what will be shared. Let the user review all the text. Keep unselected content, credentials, and local paths out of drafts.
- On a version conflict, read the card again and show a new preview. If the result is unknown after submission, inspect the board first or use Desktop to retry the original operation.
- Other members can view the web preview, move the card, and reopen the board. Editing task content requires a compatible plugin. If a preview is unavailable, the web board shows the plugin ID and a message.
- Arbitrary files, terminals, and external network requests are outside the plugin's capabilities. Render user input with `textContent` or regular React text nodes.

Read the [complete card contract](card-contract.en.md) for tickets, text rules, errors and retry handling. `pending` does not expose the final outcome. Use the [additional author checker](author-tooling.en.md) for known permissions, minimum Host API and capability dependencies. `ctx.has()` reflects capabilities granted at activation; later requests may still be revoked.
