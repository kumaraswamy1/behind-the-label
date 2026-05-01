/* ──────────────────────────────────────────────
   LabelCheck – TypeScript Interfaces & Types
   ────────────────────────────────────────────── */

// ─── Ingredient analysis (OFF taxonomy tags) ─────

/** OFF pre-computed, taxonomy-resolved tag arrays for a product. */
export interface IngredientAnalysis {
    /** e.g. ["en:vegan", "en:palm-oil-free"] */
    ingredientsTags: string[];
    /** e.g. ["en:eggs", "en:milk"] */
    allergensTags: string[];
    /** e.g. ["en:e102", "en:e951"] */
    additivesTags: string[];
}

// ─── Normalised domain model ───────────────────

export interface Nutriments {
    "energy-kcal_100g": number | null;
    proteins_100g: number | null;
    fat_100g: number | null;
    sugars_100g: number | null;
    sodium_100g: number | null;
}

export interface Product {
    code: string;
    product_name: string;
    brands: string;
    image_small_url: string;
    image_url: string;
    nutriments: Nutriments;
    nutrition_grades: string | null; // a-e
    nova_group: number | null; // 1-4
    ingredients_text: string;
    allergens: string;
    traces: string;
    /** OFF taxonomy-resolved tag arrays — never parsed client-side */
    analysis: IngredientAnalysis;
}

// ─── Open Food Facts API response shapes ───────

export interface OFFSearchProduct {
    code?: string;
    product_name?: string;
    brands?: string;
    image_small_url?: string;
}

export interface OFFSearchResponse {
    count: number;
    page: number;
    page_size: number;
    products: OFFSearchProduct[];
}

export interface OFFProductDetail {
    code?: string;
    product_name?: string;
    brands?: string;
    image_small_url?: string;
    image_url?: string;
    nutriments?: Record<string, unknown>;
    nutrition_grades?: string;
    nova_group?: number;
    ingredients_text?: string;
    allergens?: string;
    traces?: string;
    serving_quantity?: number;
    ingredients_analysis_tags?: string[];
    allergens_tags?: string[];
    additives_tags?: string[];
}

export interface OFFProductResponse {
    status: number;
    product: OFFProductDetail;
}

// ─── Nutrient metadata used for rendering ──────

export type NutrientKey = keyof Nutriments;

export interface NutrientMeta {
    key: NutrientKey;
    label: string;
    unit: string;
    /** true → higher is better  /  false → lower is better */
    higherIsBetter: boolean;
}

export const NUTRIENT_META: NutrientMeta[] = [
    { key: "energy-kcal_100g", label: "Calories", unit: "kcal", higherIsBetter: false },
    { key: "proteins_100g", label: "Protein", unit: "g", higherIsBetter: true },
    { key: "fat_100g", label: "Fat", unit: "g", higherIsBetter: false },
    { key: "sugars_100g", label: "Sugar", unit: "g", higherIsBetter: false },
    { key: "sodium_100g", label: "Sodium", unit: "g", higherIsBetter: false },
];

// ─── Theme ─────────────────────────────────────

export type Theme = "dark" | "light";
