# 快速開始

**繁體中文** · [English](quickstart.en.md) · [简体中文](quickstart.zh-CN.md) · [日本語](quickstart.ja.md)

[開發者首頁](../README.md) · 下一篇：[觀念說明](concepts.md)

在自己的電腦上做出一個能用的外掛、跑完測試，再改一次內容。步驟 1 到 5 不需要 Pawprint Desktop。看不懂的詞請查[名詞表](glossary.md)。

## 開始之前

- 安裝 [Node.js](https://nodejs.org/en/download) 22.18 或更新版本，建議用 24。npm 會一起裝好。
- 第一次安裝需要網路，相依套件來自公開的 npm。
- 在 Windows 上，本頁的 `npm` 都改打 `npm.cmd`，可避開 PowerShell 擋下指令檔的規則。

## 1. 取得起始專案

```sh
curl -LO https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip
unzip pawprint-team-starter-sdk-1.2.0.zip
cd team.hello
```

也可以用瀏覽器[下載 ZIP](https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/starters/pawprint-team-starter-sdk-1.2.0.zip)，解壓縮後在 `team.hello` 資料夾開啟終端機。

## 2. 建置並測試

```sh
npm ci --ignore-scripts
npm run build
npm test
```

完成後會多一個 `team.hello.paw`，測試摘要應顯示 `pass 4` 和 `fail 0`。`.paw` 就是打包成單一檔案的外掛。

## 3. 看懂程式

打開 `src/main.tsx`。下面是它的精簡版。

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

- `definePlugin` 登記外掛，只呼叫一次。
- `activate` 在使用者打開面板時執行，負責畫出介面。
- `ctx` 是外掛和 Desktop 溝通的管道。這裡用它接收 `hello` 指令，這個指令宣告在 `manifest.json`。
- `deactivate` 在面板關閉時執行，負責清理。

## 4. 改一個地方

> 起始專案的 ZIP 較舊：你新增的測試不會執行，而且一次讀取逾時就可能停止面板。開始修改前，請先改[這幾處](testing.md#起始專案和舊專案的差異)。

1. 在 `src/main.tsx` 把 `Hello from a command` 改成 `Hello, team`。
2. 重新建置並測試。

   ```sh
   npm run build
   npm test
   ```

3. 會有一項測試失敗，因為 `testing/starter-panel.test.ts` 還在等舊文字。把那裡也改掉，再跑一次 `npm test`，就會全部通過。

每次都要先建置再測試。那項測試讀的是建置後的套件，不是你的原始碼。

## 5. 用自己的 ID 建立外掛

起始專案的 ID 固定是 `team.hello`。要做自己的外掛，請用開發包裡的建立工具。把 `my.hello` 換成自己的 `publisher.name`。要用 React 就把 `dom` 換成 `react`。

```sh
git clone https://github.com/yuipan0611/pawprint-developers.git
cd pawprint-developers
node tools/create.ts dom my.hello
cd my.hello
npm ci --ignore-scripts
npm run build
npm test
```

會產生 `my.hello.paw`，摘要顯示 `pass 3`。新資料夾已包含所需的全部檔案，可以搬到任何位置。

## 6. 在 Desktop 打開

> 需要 Pawprint Desktop。以下步驟已對照 Desktop 原始碼，這一版文件沒有在程式裡實際操作。

目前沒有公開的 Desktop 安裝檔，請看[如何取得](testing.md#取得-desktop)。Desktop 介面是繁體中文，下面的按鈕名稱與畫面相同。

1. 在右側的外掛清單按 `安裝套件`，選擇你的 `.paw` 檔。清單預設是打開的，看不到時才按 `外掛`。
2. 核對 ID、版本和權限，按 `確認並啟用`。
3. 按 `Hello 面板` 打開面板，畫面顯示 `Panel ready`。
4. 回到外掛清單按 `打聲招呼`，面板會顯示指令的文字。

## 接下來

- [觀念說明](concepts.md)：哪些東西在哪裡執行、使用者要同意什麼。
- [操作指南](guides.md)：讀 Git 歷史、分享卡片、使用 React。
- [排錯](troubleshooting.md)：上面有步驟失敗時看這裡。
