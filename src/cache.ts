/* ───────────────────────────────────
   In-memory cache for API responses
   Max 100 entries per cache (LRU eviction)
   ─────────────────────────────────── */

const MAX_CACHE_SIZE = 100;

function createLRUCache<T>() {
    const map = new Map<string, T>();

    return {
        get(key: string): T | undefined {
            const value = map.get(key);
            if (value !== undefined) {
                // Move to end (most recently used)
                map.delete(key);
                map.set(key, value);
            }
            return value;
        },
        set(key: string, value: T): void {
            if (map.has(key)) map.delete(key);
            map.set(key, value);
            // Evict oldest entries when over limit
            if (map.size > MAX_CACHE_SIZE) {
                const oldest = map.keys().next().value;
                if (oldest !== undefined) map.delete(oldest);
            }
        },
    };
}

const searchCache = createLRUCache<unknown>();
const productCache = createLRUCache<unknown>();

export function getSearchCache<T>(key: string): T | undefined {
    return searchCache.get(key) as T | undefined;
}

export function setSearchCache<T>(key: string, value: T): void {
    searchCache.set(key, value);
}

export function getProductCache<T>(key: string): T | undefined {
    return productCache.get(key) as T | undefined;
}

export function setProductCache<T>(key: string, value: T): void {
    productCache.set(key, value);
}
