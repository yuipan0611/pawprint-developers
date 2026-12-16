import {
  definePlugin,
  type Context,
  type GitRow,
  type HistoryPage,
  type CommitPage,
} from '@pawprint/plugin-sdk';
import { layoutGraph, labelX, ROW_H, rowY, COL_W, TOP } from './graph.ts';
import { graphMarkup } from './draw.ts';

const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const graph = get('#graph'),
  panel = get('#detail'),
  notice = get('#message'),
  list = get('main');
const refs = get<HTMLSelectElement>('#refs'),
  more = get<HTMLButtonElement>('#more');
const locate = get<HTMLButtonElement>('#locate');
const text = (tag: string, value: string, css = '') => {
  const el = document.createElement(tag);
  el.textContent = value;
  el.className = css;
  return el;
};
const short = (ref: string) => ref.replace(/^refs\/(heads|tags|remotes)\//, '');
const date = (row: GitRow) =>
  new Date(row.authoredAt * 1000).toLocaleDateString('zh-TW', { month: 'numeric', day: 'numeric' });
const hints: Record<string, string> = {
  denied: '尚未授權。請在外掛管理中確認工作區與唯讀 Git 權限。',
  no_workspace: '請先在上方選取 Git 資料夾，再重新啟用外掛。',
  empty: '這個 Git 儲存庫尚無提交。建立第一筆提交後再重新整理。',
  not_git: '這不是支援的 Git 根目錄。請選取含有完整 .git 目錄的本機專案。',
  workspace_changed: '資料夾已變更，請重新選取並授權。',
  history_changed: 'Git 歷史已變更，請重新載入最新紀錄。',
  unknown_commit: '找不到此提交，請重新載入歷史。',
  unknown_ref: '找不到此分支，請重新載入所有分支。',
  invalid_cursor: '這一頁已過期，請重新載入。',
  too_large: '目前的歷史或提交超過讀取上限，請縮小範圍。',
  timeout: '讀取逾時，請重試。',
  cancelled: '讀取已取消，請確認目前的工作區和授權。',
};

let ctx: Context,
  workspace = '',
  repo = '',
  page: HistoryPage | undefined;
let generation = 0,
  request = 0;
let highlight: number | undefined, selected: number | undefined;
let loading = false,
  stopped = false;

function dismiss() {
  request++;
  selected = undefined;
  panel.hidden = true;
  panel.replaceChildren();
}
function reset() {
  dismiss();
  page = undefined;
  highlight = undefined;
  get('.pinned').hidden = true;
  list.scrollTop = 0;
  graph.replaceChildren();
  graph.removeAttribute('style');
  more.hidden = true;
  more.textContent = '載入較早的提交';
  locate.disabled = true;
  get('#head').textContent = '';
  get('#head').title = '';
  get('#count').textContent = '';
}
function recoverable(reason: unknown) {
  return reason instanceof Error && ['too_large', 'timeout', 'unavailable'].includes(reason.message)
    ? (hints[reason.message] ?? '暫時無法讀取本機 Git，請重試。')
    : null;
}
function failed(reason: unknown) {
  generation++;
  reset();
  loading = false;
  refs.replaceChildren(new Option('所有分支', ''));
  refs.disabled = true;
  notice.hidden = false;
  const code = reason instanceof Error ? reason.message : 'unavailable';
  notice.textContent = hints[code] ?? '無法讀取本機 Git。請檢查 Git 安裝及資料夾權限。';
  const retry = text('button', '重新載入');
  retry.onclick = () => void refresh();
  notice.append(retry);
}
function render() {
  if (!page) return;
  const { rows, head, branch, refs: allRefs } = page;
  const bySha = new Map<string, string[]>();
  for (const ref of allRefs) bySha.set(ref.sha, [...(bySha.get(ref.sha) ?? []), ref.name]);
  const commits = rows.map((r) => ({
    hash: r.sha,
    parents: r.parents,
    refs: [...(r.sha === head ? ['HEAD'] : []), ...(bySha.get(r.sha) ?? [])],
  }));
  const layout = layoutGraph(commits, { repo });
  const active = layout.paths.find((p) => p.index === highlight);
  get('.pinned').hidden = !active;
  get('#highlight').textContent = active ? '已標示 · ' + (active.name ?? '合併路徑') : '';
  const headLine = get('#head');
  headLine.textContent = head
    ? 'HEAD · ' + (branch ? short(branch) : '分離') + ' · ' + head.slice(0, 7)
    : 'HEAD 尚未建立';
  headLine.title = head ?? '';
  get('#count').textContent = rows.length + ' 筆提交';
  locate.disabled = !head;
  const scroll = list.scrollTop;
  const height = TOP + ROW_H * rows.length;
  const chart = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  chart.setAttribute('height', String(height));
  chart.setAttribute('width', String(layout.columns * COL_W + 16));
  // Only geometry and palette constants. Git-provided strings are inserted as text.
  chart.innerHTML = graphMarkup(layout, { path: highlight, row: selected, dense: layout.columns > 6 });
  for (const paw of chart.querySelectorAll<SVGGElement>('.paw')) {
    const index = Number(paw.dataset.path);
    const path = layout.paths.find((p) => p.index === index)!;
    paw.setAttribute('role', 'button');
    paw.setAttribute('tabindex', '0');
    paw.setAttribute('aria-label', '標示分支 ' + (path.name ?? '合併路徑'));
    paw.setAttribute('aria-pressed', String(highlight === index));
    const toggle = () => {
      highlight = highlight === index ? undefined : index;
      render();
      graph.querySelector<SVGGElement>('.paw[data-path="' + index + '"]')?.focus({ preventScroll: true });
    };
    paw.onclick = toggle;
    paw.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    };
  }
  for (const dot of chart.querySelectorAll<SVGCircleElement>('.dot')) {
    dot.onclick = () => void pick(Number(dot.dataset.row));
  }
  graph.style.height = height + 'px';
  graph.style.minWidth = layout.columns * COL_W + 213 + 'px';
  const content = document.createDocumentFragment();
  content.append(chart);
  rows.forEach((row, index) => {
    const label = document.createElement('button');
    label.className = 'commit';
    label.dataset.sha = row.sha;
    label.title = row.subject + ' · ' + row.sha;
    label.setAttribute('aria-pressed', String(selected === index));
    label.style.top = rowY(index) - ROW_H / 2 + 'px';
    label.style.left = labelX(layout, index) + 'px';
    label.style.height = ROW_H - 2 + 'px';
    if (highlight !== undefined && layout.cells[index].path !== highlight) label.classList.add('dim');
    label.append(text('span', row.subject || '（無標題）', 'subject'));
    const meta = text('span', '', 'meta');
    const names = bySha.get(row.sha) ?? [];
    const tag = names.find((name) => name.startsWith('refs/tags/'));
    const local =
      names.find((name) => name.startsWith('refs/heads/')) ??
      names.find((name) => name.startsWith('refs/remotes/'));
    if (tag) meta.append(text('span', short(tag), 'tag'));
    if (local) meta.append(text('span', short(local), 'branch'));
    meta.append(text('code', row.sha.slice(0, 7)), text('span', row.author), text('span', date(row)));
    meta.title = names.map(short).join(' · ');
    label.append(meta);
    label.onclick = () => void pick(index);
    content.append(label);
  });
  const focused = graph.contains(document.activeElement)
    ? (document.activeElement as HTMLElement).dataset.sha
    : null;
  graph.replaceChildren(content);
  if (focused)
    graph
      .querySelector<HTMLButtonElement>('.commit[data-sha="' + focused + '"]')
      ?.focus({ preventScroll: true });
  more.hidden = !page.next;
  more.disabled = loading;
  list.scrollTop = scroll;
}

