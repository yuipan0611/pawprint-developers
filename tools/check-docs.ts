// Checks that the public documentation matches the SDK and stays the same in four languages.
//   node tools/check-docs.ts                 links, translations, API coverage, private data
//   node tools/check-docs.ts <dom> [<react>] also runs manifest rules and type-checks the samples,
//                                            using generated projects with installed dependencies
import { strict as assert } from 'node:assert';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const languages = ['', '.en', '.zh-CN', '.ja'];
const repository = 'https://github.com/yuipan0611/pawprint-developers/';
const raw = 'https://raw.githubusercontent.com/yuipan0611/pawprint-developers/main/';
const read = (file: string) => readFileSync(join(root, file), 'utf8').replaceAll('\r\n', '\n');
const squash = (text: string) => text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/\s+/g, '').replace(/,(?=[)}\]])/g, '');

function walk(dir = ''): string[] {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    if (['node_modules', '.git', 'dist'].includes(entry.name)) return [];
    const file = dir ? dir + '/' + entry.name : entry.name;
    return entry.isDirectory() ? walk(file) : [file];
  });
}

interface Fence { info: string; code: string; line: number; section: number }
interface Section { level: number; codes: string[]; numbers: string[]; links: string[]; rows: number }
interface Page { fences: Fence[]; anchors: Set<string>; links: { target: string; line: number }[]; sections: Section[] }

