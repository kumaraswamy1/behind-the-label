/**
 * ingredientLabels.ts
 *
 * Pure mapping file — zero logic, zero text parsing.
 * Maps Open Food Facts taxonomy tag strings to human-readable display metadata.
 * The OFF backend has already resolved synonyms, OCR typos, and multi-lingual
 * text before producing these tags. We are strictly a presentation layer.
 */

// ─── Suitability tags (ingredients_analysis_tags) ────────────────────────────

export type Sentiment = "good" | "warn" | "bad" | "unknown";

export interface SuitabilityLabel {
    label: string;
    icon: string;
    sentiment: Sentiment;
}

export const SUITABILITY_LABELS: Record<string, SuitabilityLabel> = {
    "en:vegan": { label: "Vegan", icon: "🌱", sentiment: "good" },
    "en:non-vegan": { label: "Not Vegan", icon: "🚫", sentiment: "bad" },
    "en:maybe-vegan": { label: "May Not Be Vegan", icon: "❓", sentiment: "unknown" },
    "en:vegetarian": { label: "Vegetarian", icon: "🥦", sentiment: "good" },
    "en:non-vegetarian": { label: "Not Vegetarian", icon: "🍖", sentiment: "bad" },
    "en:maybe-vegetarian": { label: "May Not Be Vegetarian", icon: "❓", sentiment: "unknown" },
    "en:palm-oil-free": { label: "Palm Oil Free", icon: "✅", sentiment: "good" },
    "en:palm-oil": { label: "Contains Palm Oil", icon: "⚠️", sentiment: "warn" },
    "en:may-contain-palm-oil": { label: "May Contain Palm Oil", icon: "❓", sentiment: "unknown" },
};

// ─── Allergen tags (allergens_tags) ──────────────────────────────────────────

export const ALLERGEN_LABELS: Record<string, string> = {
    "en:eggs": "Eggs",
    "en:milk": "Milk",
    "en:gluten": "Gluten",
    "en:soybeans": "Soy",
    "en:nuts": "Tree Nuts",
    "en:peanuts": "Peanuts",
    "en:fish": "Fish",
    "en:crustaceans": "Crustaceans",
    "en:molluscs": "Molluscs",
    "en:celery": "Celery",
    "en:mustard": "Mustard",
    "en:sesame-seeds": "Sesame",
    "en:sulphur-dioxide-and-sulphites": "Sulphites",
    "en:lupin": "Lupin",
};

// ─── Additive tags (additives_tags) ──────────────────────────────────────────

export type AdditiveTier = "info" | "warn";

export interface AdditiveLabel {
    name: string;
    tier: AdditiveTier;
}

/**
 * Curated list of commonly flagged E-numbers with human-readable names and
 * a concern tier. Only entries in this map get a concern badge.
 * All other additives are shown with no tier (purely informational).
 */
export const ADDITIVE_LABELS: Record<string, AdditiveLabel> = {
    // ── Artificial colours (azo dyes) ───────────────
    "en:e102": { name: "Tartrazine (E102)", tier: "warn" },
    "en:e104": { name: "Quinoline Yellow (E104)", tier: "warn" },
    "en:e110": { name: "Sunset Yellow (E110)", tier: "warn" },
    "en:e122": { name: "Carmoisine (E122)", tier: "warn" },
    "en:e124": { name: "Ponceau 4R (E124)", tier: "warn" },
    "en:e129": { name: "Allura Red (E129)", tier: "warn" },
    // ── Artificial sweeteners ───────────────────────
    "en:e950": { name: "Acesulfame K (E950)", tier: "warn" },
    "en:e951": { name: "Aspartame (E951)", tier: "warn" },
    "en:e952": { name: "Cyclamate (E952)", tier: "warn" },
    "en:e954": { name: "Saccharin (E954)", tier: "warn" },
    "en:e955": { name: "Sucralose (E955)", tier: "warn" },
    "en:e961": { name: "Neotame (E961)", tier: "warn" },
    // ── Preservatives ───────────────────────────────
    "en:e249": { name: "Potassium Nitrite (E249)", tier: "warn" },
    "en:e250": { name: "Sodium Nitrite (E250)", tier: "warn" },
    "en:e251": { name: "Sodium Nitrate (E251)", tier: "warn" },
    "en:e252": { name: "Potassium Nitrate (E252)", tier: "warn" },
    "en:e210": { name: "Benzoic Acid (E210)", tier: "warn" },
    "en:e211": { name: "Sodium Benzoate (E211)", tier: "warn" },
    // ── Flavour enhancers ───────────────────────────
    "en:e621": { name: "MSG (E621)", tier: "warn" },
    "en:e627": { name: "Disodium Guanylate (E627)", tier: "info" },
    "en:e631": { name: "Disodium Inosinate (E631)", tier: "info" },
    // ── Other ───────────────────────────────────────
    "en:e407": { name: "Carrageenan (E407)", tier: "warn" },
    "en:e171": { name: "Titanium Dioxide (E171)", tier: "warn" },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Format an unknown additive tag into a clean UI label.
 * Strips the "en:" prefix and uppercases the E-number portion.
 *
 * "en:e415" → "E415"
 * "en:e471" → "E471"
 * "fr:e160a" → "E160a"
 */
export function formatUnknownAdditive(tag: string): string {
    // Strip any language prefix (e.g. "en:", "fr:", "de:")
    const withoutLocale = tag.replace(/^[a-z]{2}:/, "");
    // If it matches an E-number pattern, capitalize the E
    if (/^e\d/i.test(withoutLocale)) {
        return withoutLocale.charAt(0).toUpperCase() + withoutLocale.slice(1);
    }
    // Fallback: title-case with hyphens replaced by spaces
    return withoutLocale
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
}

/** Sentiment → Tailwind colour utility classes */
export function sentimentClasses(sentiment: Sentiment): { bg: string; text: string; border: string } {
    switch (sentiment) {
        case "good": return { bg: "bg-emerald-50 dark:bg-emerald-500/10", text: "text-emerald-700 dark:text-emerald-400", border: "border-emerald-200 dark:border-emerald-500/20" };
        case "warn": return { bg: "bg-amber-50 dark:bg-amber-500/10", text: "text-amber-700 dark:text-amber-400", border: "border-amber-200 dark:border-amber-500/20" };
        case "bad": return { bg: "bg-red-50 dark:bg-red-500/10", text: "text-red-700 dark:text-red-400", border: "border-red-200 dark:border-red-500/20" };
        case "unknown": return { bg: "bg-gray-50 dark:bg-gray-800/40", text: "text-gray-600 dark:text-gray-400", border: "border-gray-200 dark:border-gray-700" };
    }
}
