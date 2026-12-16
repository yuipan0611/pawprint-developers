import { definePlugin } from '@pawprint/plugin-sdk';

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
definePlugin({
  activate(ctx) {
    let ticket = '';
    const title = get<HTMLInputElement>('title');
    const editor = get('editor'),
      rows = get('rows'),
      status = get('status');
    const load = get<HTMLButtonElement>('load'),
      add = get<HTMLButtonElement>('add');
    const offer = get<HTMLButtonElement>('offer');
    const refresh = () => {
      const total = rows.childElementCount;
      get('count').textContent = rows.querySelectorAll('input:checked').length + ' / ' + total + ' 完成';
      add.disabled = total >= 12;
    };
    const append = (line: string) => {
      const row = document.createElement('div');
      row.className = 'row';
      const done = document.createElement('input');
      done.type = 'checkbox';
      done.setAttribute('aria-label', '完成任務');
      done.checked = line.startsWith('☑ ');
      done.onchange = refresh;
      const name = document.createElement('input');
      name.type = 'text';
      name.setAttribute('aria-label', '任務文字');
      name.maxLength = 158;
      name.value = line.replace(/^[☐☑] /, '');
      const remove = document.createElement('button');
      remove.setAttribute('aria-label', '移除任務');
      remove.textContent = '×';
      remove.onclick = () => {
        row.remove();
        refresh();
      };
      row.append(done, name, remove);
      rows.append(row);
      refresh();
    };
    add.onclick = () => append('');
    load.onclick = async () => {
      load.disabled = true;
      ticket = '';
      editor.hidden = true;
      title.value = '';
      rows.replaceChildren();
      status.textContent = '讀取中…';
      try {
        const selection = await ctx.selection.read();
        const data =
          selection.kind === 'note'
            ? {
                title: '任務清單',
                lines: selection.text
                  .split(/\r?\n/)
                  .map((s) => s.trim())
                  .filter(Boolean),
              }
            : selection.payload;
        if (data.lines.length > 12 || data.lines.some((s) => s.replace(/^[☐☑] /, '').length > 158)) {
          status.textContent = '最多 12 項，每項最多 158 個字元。請先縮短原文。';
          return;
        }
        ticket = selection.ticket;
        title.value = data.title;
        data.lines.forEach(append);
        editor.hidden = false;
        status.textContent = '已讀取版本 ' + selection.version + '，目前只有你能看到草稿。';
      } catch {
        status.textContent = '請重新選取卡片並允許讀取。';
      } finally {
        load.disabled = false;
      }
    };
    offer.onclick = async () => {
      if (!ticket) return;
      const lines = Array.from(rows.children, (row) => {
        const [done, text] = row.querySelectorAll('input');
        return (done.checked ? '☑ ' : '☐ ') + text.value.trim();
      });
      if (!title.value.trim() || !lines.length || lines.some((s) => s.length <= 2)) {
        status.textContent = '請填寫清單名稱和每一項任務。';
        return;
      }
      offer.disabled = true;
      try {
        await ctx.card.propose(ticket, { title: title.value.trim(), lines });
        status.textContent = '請核對左側預覽，確認後才會分享。';
      } catch {
        status.textContent = '請確認單行純文字格式、授權及是否有待確認的草稿。';
      } finally {
        offer.disabled = false;
      }
    };
  },
  deactivate() {
    document.body.replaceChildren();
  },
});