const slug = (heading: string) => heading.replace(/`/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replaceAll(' ', '-');

function parse(text: string): Page {
  const page: Page = { fences: [], anchors: new Set(), links: [], sections: [{ level: 0, codes: [], numbers: [], links: [], rows: 0 }] };
  let fence: Fence | undefined;
  for (const [index, line] of text.split('\n').entries()) {
    const mark = /^\s*```(.*)$/.exec(line);
    if (mark) {
      if (fence) { page.fences.push(fence); fence = undefined; }
      else fence = { info: mark[1].trim(), code: '', line: index + 1, section: page.sections.length };
      continue;
    }
    if (fence) { fence.code += line.trimStart() === '' ? '\n' : line + '\n'; continue; }
    const heading = /^(#{1,6}) (.+)$/.exec(line);
    if (heading) {
      const base = slug(heading[2]);
      let anchor = base;
      for (let n = 1; page.anchors.has(anchor); n++) anchor = base + '-' + n;
      page.anchors.add(anchor);
      page.sections.push({ level: heading[1].length, codes: [], numbers: [], links: [], rows: 0 });
    }
    for (const [, id] of line.matchAll(/<a id="([^"]+)"/g)) page.anchors.add(id);
    const section = page.sections.at(-1)!;
    const plain = line.replace(/`([^`]+)`/g, (_, code) => { section.codes.push(code); return ' '; });
    for (const [, target] of plain.matchAll(/\]\(([^)\s]+)\)/g)) {
      page.links.push({ target, line: index + 1 });
      section.links.push(target);
    }
    const words = plain.replace(/\]\([^)]*\)/g, ']').replace(/^\s*\d+\. /, '').replace(/(\d),(?=\d{3})/g, '$1');
    section.numbers.push(...[...words.matchAll(/\d+(?:\.\d+)*/g)].map((m) => m[0]).filter((n) => n.length > 1));
    if (line.startsWith('|')) section.rows++;
  }
  assert(!fence, 'Unclosed code fence');
  return page;
}

const files = walk();
const pages = new Map(files.filter((f) => f.endsWith('.md') || f === 'llms.txt').map((f) => [f, parse(read(f))]));
const problems: string[] = [];
const problem = (text: string) => problems.push(text);

function checkLinks() {
  let count = 0;
  for (const [file, page] of pages) {
    // Also covers download commands, which are not links.
    for (const [, zip] of read(file).matchAll(/\/(starters\/[\w.-]+\.zip)/g)) {
      if (!existsSync(join(root, zip))) problem(`${file}: missing file ${zip}`);
    }
    for (const { target, line } of page.links) {
      let path = target;
      if (path.startsWith(raw)) path = '/' + path.slice(raw.length);
      else if (path.startsWith(repository + 'blob/main/')) path = '/' + path.slice((repository + 'blob/main/').length);
      else if (/^[a-z]+:/i.test(path)) continue;
      count++;
      const [name, anchor] = path.split('#');
      const local = name === '' ? file : relative(root, name.startsWith('/') ? join(root, name) : resolve(root, dirname(file), name)).replaceAll('\\', '/');
      if (!existsSync(join(root, local))) problem(`${file}:${line} broken link ${target}`);
      else if (anchor && !pages.get(local)?.anchors.has(decodeURIComponent(anchor))) problem(`${file}:${line} missing anchor ${target}`);
      const own = languages.slice(1).find((l) => file.endsWith(l + '.md')) ?? '';
      const translated = /\.md$/.test(local) && existsSync(join(root, local.replace(/(\.en|\.zh-CN|\.ja)?\.md$/, own + '.md')));
      const switcher = page.sections[1]?.links.includes(target) && line < 6;
      if (!switcher && file.endsWith('.md') && !/^(AGENTS|\.github)/.test(file) && translated && !local.endsWith(own + '.md')) problem(`${file}:${line} links to another language: ${target}`);
      if (own === '' && !switcher && file.endsWith('.md') && !/^(AGENTS|\.github)/.test(file) && /\.(en|zh-CN|ja)\.md$/.test(local)) problem(`${file}:${line} links to another language: ${target}`);
    }
  }
  return count;
}

const neutral = (link: string) => link.replace(/#.*$/, '').replace(/(\.en|\.zh-CN|\.ja)?\.md$/, '.md');
function checkTranslations() {
  let count = 0;
  for (const file of pages.keys()) {
    if (!file.endsWith('.md') || /\.(en|zh-CN|ja)\.md$/.test(file) || /^(AGENTS\.md|\.github)/.test(file)) continue;
    count++;
    const source = pages.get(file)!;
    for (const language of languages.slice(1)) {
      const name = file.replace(/\.md$/, language + '.md');
      const other = pages.get(name);
      if (!other) { problem(`Missing translation ${name}`); continue; }
      const outline = (p: Page) => p.sections.map((s) => s.level).join();
      if (outline(source) !== outline(other)) { problem(`${name}: headings differ from ${file}`); continue; }
      const code = (p: Page) => JSON.stringify(p.fences.map((f) => f.info === 'mermaid' ? [f.info, f.code.split('\n').length] : [f.info, f.code]));
      if (code(source) !== code(other)) problem(`${name}: code blocks differ from ${file}`);
      for (const [i, section] of source.sections.entries()) {
        const twin = other.sections[i];
        const same = (label: string, a: string[], b: string[]) => {
          const left = a.toSorted(), right = b.toSorted();
          if (left.join('\n') !== right.join('\n')) {
            const only = (x: string[], y: string[]) => x.filter((v) => x.filter((w) => w === v).length !== y.filter((w) => w === v).length);
            problem(`${name}: section ${i} has different ${label}: ${JSON.stringify([...new Set(only(left, right))])} vs ${JSON.stringify([...new Set(only(right, left))])}`);
          }
        };
        same('inline code', section.codes, twin.codes);
        same('numbers', section.numbers, twin.numbers);
        same('links', section.links.map(neutral), twin.links.map(neutral));
        if (section.rows !== twin.rows) problem(`${name}: section ${i} has ${twin.rows} table rows instead of ${section.rows}`);
      }
    }
  }
  return count;
}

const firstCells = (file: string) => new Set([...read(file).matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]));
function checkApi() {
  const names = ['base.ts', 'git.ts', 'index.ts'];
  for (const name of names) {
    const packed = execFileSync('tar', ['-xzOf', join(root, 'sdk/pawprint-plugin-sdk-1.2.0.tgz'), 'package/' + name], { encoding: 'utf8' });
    if (packed.replaceAll('\r\n', '\n') !== read('sdk/types/' + name)) problem(`sdk/types/${name} differs from the SDK archive`);
  }
  const source = names.map((n) => read('sdk/types/' + n)).join('\n');
  const signatures = pages.get('docs/api-reference.md')!.fences.filter((f) => f.info === 'ts signature');
  const documented = squash(signatures.map((f) => f.code).join('\n'));
  const squashed = squash(source);
  // Nothing invented: every documented declaration exists in the SDK.
  for (const { code, line } of signatures) {
    for (const part of code.split(/\n\n+/)) {
      if (!squashed.includes(squash(part))) problem(`docs/api-reference.md:${line} signature is not in the SDK: ${part.trim().split('\n')[0]}`);
    }
  }
  // Nothing missing: every exported declaration, or each of its members, is documented.
  let count = 0;
  const declarations = source.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/^export (?:async )?(interface|type|function) (\w+)[\s\S]*?(?=^(?:export|interface|type|import)\b|$(?![\s\S]))/gm);
  for (const [text, kind, name] of declarations) {
    count++;
    if (kind === 'function') {
      if (!documented.includes(squash(text.slice(0, text.indexOf(')') + 1)))) problem(`API reference misses function ${name}`);
      continue;
    }
    if (documented.includes(squash(text))) continue;
    const members = text.slice(text.indexOf('{') + 1, text.lastIndexOf('}')).split(/;\n/).map(squash).filter(Boolean);
    for (const member of members) if (!documented.includes(member)) problem(`API reference misses ${name}: ${member}`);
  }
  const union = (text: string, name: string) => [...new RegExp(`export type ${name} =([^;]+);`).exec(text)![1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
  const codes = new Set([...union(source, 'GitError'), ...union(read('testing/mock-host.ts'), 'HostError')]);
  const listed = [...firstCells('docs/errors-and-limits.md')];
  for (const code of codes) if (!listed.includes(code)) problem(`Error code ${code} is not documented`);
  const permissions = [...read('tools/check-author.ts').matchAll(/\['([a-z.]+)', \[(\d), (\d), (\d)\]\]/g)];
  for (const [, key, ...version] of permissions) {
    if (!read('docs/permissions.md').includes(`| \`${key}\` | ${version.join('.')} |`)) problem(`Permission ${key} is not documented with Host API ${version.join('.')}`);
  }
  for (const key of firstCells('docs/permissions.md')) {
    if (/^[a-z]+(\.[a-z]+)+$/.test(key) && !permissions.some((p) => p[1] === key)) problem(`Unknown permission in the documentation: ${key}`);
  }
  return `${count} exported declarations, ${codes.size} error codes, ${permissions.length} permissions`;
}

