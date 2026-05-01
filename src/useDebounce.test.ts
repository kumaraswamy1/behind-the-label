import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDebounce } from "./useDebounce";

// ─── useDebounce ─────────────────────────────────────────────────────────────

describe("useDebounce", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("returns the initial value immediately", () => {
        const { result } = renderHook(() => useDebounce("hello", 300));
        expect(result.current).toBe("hello");
    });

    it("does NOT update the value before the delay elapses", () => {
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 300),
            { initialProps: { value: "hello" } }
        );

        rerender({ value: "world" });
        // Only 100ms has passed — debounce hasn't fired yet
        act(() => { vi.advanceTimersByTime(100); });
        expect(result.current).toBe("hello");
    });

    it("updates the value once the delay has elapsed", () => {
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 300),
            { initialProps: { value: "hello" } }
        );

        rerender({ value: "world" });
        act(() => { vi.advanceTimersByTime(300); });
        expect(result.current).toBe("world");
    });

    it("only fires once even if the value changes rapidly", () => {
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 300),
            { initialProps: { value: "a" } }
        );

        // Rapid successive changes within the delay window
        rerender({ value: "ab" });
        act(() => { vi.advanceTimersByTime(100); });
        rerender({ value: "abc" });
        act(() => { vi.advanceTimersByTime(100); });
        rerender({ value: "abcd" });
        act(() => { vi.advanceTimersByTime(100); });

        // Still the original value — none of the timers have completed
        expect(result.current).toBe("a");

        // Fire the final delayed timer — should settle on "abcd", not "ab" or "abc"
        act(() => { vi.advanceTimersByTime(300); });
        expect(result.current).toBe("abcd");
    });

    it("respects a custom delay", () => {
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 1000),
            { initialProps: { value: "slow" } }
        );

        rerender({ value: "updated" });
        act(() => { vi.advanceTimersByTime(500); });
        expect(result.current).toBe("slow"); // not yet

        act(() => { vi.advanceTimersByTime(500); });
        expect(result.current).toBe("updated"); // now at 1000ms
    });

    it("debounces non-string types (number)", () => {
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 300),
            { initialProps: { value: 0 } }
        );

        rerender({ value: 42 });
        act(() => { vi.advanceTimersByTime(300); });
        expect(result.current).toBe(42);
    });
});
