/** Synthetic SDK bridge for author tests. No Electron, files, network, or live board. */
import type { Selection } from '@pawprint/plugin-sdk';
import { isCardPayload, type CardPayload } from './card-payload.ts';

type Signal = 'stop' | { command: string } | { event: string };
type Listener = (signal: Signal) => void | Promise<void>;
export type HostError = 'denied' | 'cancelled' | 'failed' | 'timeout' | 'invalid' | 'busy' | 'version';
type Operation = 'selection.read' | 'card.propose';
type Source = { kind: 'note'; text: string } | { kind: 'plugin-card'; schemaVersion: 1; payload: CardPayload };
type Proposal = { source: Selection; payload: CardPayload };

export function createMockHost(permissions: string[] = ['selection.read', 'card.propose']) {
  const granted = new Set(permissions);
  const faults = new Map<Operation, HostError>();
  let listener: Listener | undefined;
  let selected: Selection | undefined;
  let proposal: Proposal | undefined;
  let revision = 0;
  let nextTicket = 0;
  let status = 'starting';
  const publications: { kind: 'created' | 'updated'; payload: CardPayload }[] = [];

  function clear() {
    selected = undefined;
    proposal = undefined;
  }
  function allow(source: Source, version = 1) {
    if (!granted.has('selection.read') || proposal) throw Error('Cannot authorize this selection');
    if (source.kind === 'note' && (!source.text.trim() || new TextEncoder().encode(JSON.stringify(source.text)).length > 8000)) {
      throw Error('Note is empty or exceeds the selection limit');
    }
    if (source.kind === 'plugin-card' && !isCardPayload(source.payload)) throw Error('Invalid card payload');
    revision = version;
    selected = { ...structuredClone(source), version, ticket: `mock-ticket-${++nextTicket}` };
  }
  function fault(operation: Operation) {
    const error = faults.get(operation);
    faults.delete(operation);
    return error;
  }
  const extension = {
    async capabilities() { return [...granted]; },
    listen(callback: Listener) {
      listener = callback;
      return () => { if (listener === callback) listener = undefined; };
    },
    ready() { status = 'ready'; },
    failed() { status = 'failed'; },
    stopped() { status = 'stopped'; },
    async selection() {
      if (!granted.has('selection.read')) return { error: 'denied' };
      const error = fault('selection.read');
      if (error) return { error };
      if (!selected || selected.version !== revision) return { error: 'failed' };
      return { result: structuredClone(selected) };
    },
    async propose(ticket: string, payload: unknown) {
      if (!granted.has('card.propose')) return { error: 'denied' };
      const error = fault('card.propose');
      if (error) return { error };
      if (!isCardPayload(payload)) return { error: 'invalid' };
      if (!granted.has('selection.read') || !selected || selected.ticket !== ticket || proposal) return { error: 'failed' };
      proposal = { source: structuredClone(selected), payload: structuredClone(payload) };
      return { result: { status: 'pending' as const } };
    },
    async workspace() {
      return granted.has('workspace.active') ? { result: { name: 'Synthetic workspace' } } : { error: 'denied' };
    },
    async history() { return { error: 'denied' }; },
    async commit() { return { error: 'denied' }; },
  };
  return {
    extension,
    get status() { return status; },
    get publications() { return structuredClone(publications); },
    get preview() { return proposal ? structuredClone(proposal.payload) : undefined; },
    allowNote(text: string, version = 1) { allow({ kind: 'note', text }, version); },
    /** Only supply fixtures for the same plugin ID and schemaVersion 1. */
    allowCard(payload: CardPayload, version = 1) { allow({ kind: 'plugin-card', schemaVersion: 1, payload }, version); },
    changeSource() { revision++; },
    failNext(operation: Operation, error: HostError) { faults.set(operation, error); },
    cancel() { if (proposal) clear(); },
    confirm() {
      if (!proposal) return 'no-draft';
      const prior = proposal;
      clear();
      if (prior.source.version !== revision) return 'conflict';
      const kind = prior.source.kind === 'note' ? 'created' : 'updated';
      publications.push({ kind, payload: prior.payload });
      return kind;
    },
    /** Desktop disconnects the team board before it delivers a command, so any approval and draft are gone. */
    async command(id: string) {
      clear();
      await listener?.({ command: id });
    },
    async stop() {
      clear();
      granted.clear();
      faults.clear();
      await listener?.('stop');
    },
  };
}
