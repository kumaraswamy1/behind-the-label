import { useState, useEffect, useRef, useCallback } from "react";
import type { OFFSearchProduct } from "./types";
import { useDebounce } from "./useDebounce";
import { searchProducts, fetchProduct } from "./api";
import { useAppStore } from "./store";
import type { Product } from "./types";
import { MAX_PRODUCTS } from "./constants";

interface SearchBoxProps {
    onSelect: (product: Product) => void;
    disabled: boolean;
    externalQuery?: string;
    onDropdownChange?: (open: boolean) => void;
}

export default function SearchBox({ onSelect, disabled, externalQuery, onDropdownChange }: SearchBoxProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<OFFSearchProduct[]>([]);
    const [isOpen, _setIsOpen] = useState(false);
    const setIsOpen = useCallback((v: boolean | ((prev: boolean) => boolean)) => {
        _setIsOpen((prev) => {
            const next = typeof v === "function" ? v(prev) : v;
            if (next !== prev) onDropdownChange?.(next);
            return next;
        });
    }, [onDropdownChange]);
    const [loading, setLoading] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [fetchingBarcode, setFetchingBarcode] = useState<string | null>(null);
    const [isFocused, setIsFocused] = useState(false);
    // Bug fix: use a ref for fetchingBarcode so handleSelect never captures a stale value
    const fetchingBarcodeRef = useRef<string | null>(null);

    const addSearchTerm = useAppStore((s) => s.addSearchTerm);
    const debouncedQuery = useDebounce(query, 300);
    const inputRef = useRef<HTMLInputElement>(null);
    const listboxRef = useRef<HTMLUListElement>(null);
    const listboxId = "search-listbox";

    // Handle external query injection (from search history chips)
    useEffect(() => {
        if (externalQuery) {
            // Strip the cache-busting timestamp suffix (e.g. "nutella_1234567890")
            const clean = externalQuery.replace(/_\d+$/, "");
            setQuery(clean);
            inputRef.current?.focus();
        }
    }, [externalQuery]);

    // Fetch search results when debounced query changes
    useEffect(() => {
        if (!debouncedQuery.trim() || disabled) {
            setResults([]);
            setIsOpen(false);
            return;
        }

        let cancelled = false;
        const abortController = new AbortController();
        setLoading(true);

        searchProducts(debouncedQuery, abortController.signal)
            .then((items) => {
                if (!cancelled) {
                    setResults(items);
                    setIsOpen(items.length > 0);
                    setActiveIndex(-1);
                    setLoading(false);
                    addSearchTerm(debouncedQuery);
                }
            })
            .catch(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
            abortController.abort();
        };
    }, [debouncedQuery, addSearchTerm]);

    const handleSelect = useCallback(
        async (item: OFFSearchProduct) => {
            // Use ref to avoid stale closure — fetchingBarcodeRef always has latest value
            if (!item.code || disabled || fetchingBarcodeRef.current) return;
            fetchingBarcodeRef.current = item.code;
            setFetchingBarcode(item.code);
            try {
                const product = await fetchProduct(item.code);
                onSelect(product);
                setQuery("");
                setResults([]);
                setIsOpen(false);
            } catch {
                // error toast already fired by api layer
            } finally {
                fetchingBarcodeRef.current = null;
                setFetchingBarcode(null);
            }
        },
        // fetchingBarcode deliberately removed from deps — ref used instead
        [onSelect, disabled]
    );

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isOpen) return;

        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
                break;
            case "ArrowUp":
                e.preventDefault();
                setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
                break;
            case "Enter":
                e.preventDefault();
                if (activeIndex >= 0 && results[activeIndex]) {
                    handleSelect(results[activeIndex]);
                }
                break;
            case "Escape":
                e.preventDefault();
                setIsOpen(false);
                setActiveIndex(-1);
                break;
        }
    };

    // Scroll active option into view
    useEffect(() => {
        if (activeIndex < 0 || !listboxRef.current) return;
        const items = listboxRef.current.querySelectorAll<HTMLElement>('[role="option"]');
        items[activeIndex]?.scrollIntoView({ block: "nearest" });
    }, [activeIndex]);

    return (
        <div className="relative w-full max-w-xl mx-auto">

            <div className="relative">
                <input
                    ref={inputRef}
                    id="search-input"
                    aria-label="Search for a food product"
                    role="combobox"
                    type="text"
                    aria-expanded={isOpen}
                    aria-controls={listboxId}
                    aria-activedescendant={
                        activeIndex >= 0 ? `option-${activeIndex}` : undefined
                    }
                    aria-autocomplete="list"
                    aria-haspopup="listbox"
                    disabled={disabled}
                    placeholder={
                        disabled
                            ? `Comparing ${MAX_PRODUCTS} products — remove one to add more`
                            : "Search any food product…"
                    }
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => {
                        setIsFocused(true);
                        // Bug fix: never open dropdown when disabled
                        if (!disabled && results.length > 0) setIsOpen(true);
                    }}
                    onBlur={() => { setIsFocused(false); setTimeout(() => setIsOpen(false), 200); }}
                    className="
            w-full rounded-xl border px-4 py-3 pl-10
            shadow-lg outline-none transition-all duration-200
            border-gray-300 bg-white/80 text-gray-900 placeholder-gray-400
            dark:border-gray-700 dark:bg-gray-900/70 dark:text-gray-100
            dark:placeholder-gray-500 dark:shadow-black/20
            backdrop-blur-md
            focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30
            disabled:opacity-50 disabled:cursor-not-allowed
          "
                />
                {/* Search icon */}
                <svg
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 21l-4.35-4.35M16.65 16.65A7.5 7.5 0 1 0 2 9.5a7.5 7.5 0 0 0 14.65 7.15z"
                    />
                </svg>

                {loading && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                )}

                {/* Keyboard shortcut hint */}
                {!loading && !disabled && query.length === 0 && !isFocused && (
                    <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 font-mono text-[11px] pointer-events-none">/</kbd>
                )}

                {/* Dropdown — only shown when there are results and not disabled */}
                {isOpen && !disabled && (
                    <ul
                        ref={listboxRef}
                        id={listboxId}
                        role="listbox"
                        className="
            absolute top-full left-0 z-50 mt-1 w-full max-h-72
            rounded-xl border shadow-2xl animate-fade-in
            border-gray-200 bg-white
            dark:border-gray-600 dark:bg-gray-800
            shadow-gray-300/30 dark:shadow-black/50
            overflow-hidden
          "
                    >
                        <div className="max-h-72 overflow-y-auto py-1">
                            {results.length === 0 && (
                                <li className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">Nothing matched — try a different name</li>
                            )}
                            {results.map((item, idx) => {
                                const isActive = idx === activeIndex;
                                const isFetching = fetchingBarcode === item.code;
                                return (
                                    <li
                                        key={item.code || `result-${idx}`}
                                        id={`option-${idx}`}
                                        role="option"
                                        aria-selected={isActive}
                                        onMouseDown={() => handleSelect(item)}
                                        onMouseEnter={() => setActiveIndex(idx)}
                                        className={`
                  flex items-center gap-3 mx-1 px-3 py-3 cursor-pointer rounded-lg
                  transition-colors duration-150
                  ${isActive
                                                ? "bg-brand-100 dark:bg-brand-600/20 text-gray-900 dark:text-white"
                                                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50"
                                            }
                `}
                                    >
                                        {item.image_small_url ? (
                                            <img
                                                src={item.image_small_url}
                                                alt=""
                                                referrerPolicy="no-referrer"
                                                className="w-10 h-10 rounded-lg object-cover bg-gray-100 dark:bg-gray-800 flex-shrink-0"
                                            />
                                        ) : (
                                            <div className="w-10 h-10 rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0 text-gray-500 dark:text-gray-400 text-xs font-medium">
                                                N/A
                                            </div>
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-medium truncate">
                                                {item.product_name || "Unnamed product"}
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                                {item.brands || "Unknown brand"}
                                            </p>
                                        </div>
                                        {isFetching && (
                                            <div className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                                        )}
                                    </li>
                                );
                            })}
                        </div>
                    </ul>
                )}
            </div>
        </div>
    );
}
