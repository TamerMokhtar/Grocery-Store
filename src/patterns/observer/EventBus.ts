/**
 * OBSERVER PATTERN (publish / subscribe)
 * --------------------------------------
 * Producers `emit` domain events without knowing who is listening; consumers
 * `on(...)` subscribe and get back an unsubscribe function.
 *
 * In FreshCart the Redux events middleware publishes "cart:added" etc. and the
 * toast bridge subscribes – the cart code never imports anything about toasts.
 */
type Handler<T> = (payload: T) => void;

export class EventBus<Events extends Record<string, unknown>> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private readonly handlers = new Map<keyof Events, Set<Handler<any>>>();

  on<K extends keyof Events>(event: K, handler: Handler<Events[K]>): () => void {
    const set = this.handlers.get(event) ?? new Set();
    set.add(handler);
    this.handlers.set(event, set);
    return () => set.delete(handler);
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    this.handlers.get(event)?.forEach((handler) => handler(payload));
  }
}

export interface AppEvents extends Record<string, unknown> {
  'cart:added': { productId: string; name: string };
  'wishlist:toggled': { productId: string; name: string; active: boolean };
  'order:placed': { orderId: string; total: number };
}

/** The app-wide bus. (A module-level instance is the simplest Singleton in JS/TS.) */
export const eventBus = new EventBus<AppEvents>();
