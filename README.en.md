# Pawprint plugin developer kit

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Pawprint is a whiteboard for teams. It has two parts: a web board that teammates open in a browser, and **Pawprint Desktop**, a Mac app for private work. This kit lets you write plugins for Pawprint Desktop in TypeScript. A plugin adds its own panel to the Desktop sidebar.

> **Status: developer preview.** SDK 1.2.0 can be used today, but Pawprint Desktop has [no public download](docs/testing.en.md#get-access-to-desktop) yet. You can write, build and test a plugin without it. The API may still change.

## What a plugin can do

| A plugin can | A plugin cannot |
|---|---|
| Show its own panel, built with plain DOM or React | Run on the web board or on a phone |
| Add buttons to the plugin list | Use the network or call an AI service |
| Read commits from one local Git folder that the user picks | Read files, or change a Git repository |
| Read one team card that the user allows | Read the whole board, other cards, or who is online |
| Propose a text card that the user must confirm | Write to a board by itself, or add images and buttons to a card |
| Keep data in memory while its panel is active | Save data, run in the background, or send notifications |
| | Use the camera or the microphone |

If your idea needs something from the right column, this SDK cannot do it. See [Concepts](docs/concepts.en.md) for the reasons and details.

## Who this is for

- **Developers** who know basic TypeScript and the command line. You do not need to know Pawprint.
- **AI coding agents.** Start with [AGENTS.md](AGENTS.md). The index of all pages is [llms.txt](llms.txt).

## Start

You need [Node.js](https://nodejs.org/en/download) 22.18 or newer. [Download the starter project](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip), extract it, and run this in the `team.hello` folder. On Windows, type `npm.cmd` for `npm`.

```sh
npm ci --ignore-scripts
npm run build
npm test
```

You get the plugin `team.hello.paw`, and 4 tests pass. The [quickstart](docs/quickstart.en.md) explains each step and shows how to create a plugin with your own ID.

> The starter ZIP is older. Tests that you add to it do not run, and one read that times out can stop the panel. Before you start changing it, fix [these points](docs/testing.en.md#differences-in-the-starter-and-older-projects).

## Documentation

| I want to | Page |
|---|---|
| Build my first plugin | [Quickstart](docs/quickstart.en.md) |
| Understand what runs where and who approves what | [Concepts](docs/concepts.en.md) |
| Add a command, read Git, share a card, use React | [Guides](docs/guides.en.md) |
| Look up a method or type | [API reference](docs/api-reference.en.md) |
| Look up a manifest field or a `pawplugin` command | [Manifest, packages and command line](docs/manifest.en.md) |
| Choose permissions and check versions | [Permissions and versions](docs/permissions.en.md) |
| Know the exact rules for team cards | [Card contract](docs/card-contract.en.md) |
| Look up an error code or a limit | [Errors and limits](docs/errors-and-limits.en.md) |
| Test, get Desktop, deliver a plugin | [Testing and delivery](docs/testing.en.md) |
| Fix a problem | [Troubleshooting](docs/troubleshooting.en.md) |
| Look up a word or a Desktop button | [Glossary](docs/glossary.en.md) |
| See what changed | [Changelog](CHANGELOG.en.md) |

## What is in this repository

| Path | Content |
|---|---|
| [starters](starters/pawprint-team-starter-sdk-1.2.0.zip) | A ready-made project as a ZIP file |
| [sdk](sdk/README.en.md) | The SDK as an npm archive, and its types to read |
| `templates` | Templates for [plain DOM](templates/dom/README.en.md) and [React](templates/react/README.en.md) |
| `examples` | [GitGraph](examples/gitgraph/README.en.md), which reads Git, and the [task list](examples/field-tasks/README.en.md), which shares cards |
| `packages` | The two examples as `.paw` files |
| `testing` | The simulated Desktop, sample tests and the sample card panel |
| `tools` | The project generator and the checkers |

## Versions

Kit 1.2.1 · SDK 1.2.0 · Host API 1.2.0 · tested in Desktop 0.3.0. See the [compatibility table](docs/permissions.en.md#compatibility).

The [release 1.2.1](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1) is a fixed copy with older documentation. The SDK in it is the same.

## Help and license

Questions and bug reports go to [issues](https://github.com/yuipan0611/pawprint-developers/issues). They are public, so leave out personal data, keys and team addresses.

The GitGraph example has an [MIT license](examples/gitgraph/LICENSE). No license has been chosen for the rest of this repository yet. Ask in an issue before you redistribute it.
