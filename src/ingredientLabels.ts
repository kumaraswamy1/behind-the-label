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
    description?: string;
}

/**
 * Curated list of commonly flagged E-numbers with human-readable names and
 * a concern tier. Only entries in this map get a concern badge.
 * All other additives are shown with no tier (purely informational).
 */
export const ADDITIVE_LABELS: Record<string, AdditiveLabel> = {
    // ── Artificial colours (azo dyes) ───────────────
    "en:e102": { name: "Tartrazine (E102)", tier: "warn", description: "Artificial yellow dye. May cause allergic reactions in some individuals." },
    "en:e104": { name: "Quinoline Yellow (E104)", tier: "warn", description: "Synthetic yellow food dye." },
    "en:e110": { name: "Sunset Yellow (E110)", tier: "warn", description: "Synthetic yellow/orange dye." },
    "en:e122": { name: "Carmoisine (E122)", tier: "warn", description: "Synthetic red dye." },
    "en:e124": { name: "Ponceau 4R (E124)", tier: "warn", description: "Synthetic red dye." },
    "en:e129": { name: "Allura Red (E129)", tier: "warn", description: "Synthetic red dye." },
    // ── Artificial sweeteners ───────────────────────
    "en:e950": { name: "Acesulfame K (E950)", tier: "warn", description: "Calorie-free artificial sweetener, 200x sweeter than sugar." },
    "en:e951": { name: "Aspartame (E951)", tier: "warn", description: "Artificial non-saccharide sweetener. Contains phenylalanine." },
    "en:e952": { name: "Cyclamate (E952)", tier: "warn", description: "Artificial sweetener, often banned in some countries." },
    "en:e954": { name: "Saccharin (E954)", tier: "warn", description: "One of the oldest artificial sweeteners." },
    "en:e955": { name: "Sucralose (E955)", tier: "warn", description: "Artificial sweetener made from sugar (Splenda)." },
    "en:e961": { name: "Neotame (E961)", tier: "warn", description: "Artificial sweetener, structurally similar to aspartame." },
    // ── Preservatives ───────────────────────────────
    "en:e249": { name: "Potassium Nitrite (E249)", tier: "warn", description: "Preservative used in cured meats to prevent botulism." },
    "en:e250": { name: "Sodium Nitrite (E250)", tier: "warn", description: "Preservative for meats. Can form carcinogenic nitrosamines when cooked at high heat." },
    "en:e251": { name: "Sodium Nitrate (E251)", tier: "warn", description: "Preservative used in meats and cheeses." },
    "en:e252": { name: "Potassium Nitrate (E252)", tier: "warn", description: "Preservative and colour fixative in meats." },
    "en:e210": { name: "Benzoic Acid (E210)", tier: "warn", description: "Preservative that prevents the growth of microbes." },
    "en:e211": { name: "Sodium Benzoate (E211)", tier: "warn", description: "Common preservative in acidic foods and drinks." },
    // ── Flavour enhancers ───────────────────────────
    "en:e621": { name: "MSG (E621)", tier: "warn", description: "Monosodium glutamate. Enhances umami flavour." },
    "en:e627": { name: "Disodium Guanylate (E627)", tier: "info", description: "Flavour enhancer often used with MSG." },
    "en:e631": { name: "Disodium Inosinate (E631)", tier: "info", description: "Flavour enhancer often used with MSG." },
    // ── Emulsifiers & Thickeners ────────────────────
    "en:e322": { name: "Lecithin (E322)", tier: "info", description: "Emulsifier typically derived from soy, sunflower, or egg." },
    "en:e412": { name: "Guar Gum (E412)", tier: "info", description: "Thickening agent extracted from guar beans." },
    "en:e415": { name: "Xanthan Gum (E415)", tier: "info", description: "Thickening agent produced by bacterial fermentation." },
    "en:e471": { name: "Mono- and diglycerides (E471)", tier: "info", description: "Emulsifier used to blend water and oil." },
    // ── Other ───────────────────────────────────────
    "en:e407": { name: "Carrageenan (E407)", tier: "warn", description: "Thickening agent from seaweed. May cause digestive inflammation in some." },
    "en:e171": { name: "Titanium Dioxide (E171)", tier: "warn", description: "White food colouring. Banned in the EU due to genotoxicity concerns." },
    "en:e330": { name: "Citric Acid (E330)", tier: "info", description: "Natural preservative and flavouring (sour taste)." },
    "en:e300": { name: "Vitamin C (E300)", tier: "info", description: "Ascorbic acid. Used as an antioxidant preservative." },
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
