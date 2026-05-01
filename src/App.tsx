import { useState, useCallback, useEffect, useRef, lazy, Suspense } from "react";
import { Toaster } from "react-hot-toast";
import { useAppStore, getBarcodesFromUrl } from "./store";
import { fetchProduct } from "./api";
import type { Product } from "./types";
import { APP_NAME, TAGLINE, MAX_PRODUCTS, FEATURES } from "./constants";

import SearchBox from "./SearchBox";
import SearchHistory from "./SearchHistory";
import ProductCard from "./ProductCard";
import ComparisonTable from "./ComparisonTable";
import Verdict from "./Verdict";
import ThemeToggle from "./ThemeToggle";
import ProductModal from "./ProductModal";
import BarcodeScannerModal from "./BarcodeScannerModal";
import ShareButton from "./ShareButton";
import { SkeletonCard, SkeletonTable } from "./Skeletons";

const IngredientAnalysis = lazy(() => import("./IngredientAnalysis"));

export default function App() {
    const {
        selectedProducts,
        addProduct,
        removeProduct,
        clearProducts,
        setProducts,
        theme,
    } = useAppStore();

    const [modalProduct, setModalProduct] = useState<Product | null>(null);
    const [scannerOpen, setScannerOpen] = useState(false);
    const [historyQuery, setHistoryQuery] = useState<string | undefined>();
    const [hydrating, setHydrating] = useState(true);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const hydratedRef = useRef(false);

    // ── Theme application ─────────────────────────
    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
    }, [theme]);

    // ── URL hydration on mount ────────────────────
    useEffect(() => {
        if (hydratedRef.current) return;
        hydratedRef.current = true;

        const barcodes = getBarcodesFromUrl();
        if (barcodes.length === 0) {
            setHydrating(false);
            return;
        }

        Promise.all(barcodes.slice(0, MAX_PRODUCTS).map(fetchProduct))
            .then((products) => setProducts(products))
            .catch(() => { })
            .finally(() => setHydrating(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSelect = useCallback(
        (product: Product) => addProduct(product),
        [addProduct]
    );

    const handleHistorySelect = useCallback((term: string) => {
        setHistoryQuery(term + "_" + Date.now()); // force re-trigger
    }, []);

    const isFull = selectedProducts.length >= MAX_PRODUCTS;

    // ── "/" keyboard shortcut to focus search ─────
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (
                e.key === "/" &&
                !e.ctrlKey && !e.metaKey &&
                document.activeElement?.tagName !== "INPUT" &&
                document.activeElement?.tagName !== "TEXTAREA"
            ) {
                e.preventDefault();
                document.getElementById("search-input")?.focus();
            }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, []);

    return (
        <div className="min-h-screen flex flex-col transition-colors duration-300 overflow-x-hidden">
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: theme === "dark" ? "#1f2937" : "#ffffff",
                        color: theme === "dark" ? "#f3f4f6" : "#111827",
                        border: `1px solid ${theme === "dark" ? "#374151" : "#e5e7eb"}`,
                        borderRadius: "12px",
                        fontSize: "13px",
                        boxShadow: theme === "dark"
                            ? "0 8px 32px rgba(0,0,0,0.4)"
                            : "0 8px 32px rgba(0,0,0,0.08)",
                    },
                }}
            />

            {/* ── Header ─────────────────────────────── */}
            <header className="relative z-20 border-b border-gray-200 dark:border-gray-800/60 bg-white/80 dark:bg-gray-950/80 backdrop-blur-lg">
                {/* Gradient orbs – decorative (contained in their own overflow-hidden wrapper so the search dropdown is not clipped) */}
                <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div
                        className="absolute -top-40 -left-40 w-64 h-64 rounded-full blur-3xl opacity-15 bg-brand-400 dark:bg-brand-600"
                    />
                    <div
                        className="absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl opacity-10 bg-purple-400 dark:bg-purple-600"
                    />
                </div>

                <div className="relative max-w-5xl mx-auto px-4 sm:px-6">
                    {/* Nav row: logo left · controls right */}
                    <div className="flex items-center justify-between py-4">
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                            <span className="bg-gradient-to-r from-brand-500 via-brand-400 to-emerald-400 bg-clip-text text-transparent">
                                {APP_NAME}
                            </span>
                        </h1>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setScannerOpen(true)}
                                disabled={isFull}
                                aria-label="Scan barcode"
                                title="Scan barcode"
                                className="
                  p-2.5 rounded-xl border transition-all duration-200
                  border-gray-300 dark:border-gray-700
                  bg-white dark:bg-gray-800
                  text-gray-500 dark:text-gray-400
                  hover:border-brand-400 hover:text-brand-500
                  disabled:opacity-40 disabled:cursor-not-allowed
                  shadow-sm
                "
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.5h3M3.75 4.5v3m0-3h.375M20.25 4.5h-3m3 0v3m0-3h-.375M3.75 19.5h3m-3 0v-3m0 3h.375M20.25 19.5h-3m3 0v-3m0 3h-.375M7.5 7.5h.75v9H7.5v-9zm3 0h1.5v9h-1.5v-9zm3.75 0h.75v9h-.75v-9zm2.25 0h1.5v9h-1.5v-9z" />
                                </svg>
                            </button>
                            <ThemeToggle />
                        </div>
                    </div>

                    {/* Tagline + search */}
                    <div className="pb-6 sm:pb-8">
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-5">
                            {TAGLINE}
                        </p>

                        <SearchBox
                            onSelect={handleSelect}
                            disabled={isFull}
                            externalQuery={historyQuery}
                            onDropdownChange={setDropdownOpen}
                        />

                        {!dropdownOpen && <SearchHistory onSelect={handleHistorySelect} />}

                        {isFull && (
                            <p className="mt-3 text-xs text-amber-600 dark:text-amber-400 font-medium animate-fade-in text-center">
                                You're comparing {MAX_PRODUCTS} products — remove one to swap it out.
                            </p>
                        )}
                    </div>
                </div>
            </header>

            {/* ── Main content ───────────────────────── */}
            <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
                {/* Loading skeletons during URL hydration */}
                {hydrating && (
                    <div className="space-y-6 animate-pulse">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <SkeletonCard />
                            <SkeletonCard />
                        </div>
                        <SkeletonTable />
                    </div>
                )}

                {!hydrating && selectedProducts.length > 0 && (
                    <>
                        {/* Product cards */}
                        <section>
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-gray-200">
                                    Your Products
                                    <span className="ml-2 text-xs font-normal text-gray-400 dark:text-gray-500">
                                        ({selectedProducts.length}/{MAX_PRODUCTS})
                                    </span>
                                </h2>
                                <button
                                    onClick={clearProducts}
                                    aria-label="Clear all selected products"
                                    className="
                    text-xs px-3 py-1 rounded-lg transition-colors
                    text-gray-500 hover:text-red-500 dark:hover:text-red-400
                    hover:bg-red-50 dark:hover:bg-red-500/10
                  "
                                >
                                    Start over
                                </button>
                            </div>

                            <div className={`grid gap-4 ${selectedProducts.length === 1 ? 'max-w-sm' : selectedProducts.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
                                {selectedProducts.map((p) => (
                                    <ProductCard
                                        key={p.code}
                                        product={p}
                                        onRemove={removeProduct}
                                        onClick={setModalProduct}
                                    />
                                ))}
                            </div>
                        </section>
                        {/* Single-product nudge — tapping focuses the search */}
                        {selectedProducts.length === 1 && (
                            <button
                                onClick={() => {
                                    const el = document.getElementById("search-input");
                                    el?.scrollIntoView({ behavior: "smooth", block: "center" });
                                    el?.focus();
                                }}
                                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-dashed border-brand-300 dark:border-brand-700/50 bg-brand-50/50 dark:bg-brand-500/5 animate-fade-in cursor-pointer hover:bg-brand-50 dark:hover:bg-brand-500/10 transition-colors duration-150"
                            >
                                <span className="text-brand-500 text-lg">＋</span>
                                <p className="text-sm text-brand-600 dark:text-brand-400">
                                    Add one more product to unlock the full comparison
                                </p>
                            </button>
                        )}

                        {/* Comparison table */}
                        <section>
                            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                                <h2 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-gray-200">
                                    Nutrition Breakdown
                                    <span className="ml-2 text-xs font-normal text-gray-400 dark:text-gray-500">
                                        per 100g
                                    </span>
                                </h2>
                                <ShareButton />
                            </div>

                            <div id="comparison-section" className="space-y-6">
                                <ComparisonTable products={selectedProducts} />
                            </div>
                        </section>

                        {/* Verdict — gated by FEATURES.VERDICT */}
                        {FEATURES.VERDICT && selectedProducts.length >= 2 && (
                            <section>
                                <Verdict products={selectedProducts} />
                            </section>
                        )}

                        {/* Ingredient Analysis — gated by FEATURES.INGREDIENT_ANALYSIS */}
                        {FEATURES.INGREDIENT_ANALYSIS && (
                            <Suspense
                                fallback={
                                    <div className="h-36 animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800/40" />
                                }
                            >
                                <IngredientAnalysis products={selectedProducts} />
                            </Suspense>
                        )}
                    </>
                )}

                {/* Empty state */}
                {!hydrating && selectedProducts.length === 0 && (
                    <div className="text-center py-16 sm:py-24 animate-fade-in">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-8">
                            What's really in your food?
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-lg sm:max-w-2xl mx-auto mb-10">
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-12 h-12 rounded-full bg-brand-100 dark:bg-brand-500/10 flex items-center justify-center text-2xl">🔍</div>
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Search a product</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Type a name or scan a barcode</p>
                            </div>
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center text-2xl">⚖️</div>
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Compare side-by-side</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">See nutrients, scores & charts</p>
                            </div>
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center text-2xl">✅</div>
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Pick the best option</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Get a quick verdict, then share</p>
                            </div>
                        </div>

                        <p className="text-xs text-gray-400 dark:text-gray-500">
                            Press <kbd className="px-1.5 py-0.5 rounded border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-mono text-[10px]">/</kbd> to start searching
                        </p>
                    </div>
                )}
            </main>

            {/* ── Footer ─────────────────────────────── */}
            <footer className="border-t border-gray-200 dark:border-gray-800/60 py-5 text-center text-xs text-gray-400 dark:text-gray-500">
                © {new Date().getFullYear()} {APP_NAME} · Powered by the world's largest open food database,{" "}
                <a
                    href="https://world.openfoodfacts.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-500 hover:text-brand-400 transition-colors"
                >
                    Open Food Facts
                </a>
            </footer>

            {/* ── Modals ─────────────────────────────── */}
            <ProductModal
                product={modalProduct}
                onClose={() => setModalProduct(null)}
            />
            <BarcodeScannerModal
                isOpen={scannerOpen}
                onClose={() => setScannerOpen(false)}
                onProduct={handleSelect}
            />
        </div>
    );
}