function checkPrivateData() {
  const text = files.filter((f) => /\.(md|txt|ts|tsx|json|yml|html)$/.test(f) && !f.endsWith('package-lock.json'));
  for (const file of text) {
    const content = read(file);
    for (const [found] of content.matchAll(/(?:\/Users\/|\/home\/|C:\\Users\\)[\w.-]+/g)) problem(`${file}: local path ${found}`);
    for (const [found] of content.matchAll(/[\w.+-]+@[\w-]+\.[a-z]{2,}(?:\.[a-z]+)*/gi)) if (!found.endsWith('@example.invalid')) problem(`${file}: email address ${found}`);
    for (const [found] of content.matchAll(/\b(?:gh[pousr]_\w{20,}|github_pat_\w{20,}|sk-[\w-]{20,}|AKIA[A-Z0-9]{16})|-----BEGIN [A-Z ]*PRIVATE KEY/g)) problem(`${file}: credential ${found.slice(0, 8)}…`);
  }
  return text.length;
}

// Every rule on docs/manifest.md is tried against the published `pawplugin check`.
function checkManifestRules(project: string) {
  type Json = any;
  const base = JSON.parse(read('templates/dom/manifest.json'));
  const cli = join(project, 'node_modules/@pawprint/plugin-sdk/dist/cli.js');
  const actions = (n: number) => Array.from({ length: n }, (_, i) => ({ id: 'c' + i, title: 'T' }));
  const cases: [string | null, (m: Json) => void][] = [
    [null, () => {}],
    [null, (m) => { delete m.optionalPermissions; }],
    [null, (m) => { m.contributes.commands = []; }],
    [null, (m) => { m.contributes.commands = actions(12); }],
    [null, (m) => { m.contributes.commands[0].title = 'T'.repeat(72); }],
    [null, (m) => { m.permissions = Array.from({ length: 24 }, (_, i) => 'x.p' + i); }],
    [null, (m) => { m.id = 'a.' + 'b'.repeat(78); }],
    [null, (m) => { m.hostApi = '1.2.0'; }],
    [null, (m) => { m.hostApi = '^1.0.0'; }],
    [null, (m) => { m.version = '999999.0.0'; }],
    ['Invalid manifest fields', (m) => { m.name = 'x'; }],
    ['Invalid manifestVersion', (m) => { m.manifestVersion = 2; }],
    ['Invalid id', (m) => { m.id = 'hello'; }],
    ['Invalid id', (m) => { m.id = 'Team.hello'; }],
    ['Invalid id', (m) => { m.id = 'a.' + 'b'.repeat(79); }],
    ['Invalid version', (m) => { m.version = '1.0'; }],
    ['Invalid version', (m) => { m.version = '1.0.0-beta'; }],
    ['Invalid version', (m) => { m.version = '1000000.0.0'; }],
    ['Invalid hostApi', (m) => { m.hostApi = '^1.3.0'; }],
    ['Invalid hostApi', (m) => { m.hostApi = '1.1.0'; }],
    ['Invalid hostApi', (m) => { m.hostApi = '>=1.0.0'; }],
    ['Invalid asset path .js', (m) => { m.entry = 'main.js'; }],
    ['Invalid asset path .js', (m) => { m.entry = 'dist/a/main.js'; }],
    ['Invalid asset path .js', (m) => { m.entry = 'dist/' + 'a'.repeat(112) + '.js'; }],
    ['Invalid contributes', (m) => { m.contributes.menus = []; }],
    ['Invalid commands', (m) => { delete m.contributes.commands; }],
    ['Invalid commands', (m) => { m.contributes.commands = actions(13); }],
    ['Invalid commands', (m) => { m.contributes.commands[0].icon = 'x'; }],
    ['Invalid commands.id', (m) => { m.contributes.commands[0].id = 'Hello'; }],
    ['Invalid commands.title', (m) => { m.contributes.commands[0].title = ' '; }],
    ['Invalid commands.title', (m) => { m.contributes.commands[0].title = 'T'.repeat(73); }],
    ['Invalid panels', (m) => { m.contributes.panels = []; }],
    ['Invalid panels.id', (m) => { m.contributes.panels[0].id = m.contributes.commands[0].id; }],
    ['Invalid panels.title', (m) => { m.contributes.panels[0].title = 'a\nb'; }],
    ['Invalid location', (m) => { m.contributes.panels[0].location = 'left'; }],
    ['Invalid asset path .html', (m) => { m.contributes.panels[0].page = 'src/panel.html'; }],
    ['Invalid permissions', (m) => { delete m.permissions; }],
    ['Invalid permissions', (m) => { m.permissions = Array.from({ length: 25 }, (_, i) => 'x.p' + i); }],
    ['Invalid permission id', (m) => { m.permissions = ['workspace.active']; m.optionalPermissions = ['workspace.active']; }],
  ];
  const documented = read('docs/manifest.md');
  const dir = mkdtempSync(join(tmpdir(), 'pawprint-manifest-'));
  try {
    mkdirSync(join(dir, 'dist'));
    writeFileSync(join(dir, 'dist/main.js'), '0');
    writeFileSync(join(dir, 'dist/panel.html'), '<div id="root"></div>');
    for (const [expected, change] of cases) {
      const manifest = structuredClone(base);
      change(manifest);
      writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifest));
      const { status, stderr } = spawnSync(process.execPath, [cli, 'check'], { cwd: dir, encoding: 'utf8' });
      const actual = status === 0 ? null : stderr.trim();
      if (actual !== expected) problem(`Manifest rule ${change}: expected ${expected}, got ${actual}`);
      if (expected && !documented.includes('`' + expected + '`')) problem(`docs/manifest.md does not explain "${expected}"`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return cases.length;
}

const prelude = `import { definePlugin } from '@pawprint/plugin-sdk';
import type { ActiveWorkspace, CardPayload, CommitPage, Context, GitError, GitFile, GitReader, GitRef, GitRow, HistoryPage, Selection } from '@pawprint/plugin-sdk';
declare const ctx: Context, root: HTMLElement, status: HTMLElement;
`;
// `ts` blocks with an import are whole files. Others run inside an async function with `ctx`.
// Such blocks in one section build on each other, so they share one function.
function checkSamples(project: string, language: 'ts' | 'tsx') {
  const dir = join(project, 'src', 'samples');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir);
  let count = 0;
  for (const [file, page] of pages) {
    if (/\.(en|zh-CN|ja)\.md$/.test(file)) continue; // Translations contain the same code.
    const fragments = new Map<number, string>();
    const save = (at: string, code: string) => writeFileSync(join(dir, `${file.replaceAll(/[^\w]/g, '-')}-${at}.${language}`), code);
    for (const { info, code, line, section } of page.fences) {
      if (info !== language) continue;
      count++;
      if (/^import /m.test(code)) save('line-' + line, code);
      else fragments.set(section, (fragments.get(section) ?? '') + code);
    }
    for (const [section, code] of fragments) save('section-' + section, prelude + `export async function sample() {\n${code}}\n`);
  }
  if (language === 'ts') copyFileSync(join(root, 'testing/card-payload.ts'), join(project, 'testing/card-payload.ts'));
  const { status, stdout } = spawnSync(process.execPath, [join(project, 'node_modules/typescript/bin/tsc'), '--noEmit'], { cwd: project, encoding: 'utf8' });
  if (status !== 0) problem('Sample code does not type-check:\n' + stdout);
  rmSync(dir, { recursive: true, force: true });
  return count;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [dom, react] = process.argv.slice(2).map((p) => resolve(p));
  console.log(`Links and anchors: ${checkLinks()} in ${pages.size} pages`);
  console.log(`Translations: ${checkTranslations()} pages in ${languages.length} languages`);
  console.log('API reference: ' + checkApi());
  console.log(`Private data: ${checkPrivateData()} files`);
  if (dom) {
    console.log(`Manifest rules: ${checkManifestRules(dom)} cases against pawplugin check`);
    console.log(`TypeScript samples: ${checkSamples(dom, 'ts')}`);
  }
  if (react) console.log(`React samples: ${checkSamples(react, 'tsx')}`);
  if (problems.length) {
    console.error('\n' + problems.join('\n') + `\n\n${problems.length} documentation problem(s).`);
    process.exitCode = 1;
  } else console.log('Documentation check passed.');
}
