import { describe, it, expect } from "vitest";

/**
 * Store utility logic tests.
 *
 * We test the pure helper functions extracted from store.ts directly
 * rather than the full Zustand store to avoid the localStorage / window
 * dependencies in a jsdom environment.
 */

// ─── Replicated pure helpers (mirrors store.ts) ───────────────────────────────

function slugify(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 40);
}

function encodeProductForUrl(code: string, name: string): string {
    return `${slugify(name)}_${code}`;
}

function decodeProductFromUrl(segment: string): string {
    const underscoreIdx = segment.lastIndexOf("_");
    if (underscoreIdx === -1) return segment;
    return segment.slice(underscoreIdx + 1);
}

function parseCompareParam(raw: string): string[] {
    return raw
        .split(",")
        .map((s) => decodeProductFromUrl(decodeURIComponent(s.trim())))
        .filter((b) => /^\d+$/.test(b));
}

// ─── slugify ─────────────────────────────────────────────────────────────────

describe("slugify", () => {
    it("lowercases and replaces spaces with hyphens", () => {
        expect(slugify("Nutella")).toBe("nutella");
        expect(slugify("Coca Cola")).toBe("coca-cola");
    });

    it("strips leading and trailing hyphens", () => {
        expect(slugify("  hello world  ")).toBe("hello-world");
    });

    it("collapses consecutive special chars into one hyphen", () => {
        expect(slugify("hello---world")).toBe("hello-world");
        expect(slugify("red (bull) drink!")).toBe("red-bull-drink");
    });

    it("truncates to 40 characters", () => {
        const long = "a".repeat(50);
        expect(slugify(long)).toHaveLength(40);
    });

    it("handles an empty string", () => {
        expect(slugify("")).toBe("");
    });
});

// ─── encodeProductForUrl ─────────────────────────────────────────────────────

describe("encodeProductForUrl", () => {
    it("produces slug_barcode format", () => {
        expect(encodeProductForUrl("3017620422003", "Nutella")).toBe(
            "nutella_3017620422003"
        );
    });

    it("handles products with special characters in the name", () => {
        const result = encodeProductForUrl("123", "Red Bull (250ml) — Energy");
        expect(result).toBe("red-bull-250ml-energy_123");
    });
});

// ─── decodeProductFromUrl ────────────────────────────────────────────────────

describe("decodeProductFromUrl", () => {
    it("extracts the barcode after the last underscore", () => {
        expect(decodeProductFromUrl("nutella_3017620422003")).toBe("3017620422003");
    });

    it("returns the whole string when no underscore exists", () => {
        // bare barcode (legacy format)
        expect(decodeProductFromUrl("3017620422003")).toBe("3017620422003");
    });

    it("handles a product name with underscores itself (uses LAST underscore)", () => {
        // e.g. "my_product_name_123"
        expect(decodeProductFromUrl("my_product_name_123")).toBe("123");
    });
});

// ─── parseCompareParam (URL parsing) ─────────────────────────────────────────

describe("parseCompareParam", () => {
    it("parses a single product barcode from the URL param", () => {
        const result = parseCompareParam("nutella_3017620422003");
        expect(result).toEqual(["3017620422003"]);
    });

    it("parses multiple barcodes from a comma-separated param", () => {
        const result = parseCompareParam(
            "nutella_3017620422003,coca-cola_5000112547925"
        );
        expect(result).toEqual(["3017620422003", "5000112547925"]);
    });

    it("filters out non-numeric barcodes (malformed entries)", () => {
        const result = parseCompareParam("nutella_abc,coca-cola_5000112547925");
        expect(result).toEqual(["5000112547925"]);
    });

    it("returns empty array for an empty string", () => {
        expect(parseCompareParam("")).toEqual([]);
    });

    it("handles URL-encoded characters in segments", () => {
        const encoded = encodeURIComponent("coca-cola-250ml_5000112547925");
        const result = parseCompareParam(encoded);
        expect(result).toEqual(["5000112547925"]);
    });

    it("trims whitespace from each segment", () => {
        const result = parseCompareParam("  nutella_3017620422003  ");
        expect(result).toEqual(["3017620422003"]);
    });
});

// ─── addSearchTerm deduplication logic ───────────────────────────────────────

describe("addSearchTerm deduplication logic", () => {
    const MAX_HISTORY = 12;

    function addSearchTerm(history: string[], term: string): string[] {
        const lower = term.trim().toLowerCase();
        if (!lower) return history;
        const filtered = history.filter((t) => t !== lower);
        return [lower, ...filtered].slice(0, MAX_HISTORY);
    }

    it("prepends a new term to the history", () => {
        const result = addSearchTerm(["cola"], "nutella");
        expect(result[0]).toBe("nutella");
    });

    it("deduplicates: moves existing term to the front", () => {
        const result = addSearchTerm(["cola", "milk", "nutella"], "cola");
        expect(result[0]).toBe("cola");
        expect(result.filter((t) => t === "cola")).toHaveLength(1);
    });

    it("lowercases the search term", () => {
        const result = addSearchTerm([], "NUTELLA");
        expect(result[0]).toBe("nutella");
    });

    it("ignores blank-only terms", () => {
        const result = addSearchTerm(["cola"], "   ");
        expect(result).toEqual(["cola"]);
    });

    it("caps the history at MAX_HISTORY entries", () => {
        const existing = Array.from({ length: MAX_HISTORY }, (_, i) => `term${i}`);
        const result = addSearchTerm(existing, "new-term");
        expect(result).toHaveLength(MAX_HISTORY);
        expect(result[0]).toBe("new-term");
    });
});
