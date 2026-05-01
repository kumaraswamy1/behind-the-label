import { useEffect, useRef, useCallback } from "react";
import type { Product } from "./types";

interface ProductModalProps {
    product: Product | null;
    onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
    const dialogRef = useRef<HTMLDivElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);

    // Lock body scroll + trap focus when modal opens
    useEffect(() => {
        if (!product) return;

        previousFocusRef.current = document.activeElement as HTMLElement;
        document.body.style.overflow = "hidden";

        // Focus the dialog on open
        requestAnimationFrame(() => dialogRef.current?.focus());

        return () => {
            document.body.style.overflow = "";
            previousFocusRef.current?.focus();
        };
    }, [product]);

    // Escape key handler
    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === "Escape") {
                e.stopPropagation();
                onClose();
            }
        },
        [onClose]
    );

    if (!product) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={`Details for ${product.product_name}`}
            onKeyDown={handleKeyDown}
        >
            <div
                ref={dialogRef}
                tabIndex={-1}
                className="
          relative bg-white dark:bg-gray-900 rounded-2xl
          mx-4 max-w-lg w-full max-h-[85vh] overflow-y-auto
          shadow-2xl border border-gray-200 dark:border-gray-700
          animate-slide-up outline-none
        "
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    onClick={onClose}
                    aria-label="Close product details"
                    className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-gray-500 hover:text-gray-900 dark:hover:text-white transition"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Hero image */}
                {product.image_url && (
                    <div className="w-full h-52 bg-gray-100 dark:bg-gray-800 rounded-t-2xl overflow-hidden">
                        <img
                            src={product.image_url}
                            alt={product.product_name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                        />
                    </div>
                )}

                <div className="p-6 space-y-4">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                            {product.product_name}
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{product.brands}</p>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">
                            Barcode: {product.code}
                        </p>
                    </div>

                    {/* Ingredients */}
                    {product.ingredients_text && (
                        <Section title="🧪 Ingredients">
                            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                                {product.ingredients_text}
                            </p>
                        </Section>
                    )}

                    {/* Allergens */}
                    {product.allergens && (
                        <Section title="⚠️ Allergens">
                            <p className="text-sm text-red-500 dark:text-red-400 font-medium">
                                {product.allergens.replace(/en:/g, "").replace(/,/g, ", ")}
                            </p>
                        </Section>
                    )}

                    {/* Traces */}
                    {product.traces && (
                        <Section title="🔍 Traces">
                            <p className="text-sm text-amber-600 dark:text-amber-400">
                                {product.traces.replace(/en:/g, "").replace(/,/g, ", ")}
                            </p>
                        </Section>
                    )}

                    {/* Nutrition grades */}
                    <Section title="📊 Scores">
                        <div className="flex items-center gap-4 flex-wrap">
                            {product.nutrition_grades && (
                                <img
                                    src={`https://static.openfoodfacts.org/images/misc/nutriscore-${product.nutrition_grades.toLowerCase()}.svg`}
                                    alt={`Nutri-Score ${product.nutrition_grades.toUpperCase()}`}
                                    referrerPolicy="no-referrer"
                                    className="h-10"
                                />
                            )}
                            {product.nova_group && (
                                <span className={`px-2 py-1 rounded-full text-xs font-bold text-white ${product.nova_group === 1 ? "bg-emerald-500" :
                                    product.nova_group === 2 ? "bg-yellow-500" :
                                        product.nova_group === 3 ? "bg-orange-500" : "bg-red-500"
                                    }`}>
                                    NOVA {product.nova_group}
                                </span>
                            )}
                            {!product.nutrition_grades && !product.nova_group && (
                                <span className="text-sm text-gray-500 dark:text-gray-400">No score data available</span>
                            )}
                        </div>

                        {/* Explainers */}
                        <div className="mt-3 space-y-2">
                            {product.nutrition_grades && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                                    <strong className="text-gray-700 dark:text-gray-300">Nutri-Score</strong> rates overall nutritional quality from <strong className="text-emerald-600 dark:text-emerald-400">A</strong> (best) to <strong className="text-red-500">E</strong> (worst), based on calories, sugar, saturated fat, sodium, fiber, protein, and fruit/vegetable content per 100g.
                                </p>
                            )}
                            {product.nova_group && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                                    <strong className="text-gray-700 dark:text-gray-300">NOVA {product.nova_group}</strong> classifies food processing level: <strong>1</strong> = unprocessed, <strong>2</strong> = processed ingredients, <strong>3</strong> = processed, <strong>4</strong> = ultra-processed. Lower is generally better.
                                </p>
                            )}
                        </div>
                    </Section>
                </div>
            </div>
        </div>
    );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div>
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-300 mb-1">
                {title}
            </h3>
            {children}
        </div>
    );
}
