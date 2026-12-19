# Installation, Testing, and Troubleshooting

[繁體中文](testing.md) · **English** · [简体中文](testing.zh-CN.md) · [日本語](testing.ja.md)

[Developer home](../README.en.md) · [Permissions and compatibility](permissions.en.md) · [SDK guide](sdk-guide.en.md)

## Verify the files first

Obtain the kit using [versioned downloads and checksums](author-tooling.en.md).

Run these commands from the kit root. On macOS, the first command checks the three file hashes. The second rebuilds both templates and both examples in a temporary directory. The initial run requires access to npm dependencies.

```sh
shasum -a 256 -c checksums.sha256
npm run verify
```

The [verification script](../tools/verify.ts) checks the SHA-256 hashes of the [SDK](../sdk/README.en.md), GitGraph, and Task List. For each project it runs `npm ci --ignore-scripts`, checks TypeScript, builds the package, and validates it. Finally, it compares the two rebuilt examples byte for byte with the supplied `.paw` files. Editing an example can change its package. To check a modified example, run `npm run build` in that project.

The verifier also builds newly generated DOM and React projects, runs capability checks and synthetic tests, and builds the minimal text-card panel.

## Install and develop

1. Check the source. In Pawprint Desktop 0.3.0, choose **Plugins (外掛) → Install Package (安裝套件)** and select [GitGraph](../packages/pawprint.gitgraph.paw) or [Task List](../packages/studio.tasks.paw). Both packages are unsigned. The checksum verifies file contents.
2. Review the ID, version, workspace, and [required capabilities](permissions.en.md) before enabling. Test that stale data disappears when access is denied or revoked.
3. During development, run `npm run dev` in the template project and use **Developer Mode (開發者模式)** in Desktop to select the folder containing `manifest.json`. Once the build finishes, choose **Reload (重新載入)**. Restart the watcher first whenever the manifest changes.
4. Before sharing a preview, run `npm run build` in the project. Install the resulting `.paw` in a clean Desktop profile. Check enable, disable, restart, and removal with synthetic data.

## Manual checks

| Check | Expected result |
|---|---|
| Decline the plain DOM template's optional permission | The panel shows `Panel ready`. Choosing **Say Hello (打聲招呼)** still updates the text |
| Open the React template without data grants | The panel opens, handles its command, and closes |
| Select a complete Git repository for [GitGraph](../examples/gitgraph/README.en.md) | Branch switching, pagination, and merge details work. A workspace change requires new approval |
| Select a team sticky note for [Task List](../examples/field-tasks/README.en.md) | Cancelling creates no card. An outdated source must be reread. Confirming creates one card |
| Open the web board with a second account that lacks the plugin | The card text is visible and survives dragging and reopening. The original author can reinstall a compatible plugin and resume editing the same card |

## Troubleshooting

| Symptom | What to check |
|---|---|
| npm cannot find a `.tgz` | Templates and examples load it from `../../sdk/`. Keep the kit intact. A project created by `tools/create.ts` needs the SDK archive in its own directory |
| npm reports `EINTEGRITY` | Check the SDK hash and lockfile and use the original archive for that version. Keep integrity checks enabled |
| Plugin ID is already installed | If switching sources for the same ID, check which data to keep and remove the old entry in the plugin manager. Use your own publisher name for new plugins |
| Git history is empty or stale | Use a complete Git root with at least one commit. Read again after changing the repository or history |
| Task List cannot read a team card | Use a service that supports text cards. Check team membership and that the sign-in window is still open, then authorize one card in the main window |
| The web board shows only text | The static preview can be viewed and dragged. Install a compatible plugin to edit plugin-specific content |

## Validation scope

The kit can be rebuilt project by project. Earlier Desktop validation used an Apple Silicon Mac, synthetic data, two accounts on the same machine, and a simulated sign-in provider. `npm run verify` checks the files and build workflow. Independent developer trials, collaboration across two physical devices, and production sign-in remain to be verified.

For the fixed release, TypeScript/capability checks, mock host, uncertain `pending` results, Desktop access and full two-device acceptance, see [author tooling](author-tooling.en.md). Team-card errors and retry rules are in the [card contract](card-contract.en.md).
