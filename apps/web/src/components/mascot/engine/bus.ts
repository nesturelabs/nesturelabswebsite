type Listener = () => void;

/**
 * Module-level singleton pub/sub: sections push live state (Portfolio's
 * active filter, Faq's open row id) in; the mascot engine subscribes to
 * know when to re-measure or redraw, without reaching into component
 * internals or threading refs through the whole tree.
 */
class MascotBus {
  private meta = new Map<string, Record<string, unknown>>();
  private listeners = new Set<Listener>();

  setMeta(id: string, meta: Record<string, unknown> | undefined) {
    if (!meta) {
      this.meta.delete(id);
    } else {
      this.meta.set(id, meta);
    }
    this.listeners.forEach((l) => l());
  }

  getMeta<T = Record<string, unknown>>(id: string): T | undefined {
    return this.meta.get(id) as T | undefined;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const mascotBus = new MascotBus();
