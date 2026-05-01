import type { Product } from "./types";
import { NUTRIENT_META } from "./types";
import { getBestIndex, formatNutrient } from "./nutrientUtils";

interface ComparisonTableProps {
    products: Product[];
}

export default function ComparisonTable({ products }: ComparisonTableProps) {
    if (products.length === 0) return null;

    return (
        <div className="w-full overflow-x-auto rounded-2xl border bg-white/50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-800 backdrop-blur-md animate-fade-in">
            <table className="w-full min-w-[280px] text-sm">
                <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-800">
                        <th
                            scope="col"
                            className="text-left px-5 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                        >
                            Nutrient
                        </th>
                        {products.map((p) => (
                            <th
                                key={p.code}
                                scope="col"
                                className="px-5 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-center"
                            >
                                <span className="block break-words text-center">
                                    {p.product_name}
                                </span>
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {NUTRIENT_META.map((meta) => {
                        const bestIdx = getBestIndex(products, meta.key);

                        return (
                            <tr
                                key={meta.key}
                                className="border-b border-gray-100 dark:border-gray-800/50 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                            >
                                <th
                                    scope="row"
                                    className="text-left px-5 py-3.5 font-medium text-gray-700 dark:text-gray-300"
                                >
                                    {meta.label}
                                    <span className="text-gray-400 dark:text-gray-500 text-xs ml-1">
                                        ({meta.unit})
                                    </span>
                                </th>

                                {products.map((p, i) => {
                                    const val = p.nutriments[meta.key];
                                    const formatted = formatNutrient(val, meta.unit);
                                    const isBest = i === bestIdx;

                                    return (
                                        <td
                                            key={p.code}
                                            className={`px-5 py-3.5 text-center font-mono text-sm transition-colors ${isBest
                                                ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                                                : "text-gray-500 dark:text-gray-400"
                                                }`}
                                        >
                                            {formatted !== null ? (
                                                <span className="inline-flex items-center gap-1">
                                                    {isBest && <span aria-hidden="true">✅</span>}
                                                    {formatted}
                                                </span>
                                            ) : (
                                                <span title="data not available" className="text-gray-300 dark:text-gray-500">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
