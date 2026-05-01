import { describe, it, expect } from "vitest";
import { getBestIndex, formatNutrient } from "./nutrientUtils";
import type { Product } from "./types";

// ─── helper factory ─────────────────────────────

function makeProduct(
    overrides: Partial<Product["nutriments"]> = {},
    name = "Test"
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
        analysis: {
            ingredientsTags: [],
            allergensTags: [],
            additivesTags: [],
        },
    };
}

// ─── getBestIndex ───────────────────────────────

describe("getBestIndex", () => {
    it("returns the index with the HIGHEST protein (higher is better)", () => {
        const products: Product[] = [
            makeProduct({ proteins_100g: 5 }, "Low"),
            makeProduct({ proteins_100g: 20 }, "High"),
            makeProduct({ proteins_100g: 12 }, "Mid"),
        ];
        expect(getBestIndex(products, "proteins_100g")).toBe(1);
    });

    it("returns the index with the LOWEST calories (lower is better)", () => {
        const products: Product[] = [
            makeProduct({ "energy-kcal_100g": 350 }, "High"),
            makeProduct({ "energy-kcal_100g": 120 }, "Low"),
        ];
        expect(getBestIndex(products, "energy-kcal_100g")).toBe(1);
    });

    it("returns the index with the LOWEST fat (lower is better)", () => {
        const products: Product[] = [
            makeProduct({ fat_100g: 2 }, "Lean"),
            makeProduct({ fat_100g: 15 }, "Greasy"),
            makeProduct({ fat_100g: 8 }, "Medium"),
        ];
        expect(getBestIndex(products, "fat_100g")).toBe(0);
    });

    it("returns the index with the LOWEST sugar (lower is better)", () => {
        const products: Product[] = [
            makeProduct({ sugars_100g: 30 }, "Sweet"),
            makeProduct({ sugars_100g: 5 }, "Light"),
        ];
        expect(getBestIndex(products, "sugars_100g")).toBe(1);
    });

    it("returns the index with the LOWEST sodium (lower is better)", () => {
        const products: Product[] = [
            makeProduct({ sodium_100g: 1.2 }, "Salty"),
            makeProduct({ sodium_100g: 0.1 }, "Bland"),
        ];
        expect(getBestIndex(products, "sodium_100g")).toBe(1);
    });

    it("returns -1 when all values are null", () => {
        const products: Product[] = [makeProduct({}, "A"), makeProduct({}, "B")];
        expect(getBestIndex(products, "proteins_100g")).toBe(-1);
    });

    it("returns -1 when only one product has a value (needs >= 2 to highlight)", () => {
        const products: Product[] = [
            makeProduct({ fat_100g: 10 }, "Only one"),
            makeProduct({}, "Null"),
        ];
        expect(getBestIndex(products, "fat_100g")).toBe(-1);
    });

    it("handles a mix of null and numeric values correctly", () => {
        const products: Product[] = [
            makeProduct({ sugars_100g: null }, "No data"),
            makeProduct({ sugars_100g: 8 }, "Some"),
            makeProduct({ sugars_100g: 3 }, "Less"),
        ];
        expect(getBestIndex(products, "sugars_100g")).toBe(2);
    });
});

// ─── formatNutrient ─────────────────────────────

describe("formatNutrient", () => {
    it("returns null for null value", () => {
        expect(formatNutrient(null, "g")).toBeNull();
    });

    it("formats a number with its unit", () => {
        expect(formatNutrient(12.34, "g")).toBe("12.3 g");
    });

    it("rounds to 1 decimal place", () => {
        expect(formatNutrient(3.456, "kcal")).toBe("3.5 kcal");
    });

    it("handles zero", () => {
        expect(formatNutrient(0, "g")).toBe("0 g");
    });
});
