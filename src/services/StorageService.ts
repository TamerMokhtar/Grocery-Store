/**
 * SINGLETON + ADAPTER PATTERNS
 * ----------------------------
 * - Singleton: exactly one StorageService exists, reachable via `getInstance()`.
 * - Adapter: it wraps the browser's `localStorage` (string-only, can throw, absent
 *   in tests/SSR) behind a small typed JSON API the rest of the app depends on.
 *   Swap in sessionStorage, IndexedDB or a server later without touching callers.
 */
const PREFIX = 'freshcart:';

export class StorageService {
  private static instance: StorageService | undefined;

  private constructor() {}

  static getInstance(): StorageService {
    StorageService.instance ??= new StorageService();
    return StorageService.instance;
  }

  get<T>(key: string, fallback: T): T {
    try {
      if (typeof localStorage === 'undefined') return fallback;
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  }

  set<T>(key: string, value: T): void {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* storage full or blocked – persistence is best-effort */
    }
  }

  remove(key: string): void {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(PREFIX + key);
    } catch {
      /* ignore */
    }
  }
}
