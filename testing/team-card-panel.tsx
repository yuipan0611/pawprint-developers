// Copy to src/main.tsx in a generated project. Only public SDK calls are used.
import { definePlugin, type Selection } from '@pawprint/plugin-sdk';
import { isCardPayload, noteLines } from '../testing/card-payload';

const root = document.getElementById('root')!;

definePlugin({
  activate(ctx) {
    const read = document.createElement('button');
    read.textContent = 'Load authorized card (replace draft)';
    const title = document.createElement('input');
    title.setAttribute('aria-label', 'Card title');
    const body = document.createElement('textarea');
    body.setAttribute('aria-label', 'Card lines');
    body.rows = 8;
    const propose = document.createElement('button');
    propose.textContent = 'Send draft for preview';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    root.style.cssText = 'display:grid;gap:12px;padding:12px;font:15px system-ui';
    root.append(read, title, body, propose, status);
    let selected: Selection | undefined;
    let busy = false;
    const hasAccess = () => ctx.has('selection.read') && ctx.has('card.propose');
    const refresh = () => {
      read.disabled = busy || !hasAccess();
      propose.disabled = busy || !hasAccess() || !selected;
    };
    status.textContent = hasAccess() ? 'Authorize one card in Desktop first.' : 'Required permission is missing.';
    refresh();

    read.onclick = async () => {
      busy = true;
      selected = undefined;
      refresh();
      try {
        const card = await ctx.selection.read();
        title.value = card.kind === 'note' ? 'Tasks' : card.payload.title;
        body.value = card.kind === 'note' ? card.text : card.payload.lines.join('\n');
        selected = card;
        status.textContent = 'Review the draft before sending it for preview.';
      } catch {
        status.textContent = 'Selection unavailable. Your draft is retained. Check the main window and authorize a card.';
      } finally {
        busy = false;
        refresh();
      }
    };

    propose.onclick = async () => {
      const source = selected;
      if (!source) return;
      const payload = { title: title.value.trim(), lines: noteLines(body.value) };
      if (!isCardPayload(payload)) {
        status.textContent = 'Edit the title or lines to fit the text-card format. No text was discarded.';
        return;
      }
      busy = true;
      refresh();
      try {
        const latest = await ctx.selection.read();
        if (JSON.stringify(latest) !== JSON.stringify(source)) {
          status.textContent = 'Selection changed. Review the main window and load a newly authorized card deliberately.';
          return;
        }
        await ctx.card.propose(source.ticket, payload);
        status.textContent = 'Draft pending. Confirm or cancel in Desktop, then check the board. Your draft is retained.';
      } catch {
        status.textContent = 'Preview result unavailable. Check the main window before retrying. Your draft is retained.';
      } finally {
        selected = undefined;
        busy = false;
        refresh();
      }
    };
  },
  deactivate() { root.replaceChildren(); },
});
