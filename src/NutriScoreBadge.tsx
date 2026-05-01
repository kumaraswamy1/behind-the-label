interface NutriScoreBadgeProps {
    grade: string | null;
    novaGroup: number | null;
}

const NUTRISCORE_SVGS: Record<string, string> = {
    a: "https://static.openfoodfacts.org/images/misc/nutriscore-a.svg",
    b: "https://static.openfoodfacts.org/images/misc/nutriscore-b.svg",
    c: "https://static.openfoodfacts.org/images/misc/nutriscore-c.svg",
    d: "https://static.openfoodfacts.org/images/misc/nutriscore-d.svg",
    e: "https://static.openfoodfacts.org/images/misc/nutriscore-e.svg",
};

const NOVA_COLORS: Record<number, string> = {
    1: "bg-emerald-500",
    2: "bg-yellow-500",
    3: "bg-orange-500",
    4: "bg-red-500",
};

const NOVA_LABELS: Record<number, string> = {
    1: "Unprocessed",
    2: "Processed ingredients",
    3: "Processed foods",
    4: "Ultra-processed",
};

export default function NutriScoreBadge({ grade, novaGroup }: NutriScoreBadgeProps) {
    const g = grade?.toLowerCase();

    const hasNutriScore = !!(g && NUTRISCORE_SVGS[g]);
    const hasNova = !!(novaGroup && NOVA_COLORS[novaGroup]);

    if (!hasNutriScore && !hasNova) {
        return (
            <div className="h-8 flex items-center">
                <span className="text-[10px] text-gray-400 dark:text-gray-500">No score data</span>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-3 flex-wrap min-h-[2rem]">
            {hasNutriScore && (
                <img
                    src={NUTRISCORE_SVGS[g!]}
                    alt={`Nutri-Score ${g!.toUpperCase()}`}
                    referrerPolicy="no-referrer"
                    title={`Nutri-Score ${g!.toUpperCase()} — rates nutritional quality from A (best) to E (worst)`}
                    className="h-8"
                />
            )}

            {hasNova && (
                <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${NOVA_COLORS[novaGroup!]}`}
                    title={`NOVA ${novaGroup} — ${NOVA_LABELS[novaGroup!]}. Scale: 1 (unprocessed) to 4 (ultra-processed)`}
                >
                    NOVA {novaGroup}
                </span>
            )}
        </div>
    );
}
