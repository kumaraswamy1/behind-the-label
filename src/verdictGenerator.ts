import type { Product } from "./types";

interface VerdictInsight {
    emoji: string;
    text: string;
}

/** Truncate product names so insight sentences stay readable. */
function shortName(name: string, max = 22): string {
    if (!name) return "This product";
    return name.length > max ? name.slice(0, max).trimEnd() + "…" : name;
}

/**
 * Generates scannable insights comparing the products'
 * nutritional data.  Returns an empty array when fewer
 * than 2 products are selected.
 */
export function generateVerdict(products: Product[]): VerdictInsight[] {
    if (products.length < 2) return [];

    const insights: VerdictInsight[] = [];

    // ─── Sugar comparison ───────────────────────
    const sugarEntries = products
        .map((p) => ({ name: p.product_name, val: p.nutriments.sugars_100g }))
        .filter((e) => e.val !== null) as { name: string; val: number }[];

    if (sugarEntries.length >= 2) {
        const sorted = [...sugarEntries].sort((a, b) => b.val - a.val);
        const high = sorted[0];
        const low = sorted[sorted.length - 1];
        if (high.val - low.val >= 3) {
            insights.push({
                emoji: "⚠️",
                text: `${shortName(high.name)} has ${high.val}g sugar vs just ${low.val}g in ${shortName(low.name)}`,
            });
        }
    }

    // ─── Protein comparison ─────────────────────
    const proteinEntries = products
        .map((p) => ({ name: p.product_name, val: p.nutriments.proteins_100g }))
        .filter((e) => e.val !== null) as { name: string; val: number }[];

    if (proteinEntries.length >= 2) {
        const sorted = [...proteinEntries].sort((a, b) => b.val - a.val);
        const high = sorted[0];
        const low = sorted[sorted.length - 1];
        if (high.val - low.val >= 3) {
            insights.push({
                emoji: "💪",
                text: `${shortName(high.name)} leads on protein with ${high.val}g vs ${low.val}g`,
            });
        }
    }

    // ─── Fat comparison ─────────────────────────
    const fatEntries = products
        .map((p) => ({ name: p.product_name, val: p.nutriments.fat_100g }))
        .filter((e) => e.val !== null) as { name: string; val: number }[];

    if (fatEntries.length >= 2) {
        const sorted = [...fatEntries].sort((a, b) => b.val - a.val);
        const high = sorted[0];
        const low = sorted[sorted.length - 1];
        if (high.val - low.val >= 3) {
            insights.push({
                emoji: "🧈",
                text: `${shortName(high.name)} has ${high.val}g fat — ${shortName(low.name)} keeps it at ${low.val}g`,
            });
        }
    }

    // ─── Calorie comparison ─────────────────────
    const calEntries = products
        .map((p) => ({
            name: p.product_name,
            val: p.nutriments["energy-kcal_100g"],
        }))
        .filter((e) => e.val !== null) as { name: string; val: number }[];

    if (calEntries.length >= 2) {
        const sorted = [...calEntries].sort((a, b) => b.val - a.val);
        const high = sorted[0];
        const low = sorted[sorted.length - 1];
        if (high.val - low.val >= 50) {
            insights.push({
                emoji: "🔥",
                text: `${shortName(high.name)} has ${high.val} kcal vs ${low.val} kcal in ${shortName(low.name)}`,
            });
        }
    }

    if (insights.length === 0) {
        insights.push({
            emoji: "🤝",
            text: "These products are surprisingly close — pick whichever tastes better!",
        });
    }

    return insights;
}
