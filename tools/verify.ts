// Rebuild all four projects using only this kit in a disposable directory.
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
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
const batch = new Date().toISOString().replace(/[:.]/g, '-');
const scratch = mkdtempSync(join(tmpdir(), 'pawprint-developers-verify-1.2.1-' + batch + '-'));
console.log('驗證暫存目錄：' + scratch);
try {
  mkdirSync(join(scratch, 'sdk'));
  copyFileSync(join(root, files[0]), join(scratch, files[0]));
  for (const project of ['templates/dom', 'templates/react', 'examples/gitgraph', 'examples/field-tasks']) {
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
    const run = (...args: string[]) => execFileSync('npm', args, { cwd, stdio: 'inherit', timeout: 180000 });
    run('ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline');
    execFileSync('node', [join(root, 'tools/check-author.ts'), 'manifest.json'], { cwd, stdio: 'inherit' });
    run('run', 'build');
    const file = id + '.paw';
    const bytes = readFileSync(join(cwd, file));
    assert.equal(JSON.parse(bytes.toString()).manifest.id, id);
    if (project.startsWith('examples/')) {
      assert(bytes.equals(readFileSync(join(root, 'packages', file))), file + ' 與提供的安裝包不同');
    }
    console.log('通過 ' + project + ' → ' + file);
  }
  const creator = join(root, 'tools/create.ts');
  for (const kind of ['dom', 'react']) {
    const id = `verify.${kind}`;
    execFileSync('node', [creator, kind, id], { cwd: scratch, stdio: 'inherit' });
    const cwd = join(scratch, id);
    const run = (...args: string[]) => execFileSync('npm', args, { cwd, stdio: 'inherit', timeout: 180000 });
    run('ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline');
    run('run', 'build');
    run('test');
    if (kind === 'dom') {
      const file = join(cwd, 'manifest.json');
      const manifest = JSON.parse(readFileSync(file, 'utf8'));
      manifest.permissions = ['selection.read', 'card.propose'];
      manifest.contributes.commands = [];
      delete manifest.optionalPermissions;
      writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
      copyFileSync(join(cwd, 'testing/team-card-panel.tsx'), join(cwd, 'src/main.tsx'));
      run('run', 'build');
    }
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
  console.log('已清理驗證暫存目錄：' + scratch);
}
