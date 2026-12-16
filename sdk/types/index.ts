import {
  definePlugin as register,
  type Context as Base,
  type Plugin,
  type Handler,
  type Disposable,
} from './base.js';
import type { ActiveWorkspace, GitReader, GitError, HistoryPage, CommitPage } from './git.js';
export type * from './git.js';

/** v1 shares only these visible text fields. The host derives the preview. */
export interface CardPayload {
  title: string;
  lines: string[];
}
export type Selection = { ticket: string; version: number } & (
  | { kind: 'note'; text: string }
  | { kind: 'plugin-card'; schemaVersion: 1; payload: CardPayload }
);
export interface Context extends Base {
  selection: { read(): Promise<Selection> };
  card: { propose(ticket: string, payload: CardPayload): Promise<{ status: 'pending' }> };
  workspace(): Promise<ActiveWorkspace>;
  onWorkspaceChanged(handler: Handler): Disposable;
  git: GitReader;
}
type Response<T> = { result?: T; error?: string };
interface WorkspaceBridge {
  selection(): Promise<Response<Selection>>;
  propose(ticket: string, payload: CardPayload): Promise<Response<{ status: 'pending' }>>;
  workspace(): Promise<Response<ActiveWorkspace>>;
  history(
    workspace: string,
    ref: string | null,
    cursor: string | null,
    limit: number,
  ): Promise<Response<HistoryPage | { kind: 'error'; code: GitError }>>;
  commit(
    workspace: string,
    version: string,
    sha: string,
    cursor: string | null,
  ): Promise<Response<CommitPage | { kind: 'error'; code: GitError }>>;
}
export function definePlugin(plugin: Plugin<Context>) {
  return register({
    activate(ctx) {
      const bridge = (window as unknown as { extension: WorkspaceBridge }).extension;
      async function request<T>(permission: string, call: () => Promise<Response<T>>): Promise<T> {
        if (!ctx.has(permission)) throw Error('denied');
        const reply = await call();
        if (!ctx.has(permission) || !reply.result) throw Error(reply.error ?? 'cancelled');
        return reply.result;
      }
      return plugin.activate({
        ...ctx,
        selection: { read: () => request('selection.read', () => bridge.selection()) },
        card: {
          propose: (ticket, payload) => request('card.propose', () => bridge.propose(ticket, payload)),
        },
        workspace: () => request('workspace.active', () => bridge.workspace()),
        onWorkspaceChanged: (fn) => ctx.onEvent('workspace.changed', fn),
        git: {
          async history(workspace, ref = null, cursor = null, limit = 50) {
            const result = await request('git.history.read', () =>
              bridge.history(workspace, ref, cursor, limit),
            );
            if (result.kind === 'error') throw Error(result.code);
            return result;
          },
          async commit(workspace, version, sha, cursor = null) {
            const result = await request('git.history.read', () =>
              bridge.commit(workspace, version, sha, cursor),
            );
            if (result.kind === 'error') throw Error(result.code);
            return result;
          },
        },
      });
    },
    deactivate: () => plugin.deactivate?.(),
  });
}
