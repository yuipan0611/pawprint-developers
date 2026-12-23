# Manifest, packages and command line

[繁體中文](manifest.md) · **English** · [简体中文](manifest.zh-CN.md) · [日本語](manifest.ja.md)

[Developer home](../README.en.md) · [API reference](api-reference.en.md) · [Permissions and versions](permissions.en.md) · [Errors and limits](errors-and-limits.en.md)

The manifest is the file `manifest.json` in the root of your project. It tells Desktop what the plugin is called, what it adds, and what it wants to access. An automatic check tries the rules on this page against the real `pawplugin check`.

## Example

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

## Fields

Unknown fields are rejected at every level. The file must be UTF-8 and at most 32 KiB.

| Field | Type | Required | Rule | Example |
|---|---|---|---|---|
| `manifestVersion` | number | Yes | Always 1 | `1` |
| `id` | string | Yes | Two or more parts joined by dots. Each part starts with a lowercase letter, followed by lowercase letters, digits or hyphens. At most 80 characters in total. | `"my.hello"` |
| `version` | string | Yes | Three numbers. No leading zeros, no suffix such as `-beta`, each at most 999999. | `"0.1.0"` |
| `hostApi` | string | Yes | An exact version or `^` plus a version. See [how to choose](permissions.en.md#choose-hostapi). | `"^1.2.0"` |
| `entry` | string | Yes | Where the JavaScript is written. See [asset paths](#asset-paths). | `"dist/main.js"` |
| `contributes` | object | Yes | Contains exactly `commands` and `panels` | See above |
| `contributes.commands` | array | Yes | 0 to 12 items. Use `[]` for none. | `[]` |
| `contributes.commands[].id` | string | Yes | Same letters as `id`, but one part is enough. Unique across commands and panels. | `"hello"` |
| `contributes.commands[].title` | string | Yes | Button text. 1 to 72 characters, not blank, no control characters. | `"Say hello"` |
| `contributes.panels` | array | Yes | 1 to 12 items | See above |
| `contributes.panels[].id` | string | Yes | Same rule as a command ID | `"home"` |
| `contributes.panels[].title` | string | Yes | Same rule as a command title | `"Hello"` |
| `contributes.panels[].location` | string | Yes | Always `sidebar` | `"sidebar"` |
| `contributes.panels[].page` | string | Yes | Where the HTML is written. See [asset paths](#asset-paths). | `"dist/panel.html"` |
| `permissions` | array of strings | Yes | [Permissions](permissions.en.md#permission-list) that the plugin cannot work without. At most 24. Use `[]` for none. | `[]` |
| `optionalPermissions` | array of strings | No | Permissions that the plugin can work without. At most 24. A permission may appear only once in both lists together. | `["workspace.active"]` |

Lengths are counted with JavaScript `length`. An emoji counts as 2 or more.

### Asset paths

`entry` and `page` must look like `dist/name.js` and `dist/name.html`. The name may contain letters, digits, `_` and `-`. Subfolders are not allowed. The whole path must be shorter than 120 characters.

## Project files

| File | Purpose |
|---|---|
| `manifest.json` | The manifest |
| `src/main.tsx` | Your code. The build always starts here and bundles everything you import into `entry`. |
| `src/panel.html` | HTML for the page `dist/panel.html`. In general, `src/name.html` becomes `dist/name.html`. |
| `dist/` | Build output. Do not edit it. |

The HTML file is a fragment, not a full page. Desktop adds the document type, the UTF-8 setting and the script. Include an element for your code to fill, such as `<div id="root"></div>`. Put styles in a `<style>` element. Do not add `<script>` elements or links to other files, because the sandbox blocks them.

## Error messages from the manifest check

`pawplugin check`, `build`, `dev` and `pack` stop at the first problem and print one of these messages.

| Message | Cause |
|---|---|
| `Invalid manifest fields` | An unknown field at the top level, or the file is not an object |
| `Invalid manifestVersion` | The value is not 1 |
| `Invalid id` | The ID breaks the rule. Often the dot is missing or there is a capital letter. |
| `Invalid version` | Not three plain numbers |
| `Invalid hostApi` | Wrong form, or this SDK does not offer that version |
| `Invalid asset path .js` | `entry` breaks the path rule |
| `Invalid asset path .html` | `page` breaks the path rule |
| `Invalid contributes` | An unknown field in `contributes` |
| `Invalid commands` | The list is missing, is too long, or has an item with an unknown field |
| `Invalid commands.id` | Wrong letters, or the ID is used twice |
| `Invalid commands.title` | Blank, too long, or contains control characters |
| `Invalid panels` | The list is missing, empty or too long, or has an item with an unknown field |
| `Invalid panels.id` | Wrong letters, or the ID is used twice, also by a command |
| `Invalid panels.title` | Blank, too long, or contains control characters |
| `Invalid location` | The value is not `sidebar` |
| `Invalid permissions` | A list is not an array or is too long. `permissions` may also be missing. |
| `Invalid permission id` | Wrong letters, or the same permission is listed twice |

## Command line

The SDK contains the command `pawplugin`. Run it as `npx --no-install pawplugin <command>` in the project folder. Generated projects wrap it in npm scripts.

| Command | What it does |
|---|---|
| `pawplugin init <id> [dom\|react]` | Creates `manifest.json` and `src` in the current folder. The default is `dom`. |
| `pawplugin build` | Bundles the code into `dist` |
| `pawplugin dev` | Like `build`, then rebuilds when a source file changes. Runs until you stop it. |
| `pawplugin pack` | Like `build`, then writes `<id>.paw` |
| `pawplugin check` | Checks the manifest and the built files in the current folder |
| `pawplugin check <file>` | Checks a `.paw` file |

On success, `check` prints the plugin ID and its digest. On failure, a command prints the reason and exits with code 1.

`pawplugin` does **not** check TypeScript types or permission names. In a generated project, `npm run build` does both before it packs.

| npm script | What it runs |
|---|---|
| `npm run check` | `tsc --noEmit` and [check-author.ts](../tools/check-author.ts), which checks permission names, versions and dependencies |
| `npm run build` | `npm run check`, then `pawplugin pack` and `pawplugin check` |
| `npm run dev` | `pawplugin dev` |
| `npm test` | Every test in `testing` whose file name ends in `.test.ts` |

## The `.paw` file

A `.paw` file is one JSON object in UTF-8, at most 4 MiB. It is not compressed or signed.

| Field | Content |
|---|---|
| `manifest` | The manifest |
| `files` | An object that maps each path to its text. It contains exactly the `entry` file and all `page` files. No file may be blank. |
| `digest` | SHA-256 in hexadecimal of `JSON.stringify({ manifest, files })` |

Always create it with `pawplugin pack`. If you edit the file by hand, the check fails with `Invalid digest`. The digest shows that the content is unchanged. It does not prove who made it.

Everything in the package can be read by anyone who has the file. Never put keys or passwords in it.
