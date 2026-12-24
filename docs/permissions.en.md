# Permissions and versions

[繁體中文](permissions.md) · **English** · [简体中文](permissions.zh-CN.md) · [日本語](permissions.ja.md)

[Developer home](../README.en.md) · [Concepts](concepts.en.md#permissions) · [Manifest](manifest.en.md) · [API reference](api-reference.en.md)

## Permission list

These are all the permissions that exist.

| Permission | Minimum Host API | Also needs | Gives access to |
|---|---|---|---|
| `workspace.active` | 1.0.0 | — | [ctx.workspace](api-reference.en.md#ctxworkspace): the name of the open workspace |
| `git.history.read` | 1.1.0 | `workspace.active` | [ctx.git](api-reference.en.md#ctxgithistory): commits, authors, messages, branch names and changed file names from one chosen folder |
| `selection.read` | 1.2.0 | — | [ctx.selection.read](api-reference.en.md#ctxselectionread): the text of one team card that the user allows |
| `card.propose` | 1.2.0 | `selection.read` | [ctx.card.propose](api-reference.en.md#ctxcardpropose): a draft that the user must confirm |

- If a permission is required, the one it needs must also be required. If it is optional, the one it needs must appear in either list.
- Ask for as little as possible. Commit messages and file names can contain private information.
- `pawplugin` accepts misspelled names. Desktop refuses to install a plugin with an unknown required permission, and ignores an unknown optional one. Run `npm run check` to find such mistakes early.

There is no permission for network access, files, the clipboard, notifications, other cards, team members or the private workspace board.

## Choose hostApi

`hostApi` states the oldest Host API that your plugin works with. Use the highest number in the "Minimum Host API" column for the permissions you list, with `^` in front.

| Your plugin uses | Write |
|---|---|
| No permissions, or only `workspace.active` | `^1.0.0` |
| `git.history.read` | `^1.1.0` |
| `selection.read` or `card.propose` | `^1.2.0` |

`^1.1.0` means version 1.1.0 or any later 1.x version. Without `^`, only that exact version is accepted. Other forms, such as `>=1.0.0` or `1.x`, are not valid.

## Compatibility

| SDK | Host API | Desktop | What was added |
|---|---|---|---|
| 1.0.0 | 1.0.0 | 0.1.0 | Panels, commands, `workspace.active` |
| 1.1.0 | 1.1.0 | 0.2.0 | `git.history.read` |
| 1.2.0 | 1.2.0 | 0.3.0 | `selection.read`, `card.propose` |
| 1.2.0 | 1.2.0 | 0.8.0-beta.2 | Nothing for plugins. See the [changelog](../CHANGELOG.en.md) for changes around them. |

Only SDK 1.2.0 is published here. The packages in this repository were tested in Desktop 0.3.0. For 0.8.0-beta.2, only the source code was compared: the SDK, the manifest rules and the panel sandbox are the same as in 0.3.0.

Sharing cards also needs a team service that supports text cards, known as `cardApi: 1`.

## Version numbers that are easy to confuse

| Number | Where | Meaning |
|---|---|---|
| Kit version, 1.2.2 | `package.json` in this repository | Version of the documentation, templates and tools |
| SDK version, 1.2.0 | Name of the `.tgz` file | Version of the npm package |
| Host API version, 1.2.0 | `hostApi` | What Desktop offers to plugins |
| Plugin version | `version` in your manifest | Yours to choose. Increase it for each release. |
| `manifestVersion` | Your manifest | Version of the manifest format. Always 1. |
| `schemaVersion` | [Selection](api-reference.en.md#selection) | Version of the card format. Always 1. |
