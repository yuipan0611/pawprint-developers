// Rebuild all projects and the starter using only this kit in a disposable directory, then check the documentation.
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = ['sdk/pawprint-plugin-sdk-1.2.0.tgz', 'packages/pawprint.gitgraph.paw', 'packages/studio.tasks.paw'];
const sums = readFileSync(join(root, 'checksums.sha256'), 'utf8').trim().split(/\r?\n/);
for (const file of files) {
  const actual = createHash('sha256').update(readFileSync(join(root, file))).digest('hex');
  assert(sums.includes(actual + '  ' + file), '摘要不符 ' + file);
}
console.log('SDK 與兩個安裝包的 SHA-256 符合紀錄。');

type Run = ((command: string, ...args: string[]) => Promise<void>) & {
  /** Requires the command to fail and returns its output. */
  fails: (command: string, ...args: string[]) => Promise<string>;
};
// Projects are independent, so a few run at once. Each log is printed in one piece.
async function job(name: string, cwd: string, work: (run: Run) => Promise<void>) {
  let log = '';
  const start = (command: string, args: string[]) => new Promise<{ code: number | null; output: string }>((done, reject) => {
    let output = '';
    const add = (data: unknown) => { output += data; log += data; };
    log += `\n$ ${command} ${args.join(' ')}\n`;
    const child = spawn(command, args, { cwd, timeout: 180000 });
    child.stdout.on('data', add);
    child.stderr.on('data', add);
    child.on('error', reject);
    child.on('close', (code) => done({ code, output }));
  });
  const run: Run = Object.assign(async (command: string, ...args: string[]) => {
    const { code } = await start(command, args);
    if (code !== 0) throw Error(`${name}: ${command} ${args.join(' ')} (${code})`);
  }, {
    fails: async (command: string, ...args: string[]) => {
      const { code, output } = await start(command, args);
      // null means a timeout or a signal, which is not the failure we ask for.
      if (!code) throw Error(`${name}: ${command} ${args.join(' ')} 應該失敗，實際為 ${code}`);
      log += '\n（符合預期：上一個指令必須失敗）\n';
      return output;
    },
  });
  try {
    await work(run);
    log += '\n通過 ' + name + '\n';
  } finally {
    console.log(`\n=== ${name} ===${log}`);
  }
}
const install = ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline'];

const batch = new Date().toISOString().replace(/[:.]/g, '-');
const scratch = mkdtempSync(join(tmpdir(), 'pawprint-developers-verify-' + batch + '-'));
console.log('驗證暫存目錄：' + scratch);

async function rebuild(project: string) {
  const src = join(root, project);
  const cwd = join(scratch, project);
  mkdirSync(join(cwd, 'src'), { recursive: true });
  const entries = ['package.json', 'package-lock.json', 'manifest.json', 'tsconfig.json'];
  for (const name of readdirSync(join(src, 'src'))) {
    if (/\.(tsx?|html)$/.test(name)) entries.push(join('src', name));
  }
  if (project === 'examples/gitgraph') entries.push('LICENSE');
  for (const file of entries) copyFileSync(join(src, file), join(cwd, file));
  const id = JSON.parse(readFileSync(join(cwd, 'manifest.json'), 'utf8')).id;
  assert.match(id, /^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)+$/);
  await job(project, cwd, async (run) => {
    await run('npm', ...install);
    await run('node', join(root, 'tools/check-author.ts'), 'manifest.json');
    await run('npm', 'run', 'build');
    const file = id + '.paw';
    const bytes = readFileSync(join(cwd, file));
    assert.equal(JSON.parse(bytes.toString()).manifest.id, id);
    if (project.startsWith('examples/')) {
      assert(bytes.equals(readFileSync(join(root, 'packages', file))), file + ' 與提供的安裝包不同');
    }
  });
}

/** A test file added by the author must run: with a failing one, npm test has to fail. */
async function probe(cwd: string, run: Run) {
  const added = join(cwd, 'testing/added');
  mkdirSync(added);
  writeFileSync(join(added, 'probe.test.ts'), "import { test } from 'node:test';\ntest('probe that must fail', () => { throw Error('probe ran'); });\n");
  const output = await run.fails('npm', 'test');
  assert.match(output, /probe ran/, 'npm test 失敗，但不是因為新增的測試檔');
  rmSync(added, { recursive: true });
}

/** Uses the published ZIP itself. Its own tests include a read that times out. */
async function starter() {
  await job('起始包', root, async (run) => {
    await run('node', join(root, 'tools/starter.ts'), '--check');
    const [zip] = readdirSync(join(root, 'starters')).filter((file) => file.endsWith('.zip'));
    await run('unzip', '-q', join(root, 'starters', zip), '-d', join(scratch, 'starter'));
  });
  const cwd = join(scratch, 'starter/team.hello');
  await job('起始包的專案', cwd, async (run) => {
    await run('npm', ...install);
    await run('npm', 'run', 'build');
    await run('npm', 'test');
    await probe(cwd, run);
  });
}

async function generate(kind: string) {
  const id = `verify.${kind}`;
  const cwd = join(scratch, id);
  await job('建立 ' + id, scratch, (run) => run('node', join(root, 'tools/create.ts'), kind, id));
  await job(id, cwd, async (run) => {
    await run('npm', ...install);
    await run('npm', 'run', 'build');
    await run('npm', 'test');
    await probe(cwd, run);
    if (kind === 'dom') {
      const file = join(cwd, 'manifest.json');
      const manifest = JSON.parse(readFileSync(file, 'utf8'));
      manifest.permissions = ['selection.read', 'card.propose'];
      manifest.contributes.commands = [];
      delete manifest.optionalPermissions;
      writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
      copyFileSync(join(cwd, 'testing/team-card-panel.tsx'), join(cwd, 'src/main.tsx'));
      await run('npm', 'run', 'build');
    }
  });
}

try {
  mkdirSync(join(scratch, 'sdk'));
  copyFileSync(join(root, files[0]), join(scratch, files[0]));
  const queue = [
    ...['templates/dom', 'templates/react', 'examples/gitgraph', 'examples/field-tasks'].map((project) => () => rebuild(project)),
    ...['dom', 'react'].map((kind) => () => generate(kind)),
    starter,
  ];
  const errors: unknown[] = [];
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) await next().catch((error) => errors.push(error));
  }));
  if (errors.length) throw new AggregateError(errors, errors.map(String).join('\n'));
  await job('文件檢查', root, (run) => run('node', join(root, 'tools/check-docs.ts'), join(scratch, 'verify.dom'), join(scratch, 'verify.react')));
} finally {
  rmSync(scratch, { recursive: true, force: true });
  console.log('已清理驗證暫存目錄：' + scratch);
}