function options(data: HistoryPage, ref: string | null) {
  refs.replaceChildren(new Option('所有分支', ''));
  for (const [prefix, name] of [
    ['heads', '本機分支'],
    ['remotes', '遠端追蹤分支'],
    ['tags', '標籤'],
  ]) {
    const group = document.createElement('optgroup');
    group.label = name;
    for (const entry of data.refs) {
      if (entry.name.startsWith('refs/' + prefix + '/'))
        group.append(new Option(short(entry.name), entry.name));
    }
    if (group.children.length) refs.append(group);
  }
  refs.value = ref ?? '';
  refs.disabled = false;
}
async function refresh(ref: string | null = null) {
  const ticket = ++generation;
  loading = true;
  reset();
  get('#repo').textContent = '';
  get('#scope').textContent = '';
  if (!ref) refs.replaceChildren(new Option('所有分支', ''));
  refs.disabled = true;
  notice.hidden = false;
  notice.textContent = '正在讀取本機歷史…';
  try {
    const current = await ctx.workspace();
    if (ticket !== generation || stopped) return;
    get('#scope').textContent = current.name;
    if (!current.git) throw Error('denied');
    workspace = current.git.workspace;
    repo = current.git.label;
    get('#repo').textContent = repo;
    const data = await ctx.git.history(workspace, ref, null, 50);
    if (ticket !== generation || stopped) return;
    page = data;
    options(data, ref);
    loading = false;
    notice.hidden = true;
    render();
  } catch (e) {
    if (!stopped && ticket === generation) failed(e);
  }
}
async function loadMore() {
  const prior = page,
    ticket = generation;
  if (loading || !prior?.next) return;
  loading = true;
  more.disabled = true;
  notice.hidden = true;
  more.textContent = '載入較早的提交';
  try {
    const next = await ctx.git.history(workspace, refs.value || null, prior.next, 50);
    if (stopped || ticket !== generation) return;
    if (next.version !== prior.version) throw Error('history_changed');
    page = { ...next, rows: prior.rows.concat(next.rows) };
    loading = false;
    render();
  } catch (e) {
    if (stopped || ticket !== generation) return;
    const message = recoverable(e);
    if (!message) return failed(e);
    loading = false;
    more.disabled = false;
    more.textContent = message + ' 再試一次';
  }
}
function detailTitle(row: GitRow) {
  const title = text('div', '', 'detail-title');
  const close = text('button', '×');
  close.setAttribute('aria-label', '關閉詳情');
  close.onclick = () => {
    dismiss();
    render();
    graph
      .querySelector<HTMLButtonElement>('.commit[data-sha="' + row.sha + '"]')
      ?.focus({ preventScroll: true });
  };
  title.append(text('h2', '提交詳情'), text('code', row.sha.slice(0, 10)), close);
  return title;
}
function details(row: GitRow, data: CommitPage) {
  const title = detailTitle(row);
  const info = document.createElement('details');
  info.append(text('summary', '完整 SHA 與父提交（' + data.parents.length + '）'), text('code', row.sha));
  for (const [i, parent] of data.parents.entries()) {
    const line = text('p', '父提交 ' + (i + 1), 'parent');
    line.append(text('code', parent));
    info.append(line);
  }
  const heading = data.parents.length > 1 ? '相對第一個父提交' : '變更檔案';
  panel.replaceChildren(
    title,
    text('pre', data.message),
    text('p', row.author + ' · ' + new Date(row.authoredAt * 1000).toLocaleString('zh-TW'), 'who'),
    info,
    text('h3', heading + ' · ' + data.files.length),
  );
  for (const file of data.files) {
    const line = text('div', '', 'file');
    const status = text('b', file.status);
    status.dataset.mode = file.status;
    line.append(status, text('span', file.path));
    panel.append(line);
  }
  panel.scrollTop = 0;
}
async function pick(index: number) {
  if (!page) return;
  const row = page.rows[index],
    version = page.version;
  const ticket = ++request;
  selected = index;
  panel.hidden = false;
  panel.textContent = '正在讀取提交…';
  render();
  try {
    const result = await ctx.git.commit(workspace, version, row.sha);
    if (ticket !== request || stopped) return;
    if (result.sha !== row.sha || result.version !== version) throw Error('history_changed');
    const seen = new Set<string>();
    while (result.next) {
      if (seen.has(result.next)) throw Error('invalid_cursor');
      seen.add(result.next);
      const next = await ctx.git.commit(workspace, version, row.sha, result.next);
      if (ticket !== request || stopped) return;
      if (next.sha !== row.sha || next.version !== version) throw Error('history_changed');
      result.message += next.message;
      result.files.push(...next.files);
      result.next = next.next;
    }
    details(row, result);
    graph.querySelector('.commit[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
  } catch (e) {
    if (ticket !== request || stopped) return;
    const message = recoverable(e);
    if (!message) return failed(e);
    const retry = text('button', '再試一次');
    retry.onclick = () => void pick(index);
    panel.replaceChildren(detailTitle(row), text('p', message), retry);
    panel.scrollTop = 0;
  }
}
definePlugin({
  activate(context) {
    ctx = context;
    refs.onchange = () => void refresh(refs.value || null);
    get('#refresh').onclick = () => void refresh(refs.value || null);
    more.onclick = () => void loadMore();
    get('#unpin').onclick = () => {
      highlight = undefined;
      render();
    };
    locate.onclick = async () => {
      if (!page?.head) return;
      if (!page.rows.some((r) => r.sha === page!.head)) {
        if (!page.branch && refs.value === '') {
          notice.textContent = 'HEAD 不在已載入的歷史中，請載入較早的提交。';
          notice.hidden = false;
          list.scrollTop = 0;
          return;
        }
        await refresh(page.branch);
      }
      graph.querySelector('[data-sha="' + page?.head + '"]')?.scrollIntoView({ block: 'center' });
    };
    ctx.onCommand('gitgraph.open', () => {
      if (!loading) void refresh();
    });
    ctx.onWorkspaceChanged(() => refresh());
    void refresh();
  },
  deactivate() {
    stopped = true;
    generation++;
    reset();
    document.body.replaceChildren();
  },
});
