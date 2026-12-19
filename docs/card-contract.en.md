# Team text-card contract · Host API 1.2.0

[繁體中文](card-contract.md) · **English** · [简体中文](card-contract.zh-CN.md) · [日本語](card-contract.ja.md)

[Developer home](../README.en.md) · [SDK guide](sdk-guide.en.md) · [Author tools](author-tooling.en.md)

This contract covers SDK 1.2.0 and a team's main board supporting `cardApi: 1`. Authors can design a plugin using the public types and behaviors below. The user confirms every publication in the Desktop main window.

## Authorization and source

Declare `hostApi: "^1.2.0"` with required permissions `selection.read` and `card.propose`. `ctx.has()` reports capabilities granted at activation. Individual requests can still fail due to revocation, workspace changes or service state. The user signs in to the separate team window, chooses “讀取團隊卡片” (read team cards), selects one card and clicks “允許讀取這張卡” (allow this card).

```ts
type Selection = { ticket: string; version: number } & (
  | { kind: 'note'; text: string }
  | { kind: 'plugin-card'; schemaVersion: 1; payload: CardPayload }
);
type CardPayload = { title: string; lines: string[] };
```

- `ctx.selection.read()` returns only the authorized card. Notes may contain line breaks, must be nonblank, and `JSON.stringify(text)` must fit within 8,000 UTF-8 bytes. A valid note may be too long or unsuitable for one payload line.
- `plugin-card` is available only for the same plugin ID, `schemaVersion: 1`, valid text payload, and an absent preview or a preview matching the derived text. Other plugins, unknown schemas and incompatible cards are excluded from the choices.
- `version` is the source card version, which can change after moving a card. `ticket` is an opaque token for this authorization. No card ID is exposed. Tickets from different authorizations, identical text or identical versions cannot establish card identity. Re-reading the same valid authorization yields the same ticket. Keep tokens transient and scoped to the active panel.
- `schemaVersion: 1` identifies the host's text-card format. The plugin manifest's `version` is independent. Plugins cannot choose a new schema or add hidden fields. Older clients may display a static preview of an unknown schema.

## Proposals and ticket lifecycle

`ctx.card.propose(ticket, payload)` returns `Promise<{status: 'pending'}>`. Success indicates a draft awaiting approval in the main window. SDK 1.2 has no publication-result event, result promise, draft query or programmatic cancel/confirm API.

| Situation | Behavior in 1.2.0 and author handling |
|---|---|
| Newly authorized card | A fresh ticket is issued. Multiple reads are allowed while valid. Each read rechecks source version and account. |
| One draft pending | Only one draft per panel. Another proposal fails and cannot replace the existing draft. Retain edits and direct the user to confirm or cancel in the main window. |
| Cancellation or successful confirmation | The host clears the selection, draft and ticket. Before retrying, the user must read, select and authorize again. The plugin receives no confirmation or cancellation outcome. |
| Source, account or permission changes at confirmation | The host rejects the write and clears the selection. The main window prompts a fresh read and preview. No dedicated conflict code is sent to the plugin. |
| Unknown outcome at confirmation | The host retains the reviewed operation for retry in the main window. Ask the user to inspect the board or retry that original operation. Avoid a new proposal. Cancelling an uncertain result may leave an already published card. |
| Reset, re-read/reselection, sign-out/account change, disconnect, close, disable or workspace change | The selection expires or fails authorization checks. Obtain new authorization. Tickets cannot be used across workspaces or activations. |
| Request rejected or timed out | Failure alone does not establish ticket consumption or absence of a draft. There is no public fixed ticket TTL. Check the main window, retain edits, and re-authorize when appropriate. |

A note proposal preserves the note and **creates a new card**. A proposal from the same plugin's compatible card updates that card in place. Confirming two new proposals from the same note can create two cards.

Before proposing, read again and compare ticket, version and content within the same authorization. If any differs, stop and have the user reselect and review the draft. Equal content alone cannot identify a card. The source may become stale before `propose()` builds its preview. The server rechecks the version inside the write transaction on user confirmation. `pending` therefore establishes neither publication nor source freshness. Show “Draft sent for preview. Confirm sharing in the main window” until the user verifies the outcome.

## Promise errors

The SDK rejects promises with `Error.message`. Handle unknown strings and non-Error exceptions. These are Host API 1.2's general codes. There is no dedicated team-card error enum.

| Code | When it occurs |
|---|---|
| `denied` | Capability missing or the channel disallows the request. |
| `invalid` | Bad parameter or payload shape, message limit exceeded, or reply fails validation. |
| `failed` | Host operation failed, e.g. no valid selection, changed source, wrong ticket, pending draft or team read failure. This code cannot identify which cause occurred. |
| `timeout` | Host operation timed out (about 2.5 seconds per bridge call in the preview). Outcome may be unknown. |
| `cancelled` | Activation expired, revoked or aborted, or SDK received no valid reply. Main-window cancellation of a share does not send this code to the plugin. |
| `busy` | Over eight concurrent requests or a duplicate request. Wait for existing work and avoid blind retries. |
| `version` | Protocol mismatch. Check Desktop and SDK compatibility. |

General requests and card replies each have a 16 KiB limit (JSON UTF-8). Preserve edits, show a neutral recovery message, and ask the user to check the main window before retrying. Named Git errors are defined by SDK `GitError`. Team-card `failed` is not Git's `history_changed`.

## Text format and validation

`CardPayload` must be a JSON object containing exactly `title` and `lines`. Title is 1–80 UTF-16 units, followed by 1–12 lines of 1–160 UTF-16 units each. Strings must be nonempty, well-formed Unicode and already trimmed. The host rejects invalid text. Emoji can occupy two or more units. Use JavaScript `length`. The host derives the visible preview with `[title, ...lines].join('\n')`.

Each field rejects Unicode controls `Cc`, line/paragraph separators `Zl`/`Zp`, format controls `Cf` except U+200D zero-width joiner, `<`, `>`, case-insensitive `\b(?:https?|data|javascript|file):`, and any `//`. For example, `https:example`, `file:`, `//`, line breaks and tabs are rejected. A bare `example.com` passes this rule. This is a text rule, not a URL detection service. Keep private URLs out of shared text.

The [public validation helper](../testing/card-payload.ts) exports `isCardPayload()` for preflight and `noteLines(text)` to split CRLF, LF, CR and Unicode line/paragraph separators, trim and remove blank lines. Retain the original text and draft. If conversion exceeds the format, let the user edit it without silent truncation or discarded overflow. Render using `textContent` or ordinary React text nodes.

## Author acceptance

Use the [author tools and acceptance workflow](author-tooling.en.md) to cover missing authorization, distinct card grants, blank/oversized/multiline input, cancellation and reauthorization, stale versions, timeout and uncertain outcome, repeat note proposals, updating a compatible card, and movement/reopen on a client without the plugin. The mock verifies SDK responses and author-side handling. Real publication, permission UI and collaboration require compatible Desktop, a team service and two test members.
