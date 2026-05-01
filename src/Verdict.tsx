import type { Product } from "./types";
import { generateVerdict } from "./verdictGenerator";

interface VerdictProps {
    products: Product[];
}

export default function Verdict({ products }: VerdictProps) {
    const insights = generateVerdict(products);
    if (insights.length === 0) return null;

    return (
        <div
            className="
        rounded-2xl border p-6 animate-slide-up
        border-amber-300/30 bg-amber-50/50
        dark:border-amber-500/20 dark:bg-amber-500/5
        backdrop-blur-md
      "
        >
            <h3 className="text-sm font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <span>🏆</span> Our Take
            </h3>
            <div className="flex flex-col gap-2">
                {insights.map((insight, i) => (
                    <div
                        key={i}
                        className="flex items-start gap-3 rounded-lg bg-white/60 dark:bg-gray-800/40 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300"
                    >
                        <span className="text-base flex-shrink-0 mt-0.5">{insight.emoji}</span>
                        <span className="leading-relaxed">{insight.text}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
