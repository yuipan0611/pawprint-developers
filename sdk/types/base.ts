export type Disposable = { dispose: () => void };
export type Handler = () => void | Promise<void>;
export interface Context {
  has(permission: string): boolean;
  onCommand(id: string, handler: Handler): Disposable;
  onEvent(key: string, handler: Handler): Disposable;
}
export interface Plugin<T = Context> {
  activate(context: T): void | Promise<void>;
  deactivate?(): void | Promise<void>;
}
interface Bridge {
  capabilities(): Promise<string[]>;
  listen(cb: (signal: 'stop' | { event: string } | { command: string }) => void): () => void;
  ready(): void;
  failed(): void;
  stopped(): void;
}
export async function definePlugin(plugin: Plugin) {
  const bridge = (window as unknown as { extension: Bridge }).extension;
  const commands = new Map<string, Handler>();
  const listeners = new Map<string, Set<Handler>>();
  let active = true;
  const report = () => {
    if (active) bridge.failed();
  };
  window.addEventListener('error', report);
  window.addEventListener('unhandledrejection', report);
  try {
    const permissions = await bridge.capabilities();
    const unsubscribe = bridge.listen(async (signal) => {
      if (!active) return;
      if (signal === 'stop') {
        active = false;
        unsubscribe();
        commands.clear();
        listeners.clear();
        try {
          await plugin.deactivate?.();
        } finally {
          bridge.stopped();
        }
      } else if ('command' in signal) {
        await commands.get(signal.command)?.();
      } else {
        for (const fn of listeners.get(signal.event) ?? []) if (active) await fn();
      }
    });
    await plugin.activate({
      has: (key) => active && permissions.includes(key),
      onCommand(id, fn) {
        if (commands.has(id)) throw new Error('Duplicate command handler');
        commands.set(id, fn);
        return {
          dispose: () => {
            if (commands.get(id) === fn) commands.delete(id);
          },
        };
      },
      onEvent(key, fn) {
        const set = listeners.get(key) ?? new Set<Handler>();
        listeners.set(key, set);
        set.add(fn);
        return { dispose: () => set.delete(fn) };
      },
    });
    if (active) bridge.ready();
  } catch {
    report();
  }
}
