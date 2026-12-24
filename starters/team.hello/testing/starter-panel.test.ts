// Runs the built panel of this starter on a made-up page. This is not a browser or the Desktop sandbox.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createMockHost } from './mock-host.ts';

type Host = ReturnType<typeof createMockHost>;
let loads = 0;

/** Loads dist/main.js again for each call, passes the texts on the page to `check`, then stops the panel. */
async function withPanel(host: Host, check: (texts: () => string[]) => Promise<void> | void) {
  const children: { textContent: string }[] = [];
  const root = {
    style: {},
    append(...nodes: { textContent: string }[]) { children.push(...nodes); },
    replaceChildren() { children.length = 0; },
  };
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  try {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: Object.assign(new EventTarget(), { extension: host.extension }) });
    Object.defineProperty(globalThis, 'document', { configurable: true, value: {
      getElementById: (id: string) => id === 'root' ? root : null,
      createElement: () => ({ textContent: '' }),
    } });
    await import(new URL('../dist/main.js', import.meta.url).href + '?load=' + ++loads);
    await new Promise<void>((resolve) => setImmediate(resolve));
    await check(() => children.map((child) => child.textContent));
    await host.stop();
    assert.equal(host.status, 'stopped');
    assert.equal(children.length, 0);
  } finally {
    await host.stop();
    for (const [name, old] of [['window', oldWindow], ['document', oldDocument]] as const) {
      if (old) Object.defineProperty(globalThis, name, old);
      else Reflect.deleteProperty(globalThis, name);
    }
  }
}

test('built panel activates, handles hello and stops', async () => {
  const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
  const pkg = JSON.parse(readFileSync(new URL('../' + manifest.id + '.paw', import.meta.url), 'utf8'));
  assert.equal(pkg.files['dist/main.js'], readFileSync(new URL('../dist/main.js', import.meta.url), 'utf8'));
  assert.match(pkg.files['dist/panel.html'], /id="root"/);
  const host = createMockHost([]);
  await withPanel(host, async (texts) => {
    assert.equal(host.status, 'ready');
    assert.deepEqual(texts(), ['Hello, Pawprint', 'Panel ready']);
    await host.command('hello');
    assert.equal(texts()[1], 'Hello from a command');
  });
});

test('built panel shows the workspace name and stays ready when that call times out', async () => {
  const granted = createMockHost(['workspace.active']);
  await withPanel(granted, (texts) => {
    assert.equal(granted.status, 'ready');
    assert.equal(texts()[1], 'Synthetic workspace');
  });
  const slow = createMockHost(['workspace.active']);
  const extension = { ...slow.extension, workspace: async () => ({ error: 'timeout' }) };
  await withPanel({ ...slow, extension, get status() { return slow.status; } } as unknown as Host, (texts) => {
    assert.equal(slow.status, 'ready');
    assert.equal(texts()[1], 'Workspace name is unavailable');
  });
});
