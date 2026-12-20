# Pawprint Plugin Developer Guide

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

**[Download the team starter ZIP](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip)**　·　[SHA-256](starters/pawprint-team-starter-sdk-1.2.0.zip.sha256)　·　[Windows test runs](https://github.com/yuipan0611/pawprint-developers/actions/workflows/team-starter.yml)

Build sidebar panels and commands for Pawprint Desktop in TypeScript. The team starter runs locally with a mock host.

## Build a plugin on Windows

Install [Node.js 24](https://nodejs.org/en/download), unzip the starter and open Command Prompt in `team.hello`. The first install needs access to npm.

```bat
npm.cmd ci --ignore-scripts
npm.cmd run build
npm.cmd test
```

**Expected result**　`team.hello.paw` and four passing tests. After editing `src/main.tsx`, rerun the last two commands. On macOS, use `npm` in place of `npm.cmd`.

## How does the plugin reach the board?

```mermaid
flowchart LR
    P["Plugin panel"] --> S["Plugin SDK"]
    S -.->|Local tests| M["Mock host"]
    S -->|Install .paw| D["Pawprint Desktop"]
    D -->|User confirms| B["Team board"]
    classDef local fill:#e6f4ef,stroke:#35846c,color:#113e32
    classDef live fill:#e8f0fc,stroke:#4675ab,color:#163557
    classDef stub fill:#fff2d9,stroke:#b77916,color:#613d0c
    class P,S local
    class D,B live
    class M stub
```

The starter displays a greeting. A plugin that shares cards proposes a draft first. Desktop sends it to the board only after the user confirms. [See the sharing sequence](docs/author-tooling.en.md#team-card-flow)

**Hand off for testing**　Send the `.paw` file and test results to a teammate with a compatible Desktop build. Verify installation, permissions and sharing in the app.

## Full kit and reference

The team starter includes the SDK, a DOM template and tests. Use the full kit below for React or to generate a new project.

| What you want to do | Where to start |
|---|---|
| Install a ready-made plugin | [GitGraph](examples/gitgraph/README.en.md) · [Task List](examples/field-tasks/README.en.md) · [Packages](packages/) |
| Create your first plugin | [Plain DOM template](templates/dom/README.en.md) · [React template](templates/react/README.en.md) |
| Use the SDK in an existing project | [SDK archive](sdk/pawprint-plugin-sdk-1.2.0.tgz) · [Installation and types](sdk/README.en.md) |
| Look up the API and capabilities | [Lifecycle and API](docs/sdk-guide.en.md#api) · [Read-only Git](docs/sdk-guide.en.md#read-only-local-git) · [Team text cards](docs/sdk-guide.en.md#team-text-cards) |
| Team card contract | [API, tickets, errors and text format](docs/card-contract.en.md) |
| Author tools and real-host acceptance | [Versioned downloads, panel runtime, capability checker, mock host and Desktop access](docs/author-tooling.en.md) |
| Test and deliver | [Versions and permissions](docs/permissions.en.md) · [Installation, testing, and troubleshooting](docs/testing.en.md) · [SHA-256 checksums](checksums.sha256) |

<details>
<summary>Show full kit setup, project creation and delivery steps</summary>

**Developer kit 1.2.1** · SDK 1.2.0 · Host API 1.2.0 · Pawprint Desktop 0.3.0 · Developer kit preview, December 19, 2026

## Get the kit

Download the [1.2.1 kit and SHA-256](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1) or clone the fixed Git tag. Follow the [integrity checks](docs/author-tooling.en.md) first. The kit alone supports builds and synthetic tests.

```sh
git clone --branch v1.2.1 https://github.com/yuipan0611/pawprint-developers.git
cd pawprint-developers
```

- **To build and verify plugins**, use Node.js 22.18 or later and npm. The kit was prepared with Node.js 24.18.0 and npm 11.16.0. The first dependency install needs access to npm.
- **To run a plugin in Desktop**, obtain a compatible build of Pawprint Desktop separately. This guide uses preview version 0.3.0. There is currently no public installer or self-service test team. Follow the [preview access instructions](docs/author-tooling.en.md). Desktop preview controls appear in Traditional Chinese.
- **To try GitGraph**, use a local Git repository with at least one commit and check the [repository requirements](examples/gitgraph/README.en.md#install-and-use). **To try Task List sharing**, you need a team service that supports text cards, an account, and access to the team's main board.

## Build your first plugin

1. Run these commands from the kit root. Replace `my.hello` with your own `publisher.name` plugin ID. To use React, change `dom` to `react` in the first command.

   ```sh
   node tools/create.ts dom my.hello
   cd my.hello
   npm ci --ignore-scripts
   npm run build
   npm test
   ```

2. Look for `my.hello.paw` in the project folder. `npm run build` checks TypeScript and capabilities, packs the plugin and verifies the package. `npm test` runs the included synthetic tests.
3. In Desktop, choose **Plugins (外掛) → Install Package (安裝套件)** and select the file. Review the ID, source, version, and permissions. Choose **Confirm and Enable (確認並啟用)**.
4. Open the panel. With the optional permission declined, the plain DOM template first shows `Panel ready`. Return to the plugin list and choose **Say Hello (打聲招呼)**. The panel should show `Hello from a command`.

The generated project includes its own SDK `.tgz`, lockfile, and template files. You can move the whole folder and build it on its own. Keep the `.tgz` and `package-lock.json` together. To generate the project elsewhere, go to the intended parent folder and run the kit's `tools/create.ts` using its full path. The tool exits if a folder with that ID already exists.

### Edit and preview the panel in Desktop

| File | What it controls |
|---|---|
| `manifest.json` | Plugin ID and version, Host API range, sidebar, commands, and permissions |
| `src/main.tsx` | Panel startup, rendering, command handlers, and cleanup on close |
| `src/panel.html` | The sidebar HTML and container. Templates mount the interface into `#root` |
| `package.json` | Build, type-check and watch commands, plus dependency versions |

Run `npm run dev` in the new project and wait for the first build. In Desktop, choose **Plugins (外掛) → Developer Mode (開發者模式)** and select the folder containing `manifest.json`. After changing the code or HTML, wait for the build, select **Reload (重新載入)**, and confirm. If you edit the manifest, restart `npm run dev` before reloading in Desktop. If a development folder and package share an ID, remove the existing entry from the plugin list before switching sources.

## Install an example

1. Download the relevant `.paw` or use the copy in the kit's `packages/` directory. Both are unsigned local preview packages. Compare their hashes with the [SHA-256 checksums](checksums.sha256).
2. Follow the example's instructions. Use **Plugins (外掛) → Install Package (安裝套件)** in Desktop to review the source and permissions. Select the local Git root in Desktop before installing GitGraph.

| Example | What it demonstrates | Files |
|---|---|---|
| [GitGraph](examples/gitgraph/README.en.md) | Read authorized local Git history, load more results, switch branches, and display commit details | [Package](packages/pawprint.gitgraph.paw) · [Entry point](examples/gitgraph/src/main.tsx) · [Manifest](examples/gitgraph/manifest.json) |
| [Task List](examples/field-tasks/README.en.md) | Read one authorized sticky note, propose a draft, let the user confirm sharing, and view a static preview on the web board | [Package](packages/studio.tasks.paw) · [Entry point](examples/field-tasks/src/main.tsx) · [Manifest](examples/field-tasks/manifest.json) |

Keep the kit's directory structure when building a project directly under `templates/` or `examples/`. Those projects load the SDK through `../../sdk/`.

## Verify and deliver

Run `npm run verify` from the kit root. It checks three SHA-256 hashes, rebuilds two templates and two examples in a temporary directory, compares the two example outputs byte for byte with the supplied packages, builds two generated projects, runs synthetic tests, and builds the minimal card panel. Use the original kit for those comparisons.

Before delivering your own plugin, run `npm run build` and `npm test` in its project and install the output in a clean Desktop profile. Use synthetic data to check opening, declining optional permissions, disabling, re-enabling, and removing the plugin. You can give trusted testers the verified `.paw` and its SHA-256 checksum. For source handoff, include the lockfile and matching SDK archive.

The build check covers files and packaging. For Desktop operations, team sharing, and the scope of earlier validation, see [Installation, testing, and troubleshooting](docs/testing.en.md).

</details>
