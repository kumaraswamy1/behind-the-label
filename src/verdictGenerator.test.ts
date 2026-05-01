import { describe, it, expect } from "vitest";
import { generateVerdict } from "./verdictGenerator";
import type { Product } from "./types";

// ─── factory ────────────────────────────────────────────────────────────────

function makeProduct(
    name: string,
    overrides: Partial<Product["nutriments"]> = {}
): Product {
    return {
        code: Math.random().toString(36).slice(2, 10),
        product_name: name,
        brands: "Brand",
        image_small_url: "",
        image_url: "",
        nutriments: {
            "energy-kcal_100g": null,
            proteins_100g: null,
            fat_100g: null,
            sugars_100g: null,
            sodium_100g: null,
            ...overrides,
        },
        nutrition_grades: null,
        nova_group: null,
        ingredients_text: "",
        allergens: "",
        traces: "",
        analysis: { ingredientsTags: [], allergensTags: [], additivesTags: [] },
    };
}

// ─── generateVerdict ─────────────────────────────────────────────────────────

describe("generateVerdict", () => {
    it("returns empty array for 0 products", () => {
        expect(generateVerdict([])).toEqual([]);
    });

    it("returns empty array for 1 product", () => {
        expect(generateVerdict([makeProduct("Solo")])).toEqual([]);
    });

    it("returns the tie-breaker insight when all nutrients are equal", () => {
        const a = makeProduct("A", { sugars_100g: 5, proteins_100g: 5, fat_100g: 5, "energy-kcal_100g": 100 });
        const b = makeProduct("B", { sugars_100g: 5, proteins_100g: 5, fat_100g: 5, "energy-kcal_100g": 100 });
        const insights = generateVerdict([a, b]);
        expect(insights).toHaveLength(1);
        expect(insights[0].emoji).toBe("🤝");
    });

    it("detects meaningful sugar difference (≥3g)", () => {
        const high = makeProduct("HighSugar", { sugars_100g: 20 });
        const low = makeProduct("LowSugar", { sugars_100g: 5 });
        const insights = generateVerdict([high, low]);
        const sugarInsight = insights.find(i => i.emoji === "⚠️");
        expect(sugarInsight).toBeDefined();
        expect(sugarInsight!.text).toContain("HighSugar");
        expect(sugarInsight!.text).toContain("LowSugar");
    });

    it("ignores small sugar difference (<3g)", () => {
        const a = makeProduct("A", { sugars_100g: 10 });
        const b = makeProduct("B", { sugars_100g: 8.5 });
        const insights = generateVerdict([a, b]);
        expect(insights.every(i => i.emoji !== "⚠️")).toBe(true);
    });

    it("detects meaningful protein difference (≥3g)", () => {
        const high = makeProduct("HighProtein", { proteins_100g: 25 });
        const low = makeProduct("LowProtein", { proteins_100g: 5 });
        const insights = generateVerdict([high, low]);
        const proteinInsight = insights.find(i => i.emoji === "💪");
        expect(proteinInsight).toBeDefined();
        expect(proteinInsight!.text).toContain("HighProtein");
    });

    it("detects meaningful fat difference (≥3g)", () => {
        const high = makeProduct("ButterBiscuit", { fat_100g: 18 });
        const low = makeProduct("RiceWafer", { fat_100g: 2 });
        const insights = generateVerdict([high, low]);
        expect(insights.some(i => i.emoji === "🧈")).toBe(true);
    });

    it("detects meaningful calorie difference (≥50 kcal)", () => {
        const high = makeProduct("Cola", { "energy-kcal_100g": 420 });
        const low = makeProduct("Water", { "energy-kcal_100g": 0 });
        const insights = generateVerdict([high, low]);
        expect(insights.some(i => i.emoji === "🔥")).toBe(true);
    });

    it("ignores small calorie difference (<50 kcal)", () => {
        const a = makeProduct("A", { "energy-kcal_100g": 100 });
        const b = makeProduct("B", { "energy-kcal_100g": 90 });
        const insights = generateVerdict([a, b]);
        expect(insights.every(i => i.emoji !== "🔥")).toBe(true);
    });

    it("skips comparisons when a nutrient is null for a product", () => {
        // Only one product has sugar — not comparable
        const a = makeProduct("A", { sugars_100g: 20 });
        const b = makeProduct("B", { sugars_100g: null });
        const insights = generateVerdict([a, b]);
        expect(insights.every(i => i.emoji !== "⚠️")).toBe(true);
    });

    it("truncates very long product names in insight text", () => {
        const longName = "Super Long Fancy Product Name That Goes On Forever";
        const a = makeProduct(longName, { sugars_100g: 30 });
        const b = makeProduct("Short", { sugars_100g: 1 });
        const insights = generateVerdict([a, b]);
        const sugarInsight = insights.find(i => i.emoji === "⚠️");
        expect(sugarInsight).toBeDefined();
        // Truncated name should not appear in full
        expect(sugarInsight!.text).not.toContain(longName);
        // Should contain the truncated version with ellipsis
        expect(sugarInsight!.text).toContain("…");
    });

    it("handles empty product name gracefully", () => {
        const a = makeProduct("", { sugars_100g: 20 });
        const b = makeProduct("B", { sugars_100g: 1 });
        const insights = generateVerdict([a, b]);
        const sugarInsight = insights.find(i => i.emoji === "⚠️");
        expect(sugarInsight).toBeDefined();
        expect(sugarInsight!.text).toContain("This product");
    });

    it("works with 3 products and identifies best across all", () => {
        const a = makeProduct("A", { proteins_100g: 30 });
        const b = makeProduct("B", { proteins_100g: 10 });
        const c = makeProduct("C", { proteins_100g: 5 });
        const insights = generateVerdict([a, b, c]);
        const proteinInsight = insights.find(i => i.emoji === "💪");
        expect(proteinInsight).toBeDefined();
        expect(proteinInsight!.text).toContain("A"); // A has the highest
    });
});
