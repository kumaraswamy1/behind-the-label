/**
 * LabelCheck — App-wide constants
 *
 * Import these wherever you need the brand name, tagline, or
 * other global configuration so that future rebrands only
 * require changes here.
 */

export const APP_NAME = "BehindTheLabel" as const;
export const TAGLINE = "The truth in every bite." as const;

/** Zustand localStorage key */
export const STORE_KEY = "behindthelabel-store" as const;

/** Old key kept for migration */
export const LEGACY_STORE_KEY = "labelcheck-store" as const;

/** User-Agent header sent with all Open Food Facts requests */
export const USER_AGENT = "BehindTheLabel/1.0 (https://github.com/behindthelabel)" as const;

/** Maximum products in a single comparison */
export const MAX_PRODUCTS = 3 as const;

/** Maximum search history entries */
export const MAX_HISTORY = 12 as const;

// ─── Feature flags ───────────────────────────────────────────────────────────

/**
 * Flip any flag to `false` to hide a section without deleting code.
 * Re-enable by setting it back to `true`.
 */
export const FEATURES = {
    /** "Our Take" auto-generated nutrition verdict panel */
    VERDICT: false,
    /** 🔬 Ingredient Analysis panel (OFF taxonomy tags) */
    INGREDIENT_ANALYSIS: true,
} as const;
