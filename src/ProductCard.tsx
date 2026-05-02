import type { Product } from "./types";
import NutriScoreBadge from "./NutriScoreBadge";

interface ProductCardProps {
    product: Product;
    onRemove: (code: string) => void;
    onClick: (product: Product) => void;
}

export default function ProductCard({ product, onRemove, onClick }: ProductCardProps) {
    return (
        <div
            className="
        group relative flex flex-col gap-3 rounded-2xl
        w-full min-w-0
        border p-4 shadow-lg transition-all duration-300
        cursor-pointer animate-slide-up outline-none
        border-gray-200 bg-white/60
        dark:border-gray-800 dark:bg-gray-900/60
        hover:border-brand-500/40 dark:hover:border-brand-600/40
        hover:shadow-brand-200/20 dark:hover:shadow-brand-900/10
        focus-visible:ring-2 focus-visible:ring-brand-500/40
        backdrop-blur-md
      "
            role="button"
            tabIndex={0}
            onClick={() => onClick(product)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(product); } }}
        >
            {/* Top row */}
            <div className="flex items-center gap-4">
                {product.image_small_url ? (
                    <img
                        src={product.image_small_url}
                        alt={product.product_name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-xl object-cover bg-gray-100 dark:bg-gray-800 flex-shrink-0"
                    />
                ) : (
                    <div className="w-14 h-14 rounded-xl bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                        <span className="text-gray-500 dark:text-gray-400 text-xs text-center">No img</span>
                    </div>
                )}

                <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {product.product_name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{product.brands}</p>
                </div>
            </div>

            {/* Badges */}
            <NutriScoreBadge
                grade={product.nutrition_grades}
                novaGroup={product.nova_group}
            />

            {/* View Details Hint */}
            <div className="mt-auto pt-1 flex justify-center">
                <span className="text-[10px] font-medium text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/30 px-2.5 py-1 rounded-full flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <span>View full details</span>
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                </span>
            </div>

            {/* Remove button — floating badge, always visible on mobile */}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove(product.code);
                }}
                aria-label={`Remove ${product.product_name}`}
                className="
          absolute -top-2 -right-2 w-8 h-8 rounded-full
          bg-red-500/90 text-white flex items-center justify-center
          opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200
          hover:bg-red-400 focus:opacity-100 focus:outline-none
          focus:ring-2 focus:ring-red-400/50 shadow-md
        "
            >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
}
