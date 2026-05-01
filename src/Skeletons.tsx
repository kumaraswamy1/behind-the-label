export function SkeletonCard() {
    return (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-700/50 bg-gray-200/60 dark:bg-gray-900/60 p-4 animate-pulse">
            <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-gray-300 dark:bg-gray-800" />
                <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 rounded bg-gray-300 dark:bg-gray-800" />
                    <div className="h-3 w-1/2 rounded bg-gray-300 dark:bg-gray-700" />
                </div>
            </div>
        </div>
    );
}

export function SkeletonTable() {
    return (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-700/50 bg-gray-200/60 dark:bg-gray-900/50 p-4 animate-pulse space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                    <div className="h-4 w-24 rounded bg-gray-300 dark:bg-gray-800" />
                    <div className="h-4 flex-1 rounded bg-gray-300 dark:bg-gray-800" />
                    <div className="h-4 flex-1 rounded bg-gray-300 dark:bg-gray-700" />
                </div>
            ))}
        </div>
    );
}

