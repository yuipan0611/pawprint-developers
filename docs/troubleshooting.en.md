# Troubleshooting

[繁體中文](troubleshooting.md) · **English** · [简体中文](troubleshooting.zh-CN.md) · [日本語](troubleshooting.ja.md)

[Developer home](../README.en.md) · [Errors and limits](errors-and-limits.en.md) · [Manifest](manifest.en.md) · [Testing](testing.en.md)

Find what you see, then try the fix. Error codes from `ctx` calls have [their own page](errors-and-limits.en.md#error-codes).

## Install and build

| What you see | Cause and fix |
|---|---|
| PowerShell says that running scripts is disabled | Type `npm.cmd` instead of `npm`, and `npx.cmd` instead of `npx`. |
| `node tools/create.ts` ends with `Unknown file extension ".ts"` or a syntax error | Node.js is too old. Install 22.18 or newer. |
| `EINTEGRITY` from npm | The SDK `.tgz` was changed or repacked. Use the original file from [sdk](../sdk/README.en.md). |
| npm cannot find `pawprint-plugin-sdk-1.2.0.tgz` | Templates and examples need the folder structure of this repository. Generated projects need the `.tgz` in their own folder. |
| `同名檔案或資料夾已存在` from the generator | A file or folder with that name exists. Choose another ID or another parent folder. |
| `Choose a new project folder.` | `pawplugin init` needs a folder without `manifest.json`, `src` and `dist`. |
| `ENOENT` with `lstat 'dist'` | There is no build yet. Run `npm run build`. |
| `ENOENT` with `src/panel.html` | A `page` in the manifest has no matching file in `src`. |
| `Invalid` followed by a field name | See [manifest messages](manifest.en.md#error-messages-from-the-manifest-check). |
| `Unknown Pawprint capability` | A permission name is misspelled. See the [permission list](permissions.en.md#permission-list). |
| `requires hostApi` | Raise `hostApi`. See [how to choose](permissions.en.md#choose-hostapi). |
| `npm test` still sees old text | The test reads the built package. Run `npm run build` first. |
| A test that you added does not run, or you see `TS5097` | The project comes from the older starter ZIP, or from kit 1.2.1 or earlier. See [what to change](testing.en.md#what-to-change-in-an-older-starter-or-project). |

## Install in Desktop

| What you see | Cause and fix |
|---|---|
| The package is refused | The file was edited by hand, a required permission is unknown, or `hostApi` is too new for this Desktop. Run `pawplugin check` on the file. |
| `Invalid source mismatch`, or the plugin ID is already installed | One ID can have one source, and another file path counts as another source. Replace the original file with the new one and install it again, or remove the installed plugin first. |
| `Invalid installation limit`, no more plugins can be installed | Desktop holds 12 plugins. Remove one. |
| The plugin list is missing | Plugins are hidden while Desktop shows private notes, `私人筆記`. Switch to `白板` (Board). |
| The plugin is turned off after a restart or a folder change | This is intended for plugins that read Git. Approve it again. |

## Panel problems

| What you see | Cause and fix |
|---|---|
| The panel is blank | Look for the `root` element in `src/panel.html`. Make sure that `activate` draws something. |
| `外掛已停止` with a code | See [panel stop codes](errors-and-limits.en.md#panel-stop-codes). |
| The panel stops after a click | A handler threw an error. Put `try`/`catch` around every `await`. |
| A command does nothing | The ID in `ctx.onCommand` differs from the manifest, or your handler is in a panel that is not the first. |
| `fetch`, a remote image or a web font fails | The sandbox has no network. Bundle images as `data:` URLs. Font files are always blocked, even as `data:`, so use system fonts. |
| Saved settings are gone | There is no lasting storage. Design the plugin to start fresh. |
| `alert` or a form does nothing | The sandbox blocks both. Show text in the panel and use `type="button"`. |
| Changes do not appear | In developer mode, wait for the build, then click `重新載入` and approve. |
| Changes to the manifest do not appear | Restart `npm run dev`, then reload in Desktop. |
| `onWorkspaceChanged` never runs | Current Desktop versions do not send this event. The panel stops when the workspace changes. |

## Git

| What you see | Cause and fix |
|---|---|
| `git` is missing from `ctx.workspace()` | `git.history.read` was not granted. |
| `no_workspace` | The user has not clicked `選取 Git 資料夾`. |
| `not_git` | Choose the root folder. Shallow and partial clones, worktrees and submodule folders are not supported. Make a normal clone with `git clone`. |
| `history_changed` again and again | Something keeps adding commits or fetching. Wait until it has finished. |
| `too_large` | The repository has more than 1,024 branches and tags, or the list is larger than 128 KiB. Reading one branch does not help. Remove local branches, remote-tracking branches and tags, or choose another repository. |

## Team cards

| What you see | Cause and fix |
|---|---|
| The team board does not open | Use the full address that ends in `/teams/<team-id>/board`. It must start with `https://`. |
| No cards are listed | Check that the account belongs to the team, that the sign-in window is still open, and that the board has [cards that can be read](card-contract.en.md#which-cards-can-be-read). |
| `read` gives `failed` | No card is allowed, or it has changed. Allow it again. |
| `propose` gives `invalid` | The text breaks a [rule](card-contract.en.md#text-rules). Often a line is too long or contains a web address. |
| `propose` gives `failed` | A draft is already waiting, or the ticket is old. Look at the main window. |
| The draft disappeared | The user left the panel. Allow the card again and propose again. |
| There are two copies of a card | Two drafts from the same note were confirmed. To edit a card, choose the plugin card. |
| A teammate cannot edit the card | The web board shows it as text only. Editing needs Desktop and your plugin. |

## Still stuck

Open an [issue](https://github.com/yuipan0611/pawprint-developers/issues). Include the kit version, the SDK version, your operating system, the output of `node --version`, the exact message and the smallest example that shows the problem. Issues are public. Leave out personal data, keys, team addresses and real board content.
