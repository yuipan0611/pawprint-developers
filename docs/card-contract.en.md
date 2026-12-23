# Team card contract

[繁體中文](card-contract.md) · **English** · [简体中文](card-contract.zh-CN.md) · [日本語](card-contract.ja.md)

[Developer home](../README.en.md) · [How sharing works](concepts.en.md#team-card-flow) · [Guide: share a text card](guides.en.md#share-a-text-card-with-the-team) · [API reference](api-reference.en.md#ctxselectionread)

These are the exact rules for reading a team card and proposing a new one. They apply to Host API 1.2.0 and to team services that support text cards, known as `cardApi: 1`.

## Which cards can be read

The user picks one card at a time. Desktop offers only these:

- Sticky notes that are not blank and take at most 8,000 bytes as a JSON string.
- Plugin cards made by your plugin ID, with `schemaVersion` 1 and valid text.

The plugin does not receive the card ID, position, author, editing time or any other card on the board. It cannot see which team or board is open.

## Life of a ticket

`ctx.selection.read()` returns a ticket. `ctx.card.propose()` needs that ticket. You may call `read` many times while the approval is valid. The ticket stays the same.

| Event | What happens |
|---|---|
| The user allows a card | A new ticket is created |
| `propose` succeeds | One draft waits in the main window. Another `propose` gives `failed`. |
| The user cancels or confirms | The selection, the draft and the ticket are cleared |
| The source card changes | `read` gives `failed`. A draft can still be created, but confirming it is refused. |
| The panel is hidden or stopped, or the user signs out, disconnects or switches workspace | The approval ends and the draft is dropped |

After any of the last three, the user must choose and allow a card again. The plugin gets no message about it. A later `read` simply gives `failed` or `denied`.

A ticket is not a card ID. Do not store it, and do not use it to recognise a card.

## What a confirmed draft does

| Source card | Result |
|---|---|
| Sticky note | A new plugin card is added. The note stays. |
| Your own plugin card | The same card is updated and keeps its position |

Confirming two drafts from the same note creates two cards. To continue earlier work, the user must choose the plugin card and not the note.

If the connection breaks while the user confirms, the result is unknown. Desktop then offers `重試同一筆` (Retry the same one), which cannot create a duplicate, and `停止重試` (Stop retrying). Do not send a new draft to solve this. Ask the user to check the board first.

## Text rules

A payload is an object with exactly two fields, `title` and `lines`.

| Field | Rule |
|---|---|
| `title` | 1 to 80 characters |
| `lines` | 1 to 12 strings, each 1 to 160 characters |

Every string must also follow these rules:

- No spaces at the start or end, and no line breaks or tabs.
- No `<` or `>`.
- No `//`, and none of `http:`, `https:`, `data:`, `javascript:` or `file:` as a separate word, in upper or lower case. A plain `example.com` is allowed.
- No invisible control or formatting characters. The joiner inside combined emoji, U+200D, is allowed.
- Complete Unicode text, so do not cut an emoji in half.

Length is JavaScript `length`. One emoji counts as 2 or more.

Check text with `isCardPayload()` from [card-payload.ts](../testing/card-payload.ts) before you propose. `noteLines()` in the same file splits a note into clean lines. A note may be longer than a card allows, so be ready to let the user shorten it.

## On the web board

- The card appears as static text: the title, then each line. No plugin code runs there.
- Every team member can read and move the card, with or without the plugin.
- The content can be edited only in Desktop, through your plugin.
- The person who first created a card can withdraw it with `撤回外掛卡片` (Withdraw plugin card), if the team service supports this. A person who only updated it cannot. Lines connected to the card are removed too. This cannot be undone. The original note stays.

## Changing your format later

`payload` has no place for extra data, and `schemaVersion` cannot be changed. If your plugin needs structure, write it as readable text. The [task list example](../examples/field-tasks/README.en.md) starts each line with `☐` or `☑`. Newer versions of your plugin must be able to read cards written by older ones.
