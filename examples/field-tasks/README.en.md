# Task List · studio.tasks 0.1.0

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[Developer home](../../README.en.md) · [Package](../../packages/studio.tasks.paw) · [Permissions](../../docs/permissions.en.md)

This example turns a team board sticky note into a checklist. Other members can see the static text and checked state on the web team board and move the card. Editing the tasks requires a compatible Desktop plugin.

## Build on its own

Keep the kit's directory structure and open `examples/field-tasks`. The SDK comes from the [sdk directory](../../sdk/README.en.md). Use Node.js 22.18 or later and npm. The first run downloads the tools pinned in the lockfile.

```sh
npm ci --ignore-scripts
npm ls --depth=0
npm run build
```

The build outputs `studio.tasks.paw`. Its only direct dependencies are the SDK and TypeScript for development. To start a new plain DOM project from the SDK archive, follow the [SDK guide](../../docs/sdk-guide.en.md#team-text-cards) and use its full generated-project workflow. If you copied this example's source files, you can build them directly.

## Install and use

1. In Desktop 0.3.0, choose **Plugins (外掛) → Install Package (安裝套件)** and select `studio.tasks.paw`. Review its source and the `selection.read` and `card.propose` permissions. Enable it if you trust the source.
2. Choose **Open Task List (開啟任務清單)**. Paste the URL of a Pawprint team board that supports plugin cards. Choose **Open Team Board (開啟團隊白板)**, sign in through the separate window, and keep it open. The plugin reads from the team's main board. Local board content stays on the device.
3. In the Desktop main window, choose **Read Team Card (讀取團隊卡片)**. Select a sticky note, review its text, and choose **Allow Reading This Card (允許讀取這張卡)**. In the right sidebar, choose **Read Authorized Card (讀取已授權卡片)**. Each line becomes one task. The limit is 12 tasks and 158 UTF-16 code units per task.
4. Edit or check off tasks and choose **Send to Main Window for Preview (送交主畫面預覽)**. Review the team, URL, account, source version, and complete content on the left. Choose **Confirm Sharing (確認分享)** to submit, or cancel to discard the proposal.
5. To continue editing later, read the team cards again and select the existing plugin card. Selecting the original sticky note starts a new list. If the result of a submission is unknown, check the board or retry the original operation to avoid a duplicate.

## Validation scope

The same implementer built this example from the SDK in an isolated folder and verified it using two synthetic accounts on one Mac. An independent developer trial, two-device collaboration, and production sign-in remain to be verified. See the [manual checks](../../docs/testing.en.md#manual-checks).

The [team-card contract](../../docs/card-contract.en.md) covers `pending`, ticket lifecycle, cancellation, conflicts and text format. Follow the [author tooling and acceptance](../../docs/author-tooling.en.md) to test your own plugin.
