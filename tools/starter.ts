// Builds the starter ZIP from the generator, so it cannot drift away from the templates.
//   node tools/starter.ts           writes starters/pawprint-team-starter-<kit version>.zip and its .sha256
//   node tools/starter.ts --check   fails if the files in starters/ differ from a fresh build
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { crc32 } from 'node:zlib';

const root = resolve(import.meta.dirname, '..');
const id = 'team.hello';
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const name = `pawprint-team-starter-${version}.zip`;

/** Files are stored without compression and with a fixed time, so every Node version writes the same bytes. */
function zip(entries: [string, Buffer][]) {
  const time = 0, date = (2026 - 1980) << 9 | 12 << 5 | 24;
  const local: Buffer[] = [], central: Buffer[] = [];
  let offset = 0;
  for (const [path, data] of entries) {
    const file = Buffer.from(path);
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0); // version needed: 2.0
    common.writeUInt16LE(0x0800, 2); // file names are UTF-8
    common.writeUInt16LE(time, 6);
    common.writeUInt16LE(date, 8);
    common.writeUInt32LE(crc32(data), 10);
    common.writeUInt32LE(data.length, 14);
    common.writeUInt32LE(data.length, 18);
    common.writeUInt16LE(file.length, 22);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE((0o100644 << 16) >>> 0, 6); // Unix file mode
    tail.writeUInt32LE(offset, 10);
    local.push(Buffer.from('PK\x03\x04'), common, file, data);
    central.push(Buffer.from('PK\x01\x02'), Buffer.from([20, 3]), common, tail, file);
    offset += 4 + common.length + file.length + data.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.write('PK\x05\x06', 'latin1');
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, directory, end]);
}

function build() {
  const scratch = mkdtempSync(join(tmpdir(), 'pawprint-starter-'));
  try {
    execFileSync(process.execPath, [join(root, 'tools/create.ts'), 'dom', id], { cwd: scratch, stdio: 'pipe' });
    // These files exist only in the starter. Everything else comes from the generator.
    cpSync(join(root, 'starters', id), join(scratch, id), {
      recursive: true, filter: (path) => !path.endsWith('.DS_Store'),
    });
    const files = readdirSync(join(scratch, id), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name).slice(scratch.length + 1).replaceAll('\\', '/')).sort();
    for (const file of files.filter((f) => /README.*\.md$/.test(f))) {
      if (!readFileSync(join(scratch, file), 'utf8').includes(`**${version}**`)) throw Error(`${file} 沒有寫明起始包版本 ${version}`);
    }
    return zip(files.map((file) => [file, readFileSync(join(scratch, file))]));
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

const bytes = build();
const sum = createHash('sha256').update(bytes).digest('hex') + '  ' + name + '\n';
const target = join(root, 'starters', name);
if (process.argv[2] === '--check') {
  const found = readdirSync(join(root, 'starters')).filter((file) => /\.(zip|sha256)$/.test(file)).sort();
  if (found.join() !== [name, name + '.sha256'].join()) throw Error('starters 應該只有 ' + name + ' 和它的 .sha256，實際為 ' + found.join(', '));
  if (!bytes.equals(readFileSync(target))) throw Error(name + ' 和來源不一致。請看 AGENTS.md 的說明，再執行 npm run starter。');
  if (readFileSync(target + '.sha256', 'utf8').replaceAll('\r\n', '\n') !== sum) throw Error(name + '.sha256 和 ZIP 不符。');
  console.log('起始包和來源一致：' + sum.trim());
} else {
  const changed = !existsSync(target) || !bytes.equals(readFileSync(target));
  writeFileSync(target, bytes);
  writeFileSync(target + '.sha256', sum);
  console.log((changed ? '已寫入 ' : '沒有變更 ') + sum.trim());
}
