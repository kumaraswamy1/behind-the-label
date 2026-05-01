import type { Product, NutrientKey } from "./types";
import { NUTRIENT_META } from "./types";

/**
 * Given an array of products and a nutrient key, returns the index of
 * the product with the "best" value for that nutrient.
 *
 * Returns -1 when no product has a numeric value.
 */
export function getBestIndex(
    products: Product[],
    key: NutrientKey
): number {
    const meta = NUTRIENT_META.find((m) => m.key === key);
    if (!meta) return -1;

    let bestIdx = -1;
    let bestVal: number | null = null;

    for (let i = 0; i < products.length; i++) {
        const val = products[i].nutriments[key];
        if (val === null) continue;
        if (
            bestVal === null ||
            (meta.higherIsBetter ? val > bestVal : val < bestVal)
        ) {
            bestVal = val;
            bestIdx = i;
        }
    }

    // Only highlight when there are at least 2 non-null values
    const filled = products.filter((p) => p.nutriments[key] !== null).length;
    return filled >= 2 ? bestIdx : -1;
}

/**
 * Format a nutrient value for display.
 * Returns the formatted string, or null if the value is missing to
 * indicate the caller should render a "—" placeholder.
 */
export function formatNutrient(
    val: number | null,
    unit: string
): string | null {
    if (val === null) return null;
    // Round to 1 decimal place for display
    const rounded = Math.round(val * 10) / 10;
    return `${rounded} ${unit}`;
}
