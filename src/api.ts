import toast from "react-hot-toast";
import type {
    OFFSearchResponse,
    OFFSearchProduct,
    OFFProductResponse,
    Product,
    Nutriments,
} from "./types";
import {
    getSearchCache,
    setSearchCache,
    getProductCache,
    setProductCache,
} from "./cache";
import {
    canMakeSearchRequest,
    recordSearchRequest,
    msUntilNextSlot,
} from "./requestQueue";
import { USER_AGENT } from "./constants";

// ─── helpers ────────────────────────────────────

/** Strip HTML tags and common entities — defence-in-depth against XSS. */
function sanitize(raw: string | undefined | null): string {
    if (!raw) return "";
    return raw
        .replace(/<[^>]*>/g, "") // Strip HTML tags
        .replace(/&[a-z0-9#]+;/gi, "") // Strip HTML entities (e.g., &nbsp;, &quot;)
        .trim();
}

function toNumber(val: unknown): number | null {
    if (val === null || val === undefined || val === "") return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
}

/**
 * Normalise a single nutrient.
 * If the _100g value exists, use it directly.
 * Otherwise fall back to: (100 / serving_quantity) × nutrient_serving.
 */
function resolveNutrient(
    raw: Record<string, unknown> | undefined,
    base: string,
    servingQty: number | null
): number | null {
    // Try _100g first
    const per100 = toNumber(raw?.[`${base}_100g`]);
    if (per100 !== null) return per100;

    // Fallback: use _serving + serving_quantity
    const perServing = toNumber(raw?.[`${base}_serving`]);
    if (perServing !== null && servingQty && servingQty > 0) {
        return (100 / servingQty) * perServing;
    }

    return null;
}

function normaliseNutriments(
    raw?: Record<string, unknown>,
    servingQty?: number
): Nutriments {
    const sq = servingQty && servingQty > 0 ? servingQty : null;
    return {
        "energy-kcal_100g": resolveNutrient(raw, "energy-kcal", sq),
        proteins_100g: resolveNutrient(raw, "proteins", sq),
        fat_100g: resolveNutrient(raw, "fat", sq),
        sugars_100g: resolveNutrient(raw, "sugars", sq),
        sodium_100g: resolveNutrient(raw, "sodium", sq),
    };
}

// ─── retry logic for transient errors ───────────

/** HTTP status codes that are safe to retry (transient server errors). */
const RETRYABLE_STATUS = new Set([502, 503, 504]);
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000; // 1s → 2s → 4s exponential backoff

/**
 * Fetch with automatic retry on transient server errors (502/503/504).
 * Uses exponential backoff between attempts.
 */
async function fetchWithRetry(
    url: string,
    init: RequestInit,
    retries = MAX_RETRIES
): Promise<Response> {
    let lastResponse: Response | undefined;

    for (let attempt = 0; attempt <= retries; attempt++) {
        // If the signal is already aborted, bail out immediately
        if (init.signal?.aborted) {
            throw new DOMException("The operation was aborted.", "AbortError");
        }

        const res = await fetch(url, init);

        if (!RETRYABLE_STATUS.has(res.status)) {
            return res; // success or non-retryable error
        }

        lastResponse = res;

        // Don't wait after the last attempt
        if (attempt < retries) {
            const delay = BASE_DELAY_MS * 2 ** attempt;
            await new Promise((resolve, reject) => {
                const timer = setTimeout(resolve, delay);
                // Respect abort signal during the wait
                init.signal?.addEventListener(
                    "abort",
                    () => {
                        clearTimeout(timer);
                        reject(
                            new DOMException(
                                "The operation was aborted.",
                                "AbortError"
                            )
                        );
                    },
                    { once: true }
                );
            });
        }
    }

    // All retries exhausted — return the last response so callers can inspect status
    return lastResponse!;
}

// ─── search ─────────────────────────────────────

export class RateLimitError extends Error {
    constructor(waitMs: number) {
        super(
            `Rate limit reached. Try again in ${Math.ceil(waitMs / 1000)} seconds.`
        );
        this.name = "RateLimitError";
    }
}

export async function searchProducts(
    term: string,
    signal?: AbortSignal
): Promise<OFFSearchProduct[]> {
    const key = term.trim().toLowerCase();
    if (!key) return [];

    // Cache check
    const cached = getSearchCache<OFFSearchProduct[]>(key);
    if (cached) return cached;

    // Rate-limit gate
    if (!canMakeSearchRequest()) {
        const wait = msUntilNextSlot();
        toast.error(
            `Search rate limit reached. Try again in ${Math.ceil(wait / 1000)}s.`,
            { id: "rate-limit" }
        );
        throw new RateLimitError(wait);
    }

    recordSearchRequest();

    const url = `/off-api/cgi/search.pl?search_terms=${encodeURIComponent(
        key
    )}&search_simple=1&action=process&json=1&page_size=6`;

    const res = await fetchWithRetry(url, {
        headers: { "User-Agent": USER_AGENT },
        signal,
    });

    if (res.status === 429) {
        toast.error("Too many requests — the API asked us to slow down.", {
            id: "http-429",
        });
        throw new Error("HTTP 429 — rate limited by server");
    }

    if (RETRYABLE_STATUS.has(res.status)) {
        toast.error(
            "The food database is temporarily unavailable. Please try again in a minute.",
            { id: "http-503" }
        );
        throw new Error(`Search failed: server returned ${res.status} after retries`);
    }

    if (!res.ok) {
        toast.error(`Search failed (HTTP ${res.status}).`);
        throw new Error(`Search failed: ${res.status}`);
    }

    const contentType = res.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("API returned non-JSON response:", text.substring(0, 200));
        toast.error("The food database is currently overloaded. Please try again later.");
        throw new Error("API returned non-JSON response");
    }

    const data: OFFSearchResponse = await res.json();
    const products = data.products ?? [];
    setSearchCache(key, products);
    return products;
}

// ─── product detail ─────────────────────────────

export async function fetchProduct(barcode: string): Promise<Product> {
    const cached = getProductCache<Product>(barcode);
    if (cached) return cached;

    const url = `/off-api/api/v0/product/${barcode}.json`;
    const res = await fetchWithRetry(url, {
        headers: { "User-Agent": USER_AGENT },
    });

    if (res.status === 429) {
        toast.error("Too many requests — the API asked us to slow down.", {
            id: "http-429",
        });
        throw new Error("HTTP 429 — rate limited by server");
    }

    if (RETRYABLE_STATUS.has(res.status)) {
        toast.error(
            "The food database is temporarily unavailable. Please try again in a minute.",
            { id: "http-503" }
        );
        throw new Error(`Product fetch failed: server returned ${res.status} after retries`);
    }

    if (!res.ok) {
        toast.error(`Failed to fetch product (HTTP ${res.status}).`);
        throw new Error(`Product fetch failed: ${res.status}`);
    }

    const contentType = res.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("API returned non-JSON response:", text.substring(0, 200));
        toast.error("The food database is currently overloaded. Please try again later.");
        throw new Error("API returned non-JSON response");
    }

    const data: OFFProductResponse = await res.json();

    if (data.status === 0 || !data.product) {
        toast.error("Product not found for that barcode.");
        throw new Error(`Product not found: ${barcode}`);
    }

    const p = data.product;

    const product: Product = {
        code: p.code ?? barcode,
        product_name: sanitize(p.product_name) || "Unknown Product",
        brands: sanitize(p.brands) || "Unknown Brand",
        image_small_url: p.image_small_url ?? "",
        image_url: p.image_url ?? "",
        nutriments: normaliseNutriments(p.nutriments, p.serving_quantity),
        nutrition_grades: p.nutrition_grades ?? null,
        nova_group: p.nova_group ?? null,
        ingredients_text: sanitize(p.ingredients_text),
        allergens: sanitize(p.allergens),
        traces: sanitize(p.traces),
        analysis: {
            ingredientsTags: p.ingredients_analysis_tags ?? [],
            allergensTags: p.allergens_tags ?? [],
            additivesTags: p.additives_tags ?? [],
        },
    };

    setProductCache(barcode, product);
    return product;
}
