import { test } from 'node:test';
import assert from 'node:assert/strict';
import { definePlugin, type Context } from '@pawprint/plugin-sdk';
import { createMockHost } from './mock-host.ts';
import { isCardPayload, noteLines } from './card-payload.ts';
import { authorManifestErrors } from '../tools/check-author.ts';

test('Pawprint capability spelling, declared minimum and dependencies', () => {
  const manifest = { hostApi: '^1.2.0', permissions: ['selection.read', 'card.propose'] };
  assert.deepEqual(authorManifestErrors(manifest), []);
  assert.match(authorManifestErrors({ ...manifest, permissions: ['selection.raed'] })[0], /Unknown/);
  assert.match(authorManifestErrors({ ...manifest, hostApi: '^1.0.0' })[0], /requires hostApi/);
  assert.match(authorManifestErrors({ ...manifest, permissions: ['card.propose'] })[0], /requires selection.read/);
  assert.deepEqual(authorManifestErrors({ hostApi: '^1.1.0', permissions: ['workspace.active', 'git.history.read'] }), []);
  assert.deepEqual(authorManifestErrors({ hostApi: '^1.2.0', permissions: [], optionalPermissions: ['workspace.active'] }), []);
});

test('v1 text rules include URL tokens, Unicode, limits and multiline notes', () => {
  assert.deepEqual(noteLines('First\r\n\n Second\u2028Third '), ['First', 'Second', 'Third']);
  for (const line of ['example.com', '👩‍💻', 'A'.repeat(160)]) assert(isCardPayload({ title: 'T', lines: [line] }));
  for (const line of ['', 'x\nx', 'https:x', 'HTTP:', 'data:x', 'javascript:x', 'file:x', '//', '<', 'x\u200b', '\ud800', ' x', 'x'.repeat(161)]) {
    assert.equal(isCardPayload({ title: 'T', lines: [line] }), false, line);
  }
  assert.equal(isCardPayload({ title: 'T'.repeat(81), lines: ['x'] }), false);
  assert.equal(isCardPayload({ title: 'T', lines: Array(13).fill('x') }), false);
  assert.equal(isCardPayload({ title: 'T', lines: ['x'], extra: true }), false);
});

test('actual SDK on the synthetic bridge: selection, cancellation, conflict, retry, update, stop', async () => {
  const host = createMockHost();
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: Object.assign(new EventTarget(), { extension: host.extension }) });
  try {
    let ctx!: Context;
    await definePlugin({ activate(value) { ctx = value; } });
    assert.equal(host.status, 'ready');
    await assert.rejects(ctx.selection.read(), /failed/);
    const payload = { title: 'Decision', lines: ['Build a prototype'] };
    host.allowNote('Build a prototype');
    const first = await ctx.selection.read();
    assert.deepEqual(await ctx.selection.read(), first);
    assert.deepEqual(await ctx.card.propose(first.ticket, payload), { status: 'pending' });
    assert.equal(host.publications.length, 0);
    await assert.rejects(ctx.card.propose(first.ticket, payload), /failed/);
    host.cancel();
    await assert.rejects(ctx.selection.read(), /failed/);
    host.allowNote('Build a prototype');
    const second = await ctx.selection.read();
    host.failNext('card.propose', 'timeout');
    await assert.rejects(ctx.card.propose(second.ticket, payload), /timeout/);
    assert.equal(host.preview, undefined);
    host.changeSource();
    await assert.rejects(ctx.selection.read(), /failed/);
    // A stale source may still produce a pending preview; confirmation checks the version.
    assert.deepEqual(await ctx.card.propose(second.ticket, payload), { status: 'pending' });
    assert.equal(host.confirm(), 'conflict');
    assert.equal(host.publications.length, 0);
    host.allowNote('Build a prototype', 2);
    assert.deepEqual(await ctx.card.propose((await ctx.selection.read()).ticket, payload), { status: 'pending' });
    assert.equal(host.confirm(), 'created');
    host.allowCard(payload, 3);
    const card = await ctx.selection.read();
    assert.equal(card.kind, 'plugin-card');
    await ctx.card.propose(card.ticket, { ...payload, lines: ['Review prototype'] });
    assert.equal(host.confirm(), 'updated');
    assert.equal(host.publications.length, 2);
    host.allowNote('Build a prototype', 4);
    await ctx.selection.read();
    await host.command('any');
    await assert.rejects(ctx.selection.read(), /failed/);
    await host.stop();
    assert.equal(host.status, 'stopped');
    await assert.rejects(ctx.selection.read(), /denied/);
  } finally {
    await host.stop();
    if (previous) Object.defineProperty(globalThis, 'window', previous);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
