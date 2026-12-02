type CacheEntry = { value: string; expiresAt: number };
const store = new Map<string, CacheEntry>();

export function cacheGet(key: string): string | null {
  const item = store.get(key);
  if (!item) return null;
  if (item.expiresAt < Date.now()) { store.delete(key); return null; }
  return item.value;
}

export function cacheSet(key: string, value: string, ttlSec: number): void {
  store.set(key, { value, expiresAt: Date.now() + ttlSec * 1000 });
}

export function makeCacheKey(parts: unknown[]): string {
  return parts.map((p) => typeof p === 'string' ? p : JSON.stringify(p)).join('|');
}
