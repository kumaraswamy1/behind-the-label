import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product, Theme } from "./types";
import {
    STORE_KEY,
    LEGACY_STORE_KEY,
    MAX_PRODUCTS,
    MAX_HISTORY,
} from "./constants";

interface AppState {
    // ─── Products ─────────────────────────────────
    selectedProducts: Product[];
    addProduct: (p: Product) => void;
    removeProduct: (code: string) => void;
    clearProducts: () => void;
    setProducts: (products: Product[]) => void;

    // ─── Search history ───────────────────────────
    searchHistory: string[];
    addSearchTerm: (term: string) => void;
    clearHistory: () => void;

    // ─── Theme ────────────────────────────────────
    theme: Theme;
    toggleTheme: () => void;
}

// ─── URL helpers ────────────────────────────────

function slugify(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 40);
}

/** Encode a product as `product-name_barcode` for the URL. */
function encodeProductForUrl(p: Product): string {
    return `${slugify(p.product_name)}_${p.code}`;
}

/** Decode `product-name_barcode` → barcode string. */
function decodeProductFromUrl(segment: string): string {
    const underscoreIdx = segment.lastIndexOf("_");
    if (underscoreIdx === -1) return segment; // fallback: bare barcode
    return segment.slice(underscoreIdx + 1);
}

function syncUrlFromProducts(products: Product[]) {
    const url = new URL(window.location.href);
    if (products.length > 0) {
        url.searchParams.set(
            "compare",
            products.map(encodeProductForUrl).join(",")
        );
    } else {
        url.searchParams.delete("compare");
    }
    window.history.replaceState({}, "", url.toString());
}

/** Read barcodes from the URL on initial load. */
export function getBarcodesFromUrl(): string[] {
    try {
        const params = new URLSearchParams(window.location.search);
        const raw = params.get("compare");
        if (!raw) return [];
        return raw
            .split(",")
            .map((s) => decodeProductFromUrl(decodeURIComponent(s.trim())))
            .filter((b) => /^\d+$/.test(b));
    } catch {
        return []; // malformed URL — fail gracefully
    }
}

// ─── localStorage migration ──────────────────────
// (also handled in index.html FOUC script, but belt-and-suspenders here)
function migrateStorage() {
    try {
        if (
            localStorage.getItem(LEGACY_STORE_KEY) &&
            !localStorage.getItem(STORE_KEY)
        ) {
            localStorage.setItem(
                STORE_KEY,
                localStorage.getItem(LEGACY_STORE_KEY)!
            );
        }
    } catch { /* noop */ }
}
migrateStorage();

// ─── Store ──────────────────────────────────────

export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            // ── Products ─────────────
            selectedProducts: [],

            addProduct: (p) =>
                set((s) => {
                    if (s.selectedProducts.length >= MAX_PRODUCTS) return s;
                    if (s.selectedProducts.some((x) => x.code === p.code)) return s;
                    const next = [...s.selectedProducts, p];
                    syncUrlFromProducts(next);
                    return { selectedProducts: next };
                }),

            removeProduct: (code) =>
                set((s) => {
                    const next = s.selectedProducts.filter((x) => x.code !== code);
                    syncUrlFromProducts(next);
                    return { selectedProducts: next };
                }),

            clearProducts: () =>
                set(() => {
                    syncUrlFromProducts([]);
                    return { selectedProducts: [] };
                }),

            setProducts: (products) =>
                set(() => {
                    syncUrlFromProducts(products);
                    return { selectedProducts: products };
                }),

            // ── Search history ───────
            searchHistory: [],

            addSearchTerm: (term) =>
                set((s) => {
                    const lower = term.trim().toLowerCase();
                    if (!lower) return s;
                    const filtered = s.searchHistory.filter((t) => t !== lower);
                    return {
                        searchHistory: [lower, ...filtered].slice(0, MAX_HISTORY),
                    };
                }),

            clearHistory: () => set({ searchHistory: [] }),

            // ── Theme ────────────────
            theme: "dark",
            toggleTheme: () =>
                set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
        }),
        {
            name: STORE_KEY,
            partialize: (state) => ({
                selectedProducts: state.selectedProducts,
                searchHistory: state.searchHistory,
                theme: state.theme,
            }),
        }
    )
);
