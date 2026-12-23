# Quickstart

[繁體中文](quickstart.md) · **English** · [简体中文](quickstart.zh-CN.md) · [日本語](quickstart.ja.md)

[Developer home](../README.en.md) · Next: [Concepts](concepts.en.md)

Build a working plugin on your own computer, run its tests, and change it. Steps 1 to 5 do not need Pawprint Desktop. New words are explained in the [glossary](glossary.en.md).

## Before you start

- Install [Node.js](https://nodejs.org/en/download) 22.18 or newer. Version 24 is recommended. npm comes with it.
- Have an internet connection for the first install. Dependencies come from the public npm registry.
- On Windows, type `npm.cmd` wherever this page says `npm`. This avoids the PowerShell rule that blocks scripts.

## 1. Get the starter project

```sh
curl -LO https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip
unzip pawprint-team-starter-sdk-1.2.0.zip
cd team.hello
```

You can also [download the ZIP](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip) in a browser, extract it, and open a terminal in the `team.hello` folder.

## 2. Build and test

```sh
npm ci --ignore-scripts
npm run build
npm test
```

You should now have a file named `team.hello.paw`, and the test summary should show `pass 4` and `fail 0`. The `.paw` file is your plugin, packed into one file.

## 3. Read the code

Open `src/main.tsx`. This is a shorter version of what it does.

```ts
import { definePlugin } from '@pawprint/plugin-sdk';

const root = document.getElementById('root')!;

definePlugin({
  activate(ctx) {
    const status = document.createElement('p');
    status.textContent = 'Panel ready';
    root.append(status);
    ctx.onCommand('hello', () => {
      status.textContent = 'Hello from a command';
    });
  },
  deactivate() {
    root.replaceChildren();
  },
});
```

- `definePlugin` registers the plugin. Call it once.
- `activate` runs when the user opens the panel. It draws the interface.
- `ctx` is how the plugin talks to Desktop. Here it listens for the command `hello`, which is declared in `manifest.json`.
- `deactivate` runs when the panel closes. It cleans up.

## 4. Make a change

> The starter ZIP is older. Tests that you add to it do not run, and one read that times out can stop the panel. Before you start changing it, fix [these points](testing.en.md#differences-in-the-starter-and-older-projects).

1. In `src/main.tsx`, change `Hello from a command` to `Hello, team`.
2. Run the build and the tests again.

   ```sh
   npm run build
   npm test
   ```

3. One test fails, because `testing/starter-panel.test.ts` still expects the old text. Change the text there too, then run `npm test` again. All tests pass.

Always build before testing. That test reads the built package, not your source file.

## 5. Create a plugin with your own ID

The starter always uses the ID `team.hello`. For your own plugin, use the generator in the developer kit. Replace `my.hello` with your own `publisher.name`. For React, replace `dom` with `react`.

```sh
git clone https://github.com/yuipan0611/pawprint-developers.git
cd pawprint-developers
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

You get `my.hello.paw`, and the summary shows `pass 3`. The new folder contains everything it needs, so you can move it anywhere.

## 6. Open it in Desktop

> Needs Pawprint Desktop. These steps were checked against the Desktop source code. They were not run in the app for this edition.

There is no public Desktop installer. See [how to get access](testing.en.md#get-access-to-desktop). The Desktop interface is in Traditional Chinese, so the labels below are shown as they appear on screen.

1. In the plugin list on the right, click `安裝套件` (Install package) and choose your `.paw` file. The list is open by default. Click `外掛` (Plugins) only if you do not see it.
2. Check the ID, version and permissions, then click `確認並啟用` (Confirm and enable).
3. Click `Hello 面板` to open the panel. It shows `Panel ready`.
4. Return to the plugin list and click `打聲招呼` (Say hello). The panel shows the command text.

## Next steps

- [Concepts](concepts.en.md): what runs where, and what the user must approve.
- [Guides](guides.en.md): read Git history, share a card, use React.
- [Troubleshooting](troubleshooting.en.md): if a step above failed.
