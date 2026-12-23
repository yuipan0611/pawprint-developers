// Create a portable starter with a local SDK archive, even outside the kit.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const [kind, id, ...rest] = process.argv.slice(2);
if (rest.length || !['dom', 'react'].includes(kind) || !id || id.length > 80 ||
    !/^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)+$/.test(id)) {
  console.error('請指定 dom 或 react，後接外掛 ID。例如 node tools/create.ts dom my.hello');
  process.exit(1);
}

const kit = resolve(import.meta.dirname, '..');
const src = join(kit, 'templates', kind);
const dest = resolve(id);
const read = (file: string) => JSON.parse(readFileSync(join(src, file), 'utf8'));
const manifest = read('manifest.json');
const meta = read('package.json');
const lock = read('package-lock.json');
const pkg = '@pawprint/plugin-sdk';
const pin = lock.packages['node_modules/' + pkg];
const archive = 'pawprint-plugin-sdk-' + pin.version + '.tgz';
const bytes = readFileSync(join(kit, 'sdk', archive));
const sum = 'sha512-' + createHash('sha512').update(bytes).digest('base64');
if (!pin.integrity.split(' ').includes(sum)) throw Error('SDK 摘要與鎖檔不符。');

meta.scripts.build = meta.scripts.build.replace(manifest.id + '.paw', id + '.paw');
meta.scripts.check += ' && node tools/check-author.ts manifest.json';
// Node expands the quoted pattern itself, so new test files run on every system and in every shell.
meta.scripts.test = 'node --test "testing/**/*.test.ts"';
manifest.id = meta.name = lock.name = lock.packages[''].name = id;
meta.devDependencies[pkg] = lock.packages[''].devDependencies[pkg] = pin.resolved = 'file:' + archive;

try {
  mkdirSync(dest);
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
  console.error('同名檔案或資料夾已存在，請改用另一個 ID。');
  process.exit(1);
}
mkdirSync(join(dest, 'src'));
mkdirSync(join(dest, 'tools'));
mkdirSync(join(dest, 'testing'));
for (const name of ['tsconfig.json', '.gitignore', 'src/main.tsx', 'src/panel.html']) {
  copyFileSync(join(src, name), join(dest, name));
}
for (const name of ['tools/check-author.ts', 'testing/card-payload.ts', 'testing/mock-host.ts', 'testing/author-support.test.ts', 'testing/team-card-panel.tsx']) {
  copyFileSync(join(kit, name), join(dest, name));
}
for (const [name, obj] of Object.entries({
  'package.json': meta, 'package-lock.json': lock, 'manifest.json': manifest,
})) {
  writeFileSync(join(dest, name), JSON.stringify(obj, null, 2) + '\n');
}
writeFileSync(join(dest, archive), bytes);
console.log('已建立 ' + id + '。請執行\n\ncd ' + id + '\nnpm ci --ignore-scripts\nnpm run build\nnpm test\n');
