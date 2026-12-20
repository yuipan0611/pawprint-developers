# Author tools and independent acceptance · Kit 1.2.1

[繁體中文](author-tooling.md) · **English** · [简体中文](author-tooling.zh-CN.md) · [日本語](author-tooling.ja.md)

[Developer home](../README.en.md) · [SDK guide](sdk-guide.en.md) · [Card contract](card-contract.en.md)

## Obtain a fixed kit and environment

Kit 1.2.1 keeps the original SDK 1.2.0 and Host API 1.2.0, adding documentation and author tools. You need Node.js **22.18 or newer** and npm; Node.js 24 is recommended. First dependency installation still needs the npm source. Obtain a versioned kit and avoid mixing ZIPs with similar names.

1. Download `pawprint-developers-1.2.1.zip` and its `.sha256` from the [1.2.1 preview release](https://github.com/yuipan0611/pawprint-developers/releases/tag/v1.2.1), or clone and check out tag `v1.2.1`.
2. In the ZIP directory run `shasum -a 256 -c pawprint-developers-1.2.1.zip.sha256`. Extract and run `shasum -a 256 -c checksums.sha256` at the kit root. On Windows PowerShell use `Get-FileHash -Algorithm SHA256 <file>` and compare each value. Hashes establish file integrity; verify the publisher separately.
3. Record kit version, SDK hash and `package-lock.json`. Changing kit contents requires a new kit version and ZIP filename. Only SDK changes bump the SDK version. A published release ZIP and checksum should remain fixed. GitHub Code → Download ZIP is a moving branch snapshot.

The kit supports writing, type checking, building, package checking and mock tests without a Desktop installation. Full Desktop acceptance requires a compatible trusted Desktop 0.3.0 (or another version supporting Host API 1.2.0) and an isolated team's main board with `cardApi: 1`. A public Desktop installer and self-service test team are currently unavailable.

Open a [developer preview access request](https://github.com/yuipan0611/pawprint-developers/issues/new?template=desktop-preview.md) with OS, architecture, kit/SDK versions, plugin ID and requested capabilities. The maintainer confirms compatibility and arranges a fixed Desktop build, SHA-256 and isolated team access as available. Include only the listed details and synthetic examples in the public issue. Actual invitations, team URLs and login details need separate delivery. In the meantime, complete local development and mark real-host acceptance pending.

## Start from scratch and check the manifest

```sh
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

For React substitute `react` for `dom`. The creator copies the SDK, lockfile, TypeScript configuration, [capability checker](../tools/check-author.ts) and [testing tools](../testing/). The generated project can be moved and built independently. `npm run check` runs `tsc --noEmit` and then checks Pawprint capabilities. `npm run build` also runs `pawplugin pack` and `pawplugin check`. SDK CLI `build`/`pack` uses esbuild without TypeScript type checking. `check` verifies manifest structure, assets, current Host API compatibility range and digest. It does not validate known permission names, their introduced versions or capability dependencies. The extra public checker detects cases like `selection.raed` and team-card capabilities paired with `^1.0.0`.

| Capability | Earliest Host API | Dependency |
|---|---|---|
| `workspace.active` | 1.0.0 | — |
| `git.history.read` | 1.1.0 | `workspace.active` |
| `selection.read` | 1.2.0 | — |
| `card.propose` | 1.2.0 | `selection.read` |

Set the manifest minimum to cover the capabilities used. A required capability needs its dependency listed as required. An optional capability needs its dependency declared and both checked in code. These are the Pawprint 1.2 author checker's rules. A passing check still requires actual host acceptance.

For manual initialization or an existing project, install TypeScript 5.9.3 (React also needs React 19.3.1, React DOM 19.3.1 and corresponding 19.3 type packages) and copy the [DOM TypeScript config](../templates/dom/tsconfig.json) or [React config](../templates/react/tsconfig.json). In your project run `npx --no-install tsc --noEmit`, `node /path/to/pawprint-developers/tools/check-author.ts manifest.json`, `npx --no-install pawplugin pack`, then `npx --no-install pawplugin check my.hello.paw`. Substitute actual paths and package name. You can copy the checker into the project. `node tools/check-author.ts my.hello.paw` checks the manifest inside an installed package file. Use `npx --no-install` or npm scripts with the bundled CLI so an unrelated package of the same name is not fetched.

## Panels and manifest

| Item | Current contract |
|---|---|
| Entry point | SDK CLI always builds `src/main.tsx` into one bundle at `manifest.entry` (e.g. `dist/main.js`). Import your other modules from that entry. |
| HTML | `contributes.panels[].page` must be `dist/name.html`. CLI copies `src/name.html`. Declare 1–12 sidebars. `commands` may be empty (maximum 12). IDs are unique across both groups, titles at most 72 UTF-16 units. |
| Document environment | The host inserts the panel HTML fragment into a UTF-8 document and loads the bundled ES module. Provide `<div id="root"></div>`. Use fragment `<style>` or inline CSS. The bundle supplies JavaScript; avoid inline scripts, extra script files and external styles. |
| Runtime and layout | DOM, React text and data URI images are available. Preview sidebar width is about 360 CSS px; height follows the window. Test at 320–360 px and different heights, with scrollable content. The host exposes no theme event or color contract. Provide readable styles. |
| Restrictions | No Node, host DOM, external network, arbitrary local files, external processes, iframe/worker or browser permissions. Navigation, new windows, form submission and `alert`/`confirm`/`prompt` are blocked. Use in-panel buttons and DOM controls, preventing default submission. The activation uses an isolated in-memory session; do not rely on persistence after restart. |
| Lifecycle | `activate` has about five seconds to finish and register commands. Trigger slow work through later user interactions. `deactivate` gets at most 300 ms for cleanup. Returning to the plugin list may keep the panel active; closing, disabling, workspace change and reload terminate the old channel. |

Files use UTF-8. Manifest limit is 32 KiB and full `.paw` is at most 4 MiB. Assets must match `dist/[a-zA-Z0-9_-]+.js` or `.html` with relative path length under 120 characters. Register commands via `ctx.onCommand`; registering the same ID twice throws. A team-card plugin that drops the Hello command should set `"commands": []` in `manifest.json` and remove its handler. See the [card contract](card-contract.en.md).

## Synthetic tests with the real SDK

The included `testing/` runs offline once dependencies are installed. [mock-host.ts](../testing/mock-host.ts) simulates single-card authorization, re-read, proposals, confirmation/cancellation, version conflicts, timeouts and revocation using synthetic data. `history`, `commit` and other Git scenarios are outside this mock. Supply valid same-plugin schema 1 fixtures to `allowCard`. The actual host checks compatibility and identity. `preview`, `confirm()` and `publications` belong to the test controller and can be asserted in tests. Production plugins cannot call them. Fault injection returns a chosen error immediately, which tests recovery logic without simulating every race or uncertain service outcome.

[author-support.test.ts](../testing/author-support.test.ts) shows how to install a mock as `window.extension` on a Node `EventTarget`, load the actual `definePlugin` and test `ctx.selection.read()` and `ctx.card.propose()`. This bridge is **for tests only**. Production plugin logic uses the public SDK `ctx` exclusively. Avoid probing or invoking `window.extension`. For DOM/React component tests, use a DOM test tool of your choice and mount the panel with the same mock; verify Desktop isolation and visuals separately.

`npm test` runs sample tests for capability checks, text boundaries, reads and cancellation, conflicts, timeouts, updates and stop. Extend them with your editor, status messages and draft recovery. The [card validator](../testing/card-payload.ts) exports `isCardPayload()` and `noteLines()`, which can be imported into your `src`. Import SDK types from `@pawprint/plugin-sdk` and use the original SDK archive in tests.

## Real Desktop and two-device acceptance

<a id="team-card-flow"></a>

```mermaid
sequenceDiagram
    actor U as User
    participant D as Pawprint Desktop
    participant P as Plugin panel
    participant B as Team board
    U->>D: Select a card and grant access
    P->>D: selection.read()
    D-->>P: Return selection and ticket
    P->>D: card.propose()
    D-->>P: pending
    D->>U: Preview the draft
    alt Cancel
        U->>D: Cancel
        D->>D: Discard the draft without writing
    else Confirm sharing
        U->>D: Confirm sharing
        D->>B: Check access and source version
        B-->>D: Save if valid or report failure
    end
```

`pending` means Desktop has a draft. After confirmation, ask a teammate to reopen the board in a browser and check that the card appears once with the expected text.

Tester A uses a fixed Desktop build and a custom plugin built with this kit. Tester B uses Web on another device. Two separate synthetic test accounts join the same `cardApi: 1` team. B never installs the plugin. If the environment is unavailable, retain build and mock test results and mark the following pending.

| Action | Expected result |
|---|---|
| Install, deny permission, reauthorize; create two notes and authorize only one | Read fails without authorization; the unselected note does not reach the panel or share preview. |
| Try blank, oversized and multiline text and invalid payloads | Original text stays available, editing is prompted, and the host rejects invalid payloads. |
| Propose, cancel and reauthorize; B edits the source before A confirms | Cancellation creates no card. An expired source cannot overwrite data. Handle generic errors, then re-read and preview. |
| A proposes, repeats while pending, switches workspace or disconnects; also test timeout | One pending draft. If outcome is uncertain, inspect the board or retry the original operation in the main window. Avoid a new proposal to resolve an uncertain outcome. |
| A confirms once, B checks all static preview text, moves the card, saves and reopens | One new plugin card. Position changes while text and plugin data remain intact. |
| A disables, removes, reinstalls, reauthorizes and edits the compatible card | B sees the same card updated in place. Unknown schemas and another plugin's cards are not editable. |

Record kit version and hash, SDK/Desktop/`.paw` hashes, Node/npm versions, plugin ID/version, dates, scenario results and minimal reproduction. Distinguish local format/mock tests, actual host, two devices and production login. Locally compare B's synthetic board exports for expected card ID, position, version and plugin object. Keep board exports, accounts, URLs, credentials and private data out of reports. Earlier host-team testing used two synthetic accounts on one machine; independent human author and two-device acceptance remain to be verified.
