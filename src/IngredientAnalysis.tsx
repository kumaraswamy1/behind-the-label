import type { Product } from "./types";
import {
    SUITABILITY_LABELS,
    ALLERGEN_LABELS,
    ADDITIVE_LABELS,
    formatUnknownAdditive,
    sentimentClasses,
    type Sentiment,
} from "./ingredientLabels";

interface IngredientAnalysisProps {
    products: Product[];
}

// ─── Small reusable atoms ─────────────────────────────────────────────────────

function Tag({ label, icon, sentiment, description }: { label: string; icon: string; sentiment: Sentiment; description?: string }) {
    const cls = sentimentClasses(sentiment);
    return (
        <div className="flex flex-col gap-1 w-full sm:w-auto">
            <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border w-fit ${cls.bg} ${cls.text} ${cls.border}`}
                title={description}
            >
                <span aria-hidden="true">{icon}</span>
                {label}
            </span>
            {description && (
                <span className="text-[10px] leading-tight text-gray-500 dark:text-gray-400 pl-1 max-w-[220px]">
                    {description}
                </span>
            )}
        </div>
    );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">
            {children}
        </p>
    );
}

// ─── Per-product column ───────────────────────────────────────────────────────

function ProductColumn({ product }: { product: Product }) {
    const { analysis } = product;

    const hasSuitability = analysis.ingredientsTags.length > 0;
    const hasAllergens = analysis.allergensTags.length > 0;
    const hasAdditives = analysis.additivesTags.length > 0;
    const hasAnyData = hasSuitability || hasAllergens || hasAdditives;

    return (
        <div className="flex flex-col gap-5 min-w-[200px]">
            {/* Product name header */}
            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 truncate" title={product.product_name}>
                {product.product_name}
            </p>

            {!hasAnyData && (
                <p className="text-xs text-gray-400 dark:text-gray-500 italic">
                    Analysis unavailable for this product
                </p>
            )}

            {/* ── Suitability ──────────────────────────────── */}
            {hasSuitability && (
                <div>
                    <SectionLabel>Suitability</SectionLabel>
                    <div className="flex flex-wrap gap-1.5">
                        {analysis.ingredientsTags.map((tag) => {
                            const meta = SUITABILITY_LABELS[tag];
                            if (!meta) return null;
                            return <Tag key={tag} icon={meta.icon} label={meta.label} sentiment={meta.sentiment} />;
                        })}
                    </div>
                </div>
            )}

            {/* ── Allergens ─────────────────────────────────── */}
            <div>
                <SectionLabel>Allergens</SectionLabel>
                {hasAllergens ? (
                    <div className="flex flex-wrap gap-1.5">
                        {analysis.allergensTags.map((tag) => {
                            const label = ALLERGEN_LABELS[tag] ?? formatUnknownAdditive(tag);
                            return <Tag key={tag} icon="⚠️" label={label} sentiment="warn" />;
                        })}
                    </div>
                ) : (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">✅ None declared</span>
                )}
            </div>

            {/* ── Additives ─────────────────────────────────── */}
            <div>
                <SectionLabel>Additives</SectionLabel>
                {hasAdditives ? (
                    <div className="flex flex-col gap-3">
                        {analysis.additivesTags.map((tag) => {
                            const known = ADDITIVE_LABELS[tag];
                            if (known) {
                                return (
                                    <Tag
                                        key={tag}
                                        icon={known.tier === "warn" ? "⚠️" : "ℹ️"}
                                        label={known.name}
                                        sentiment={known.tier === "warn" ? "warn" : "unknown"}
                                        description={known.description}
                                    />
                                );
                            }
                            // Unknown additive: show formatted tag with no concern tier
                            return (
                                <Tag
                                    key={tag}
                                    icon="🔹"
                                    label={formatUnknownAdditive(tag)}
                                    sentiment="unknown"
                                />
                            );
                        })}
                    </div>
                ) : (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">✅ None detected</span>
                )}
            </div>
        </div>
    );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function IngredientAnalysis({ products }: IngredientAnalysisProps) {
    if (products.length === 0) return null;

    return (
        <section
            aria-label="Ingredient Analysis"
            className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 backdrop-blur-md p-6 animate-fade-in"
        >
            <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-2">
                <span aria-hidden="true">🔬</span> Ingredient Analysis
            </h3>
            <p className="text-xs text-gray-400 dark:text-gray-500 mb-6">
                Powered by Open Food Facts taxonomy — multi-lingual, OCR-reconciled, no client-side parsing.
            </p>

            {/*
              * Mobile: single-column stacked layout.
              * sm+: horizontally scrollable row — mirrors ComparisonTable behaviour
              * so long product lists don't break the layout on small screens.
              */}
            <div className="block sm:hidden space-y-8">
                {products.map((p) => (
                    <div key={p.code}>
                        <ProductColumn product={p} />
                        <hr className="mt-6 border-gray-100 dark:border-gray-800" />
                    </div>
                ))}
            </div>

            <div className="hidden sm:block overflow-x-auto">
                <div
                    className="flex gap-8"
                    style={{ minWidth: `${products.length * 220}px` }}
                >
                    {products.map((p) => (
                        <div key={p.code} className="flex-1 min-w-[200px]">
                            <ProductColumn product={p} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
