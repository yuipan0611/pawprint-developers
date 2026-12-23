# Errors and limits

[繁體中文](errors-and-limits.md) · **English** · [简体中文](errors-and-limits.zh-CN.md) · [日本語](errors-and-limits.ja.md)

[Developer home](../README.en.md) · [API reference](api-reference.en.md) · [Troubleshooting](troubleshooting.en.md)

All error codes and all numeric limits are on this page.

## Error codes

A failed `ctx` call rejects with an `Error`, and its `message` is one of these codes. Later versions may add codes, so always handle unknown ones.

```ts
try {
  await ctx.workspace();
} catch (error) {
  const code = error instanceof Error ? error.message : 'failed';
  status.textContent = code === 'denied' ? 'Permission missing' : 'Try again (' + code + ')';
}
```

### General codes

| Code | Cause | What to do |
|---|---|---|
| `denied` | The permission was not granted, or the panel has been stopped | Turn off the feature. Check `ctx.has()` before you call. |
| `invalid` | A parameter has the wrong form, the message is too large, or the card text breaks a rule | Fix the input. The same call will fail again. |
| `failed` | Desktop could not do it. For cards: no card is allowed, the card has changed, the ticket is wrong, a draft is already waiting, or the team service refused. | Keep the user's text. Ask them to look at the main window and allow the card again. |
| `timeout` | No answer within 2.5 seconds. The result is unknown. | For reads, offer a retry. For `propose`, ask the user to look at the main window first. |
| `cancelled` | Access ended while the call was running | Clear old data. The panel is about to stop. |
| `busy` | More than 8 calls at the same time | Wait for earlier calls. Do not start one call per row. |
| `version` | The SDK and Desktop speak different versions | Use a Desktop version from the [compatibility table](permissions.en.md#compatibility). |

### Git codes

Only `ctx.git` methods use these, in addition to the general codes.

| Code | Cause | What to do |
|---|---|---|
| `no_workspace` | No Git folder is chosen | Ask the user to click `選取 Git 資料夾`. |
| `not_git` | The folder is not a [supported repository](api-reference.en.md#supported-repositories) | Ask for the root folder of an ordinary, complete clone. |
| `empty` | The repository has no commits | Show an empty state. |
| `workspace_changed` | The folder was replaced, or the value of `git.workspace` is old | Clear old data. Call `ctx.workspace()` again. |
| `history_changed` | A branch, a tag or `HEAD` moved since the first page | Clear old rows. Start from the first page. |
| `invalid_cursor` | The cursor is unknown, too old, or was used with a different `ref` or `limit` | Start from the first page. |
| `unknown_ref` | That branch or tag does not exist | Choose a name from `HistoryPage.refs`. |
| `unknown_commit` | This panel has not loaded that commit | Load the history page that contains it first. |
| `too_large` | Usually the repository has too many local branches, remote-tracking branches and tags. Every read lists all of them first, so another `ref` or `limit` does not help. In rare cases, the message or file list of one commit is too large. | The plugin cannot work around it. Ask the user to remove branches and tags from the local repository, or to choose another repository. If only `ctx.git.commit` fails, skip the details of that commit. |
| `unavailable` | Git is missing, took more than 2.2 seconds, or returned something unexpected | Offer a retry. |

### Errors thrown at once

| Message | Cause | What to do |
|---|---|---|
| `Duplicate command handler` | `ctx.onCommand` was called twice with the same ID | Register once, or call `dispose()` first. |

## Panel stop codes

If a panel stops because of a problem, the plugin list shows `外掛已停止` (Plugin stopped) and one of these codes. The user can open the panel again.

| Stop code | Cause |
|---|---|
| `activation_failed` | `activate` failed, or there was an uncaught error or unhandled rejection at any time after the call to `definePlugin` |
| `startup_timeout` | `activate` did not finish within 5 seconds, or the code failed before it called `definePlugin` |
| `unresponsive` | The code blocked the page for about 4 seconds, for example with a long loop |
| `crashed` | The page process ended, for example because it ran out of memory |
| `load_failed` | The page could not be loaded |
| `isolation_lost` | The sandbox could not be kept in place |
| `closed` | The page was destroyed unexpectedly |

## Limits

These numbers belong to SDK 1.2.0 and Host API 1.2.0. "Characters" means JavaScript `length`.

### Package and manifest

| Item | Limit |
|---|---|
| `.paw` file | 4 MiB |
| `manifest.json` | 32 KiB |
| Panels | 1 to 12 |
| Commands | 0 to 12 |
| Title of a command or panel | 72 characters |
| Any ID or permission name | 80 characters |
| Permissions in one list | 24 |
| Asset path | 119 characters |
| Each number in `version` | 999999 |
| Plugins installed in one Desktop | 12 |

### Panel and calls

| Item | Limit |
|---|---|
| Time for `activate` | 5 seconds |
| Time for `deactivate` | 300 ms |
| Time for one call | 2.5 seconds |
| Calls at the same time | 8 per panel |
| Size of a request | 16 KiB as JSON |
| Size of a reply | 16 KiB as JSON, or 256 KiB for `ctx.git` |
| Commands waiting for `activate` | 16. Later ones are dropped. |
| Panel width | 360 CSS pixels |

### Git

| Item | Limit |
|---|---|
| Commits per page | 1 to 50 |
| Branches and tags | 1,024, and 128 KiB as JSON |
| Cursors that stay valid | The latest 256 per panel |
| Message text per commit page | 8,192 characters |
| Files per commit page | 100, and 96,000 bytes as JSON |
| Author name | Cut at 120 characters |
| Subject | Cut at 260 characters |
| Output of one Git command | 4 MiB |
| Time for one Git command | 2.2 seconds |
| Entries inside `.git` | 250,000 |
| Git config file | 1 MiB |

### Team cards

| Item | Limit |
|---|---|
| Drafts waiting | 1 |
| Title | 1 to 80 characters |
| Lines | 1 to 12 |
| One line | 1 to 160 characters |
| Source note | 8,000 bytes as a JSON string |
