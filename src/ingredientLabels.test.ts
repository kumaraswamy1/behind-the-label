import { describe, it, expect } from "vitest";
import {
    SUITABILITY_LABELS,
    ALLERGEN_LABELS,
    ADDITIVE_LABELS,
    formatUnknownAdditive,
    sentimentClasses,
} from "./ingredientLabels";

// ─── SUITABILITY_LABELS ──────────────────────────────────────────────────────

describe("SUITABILITY_LABELS", () => {
    it("maps en:vegan to the correct label and sentiment", () => {
        const label = SUITABILITY_LABELS["en:vegan"];
        expect(label).toBeDefined();
        expect(label!.label).toBe("Vegan");
        expect(label!.sentiment).toBe("good");
    });

    it("maps en:non-vegan to bad sentiment", () => {
        expect(SUITABILITY_LABELS["en:non-vegan"]!.sentiment).toBe("bad");
    });

    it("maps en:maybe-vegan to unknown sentiment", () => {
        expect(SUITABILITY_LABELS["en:maybe-vegan"]!.sentiment).toBe("unknown");
    });

    it("maps en:palm-oil-free to good sentiment", () => {
        expect(SUITABILITY_LABELS["en:palm-oil-free"]!.sentiment).toBe("good");
    });

    it("maps en:palm-oil to warn sentiment", () => {
        expect(SUITABILITY_LABELS["en:palm-oil"]!.sentiment).toBe("warn");
    });

    it("returns undefined for an unknown tag", () => {
        expect(SUITABILITY_LABELS["en:unknown-tag"]).toBeUndefined();
    });
});

// ─── ALLERGEN_LABELS ─────────────────────────────────────────────────────────

describe("ALLERGEN_LABELS", () => {
    it("maps common allergens correctly", () => {
        expect(ALLERGEN_LABELS["en:milk"]).toBe("Milk");
        expect(ALLERGEN_LABELS["en:eggs"]).toBe("Eggs");
        expect(ALLERGEN_LABELS["en:gluten"]).toBe("Gluten");
        expect(ALLERGEN_LABELS["en:peanuts"]).toBe("Peanuts");
    });

    it("returns undefined for an unknown allergen tag", () => {
        expect(ALLERGEN_LABELS["en:mystery-ingredient"]).toBeUndefined();
    });
});

// ─── ADDITIVE_LABELS ─────────────────────────────────────────────────────────

describe("ADDITIVE_LABELS", () => {
    it("maps aspartame correctly with warn tier", () => {
        const label = ADDITIVE_LABELS["en:e951"];
        expect(label).toBeDefined();
        expect(label!.name).toBe("Aspartame (E951)");
        expect(label!.tier).toBe("warn");
    });

    it("maps nitrites with warn tier", () => {
        expect(ADDITIVE_LABELS["en:e250"]!.tier).toBe("warn");
    });

    it("maps info-tier additives correctly", () => {
        expect(ADDITIVE_LABELS["en:e627"]!.tier).toBe("info");
    });

    it("returns undefined for an unknown E-number", () => {
        expect(ADDITIVE_LABELS["en:e999"]).toBeUndefined();
    });
});

// ─── formatUnknownAdditive ───────────────────────────────────────────────────

describe("formatUnknownAdditive", () => {
    it("strips en: prefix and capitalises E-number", () => {
        expect(formatUnknownAdditive("en:e415")).toBe("E415");
    });

    it("strips fr: prefix and capitalises E-number", () => {
        expect(formatUnknownAdditive("fr:e160a")).toBe("E160a");
    });

    it("strips de: prefix and capitalises E-number", () => {
        expect(formatUnknownAdditive("de:e471")).toBe("E471");
    });

    it("title-cases a non-E-number tag", () => {
        expect(formatUnknownAdditive("en:modified-starch")).toBe("Modified Starch");
    });

    it("handles a bare tag with no locale prefix", () => {
        // tags without a locale prefix should still title-case
        expect(formatUnknownAdditive("modified-starch")).toBe("Modified Starch");
    });

    it("handles a bare E-number tag", () => {
        expect(formatUnknownAdditive("e415")).toBe("E415");
    });

    it("handles uppercase E-prefix in tag", () => {
        expect(formatUnknownAdditive("en:E415")).toBe("E415");
    });

    it("returns empty string for empty input", () => {
        expect(formatUnknownAdditive("")).toBe("");
    });
});

// ─── sentimentClasses ────────────────────────────────────────────────────────

describe("sentimentClasses", () => {
    it("good sentiment has emerald colours", () => {
        const cls = sentimentClasses("good");
        expect(cls.text).toContain("emerald");
        expect(cls.bg).toContain("emerald");
    });

    it("warn sentiment has amber colours", () => {
        const cls = sentimentClasses("warn");
        expect(cls.text).toContain("amber");
    });

    it("bad sentiment has red colours", () => {
        const cls = sentimentClasses("bad");
        expect(cls.text).toContain("red");
    });

    it("unknown sentiment has gray colours", () => {
        const cls = sentimentClasses("unknown");
        expect(cls.text).toContain("gray");
    });

    it("each sentiment returns bg, text, and border keys", () => {
        for (const sentiment of ["good", "warn", "bad", "unknown"] as const) {
            const cls = sentimentClasses(sentiment);
            expect(cls).toHaveProperty("bg");
            expect(cls).toHaveProperty("text");
            expect(cls).toHaveProperty("border");
        }
    });
});
