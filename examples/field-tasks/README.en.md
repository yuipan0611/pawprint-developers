# Example: task list

[繁體中文](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[Developer home](../../README.en.md) · [Package](../../packages/studio.tasks.paw) · [Code](src/main.tsx) · [Manifest](manifest.json)

This plugin turns one sticky note from the team board into a checklist and shares it as a plugin card. Use it to learn [reading a card and proposing a draft](../../docs/guides.en.md#share-a-text-card-with-the-team). Its ID is `studio.tasks`, version 0.1.0.

## What to look at

- It needs two permissions, `selection.read` and `card.propose`.
- Each line of the note becomes a task. A task is stored as text that starts with `☐` or `☑`, because a card can only hold text.
- It accepts up to 12 tasks of up to 158 characters. With the box and a space, a line reaches the limit of 160.
- If the user chooses a finished checklist card, the plugin reads it back and updates the same card.

## Try it in Desktop

> Needs Pawprint Desktop and a team. Last run by hand in Desktop 0.3.0. Not run in the app for this edition.

1. In the plugin list on the right, click `安裝套件` (Install package) and choose `studio.tasks.paw`. Click `外掛` (Plugins) only if you do not see the list. Check the permissions and click `確認並啟用` (Confirm and enable).
2. Click `開啟任務清單` (Open task list). Paste the address of your team board and click `開啟團隊白板` (Open team board). Sign in and keep the window open.
3. Click `讀取團隊卡片` (Read team cards), choose a sticky note, and click `允許讀取這張卡` (Allow reading this card).
4. In the panel, click `讀取已授權卡片` (Read authorized card). Edit the tasks, then click `送交主畫面預覽` (Send to the main window for preview).
5. Check the text in the main window, then click `確認分享` (Confirm sharing).

## Build it

Keep the folder structure of the repository, because the SDK is read from `../../sdk`. Run this in `examples/field-tasks`.

```sh
npm ci --ignore-scripts
npm run build
```

You get `studio.tasks.paw`, which is identical to the package in this repository.
