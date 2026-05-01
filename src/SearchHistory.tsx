import { useAppStore } from "./store";

interface SearchHistoryProps {
    onSelect: (term: string) => void;
}

export default function SearchHistory({ onSelect }: SearchHistoryProps) {
    const { searchHistory, clearHistory } = useAppStore();

    if (searchHistory.length === 0) return null;

    return (
        <div className="flex items-center justify-center gap-2 flex-wrap mt-3 max-w-xl mx-auto px-1">
            <span className="text-[10px] font-medium text-gray-400 dark:text-gray-400 uppercase tracking-wider">
                Recent:
            </span>
            {searchHistory.slice(0, 6).map((term) => (
                <button
                    key={term}
                    onClick={() => onSelect(term)}
                    aria-label={`Search for ${term}`}
                    title={term}
                    className="
            px-2.5 py-1 rounded-full text-xs font-medium
            bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300
            hover:bg-brand-600/20 hover:text-brand-400
            transition-colors duration-150 max-w-[140px] truncate
          "
                >
                    {term}
                </button>
            ))}
            <button
                onClick={clearHistory}
                aria-label="Clear search history"
                className="text-[10px] text-gray-400 hover:text-red-400 transition-colors underline"
            >
                clear
            </button>
        </div>
    );
}
