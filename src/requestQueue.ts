/* ─────────────────────────────────────────────
   Search request queue – 10 req/min throttle
   ───────────────────────────────────────────── */

const WINDOW_MS = 60_000; // 1 minute
const MAX_SEARCH_REQ = 30;

const timestamps: number[] = [];

/**
 * Returns true if we can make a search request right now.
 * Call `recordSearchRequest()` after the fetch is initiated.
 */
export function canMakeSearchRequest(): boolean {
    pruneOld();
    return timestamps.length < MAX_SEARCH_REQ;
}

/** Records a search request timestamp. */
export function recordSearchRequest(): void {
    timestamps.push(Date.now());
}

/** Returns ms until the next slot opens, or 0 if available now. */
export function msUntilNextSlot(): number {
    pruneOld();
    if (timestamps.length < MAX_SEARCH_REQ) return 0;
    const oldest = timestamps[0];
    return Math.max(0, oldest + WINDOW_MS - Date.now());
}

function pruneOld() {
    const cutoff = Date.now() - WINDOW_MS;
    while (timestamps.length > 0 && timestamps[0] < cutoff) {
        timestamps.shift();
    }
}
