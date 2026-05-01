import { useEffect, useState } from "react";

/**
 * Debounces a value by `delay` ms.
 * Returns the debounced value — useful for search inputs.
 */
export function useDebounce<T>(value: T, delay: number = 500): T {
    const [debounced, setDebounced] = useState<T>(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);

    return debounced;
}
