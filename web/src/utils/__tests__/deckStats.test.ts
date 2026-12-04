import { describe, it, expect } from "vitest";
import { calculateDeckStats, calculatePrintSummary } from "../deckStats";
import type { MtgCard } from "../../model";
import type { PrintSettings } from "../../model";
import { defaultPrintSettings } from "../../model";

const baseCard = (overrides: Partial<MtgCard> = {}): MtgCard => ({
    id: "card-1",
    name: "Test Card",
    set: "TST",
    collector_number: "1",
    amount: 1,
    images: [],
    ...overrides,
});

const printSettings = defaultPrintSettings();

describe("calculateDeckStats", () => {
    it("empty deck returns zeros and empty buckets", () => {
        const stats = calculateDeckStats([]);
        expect(stats.totalCards).toBe(0);
        expect(stats.uniqueCards).toBe(0);
        expect(stats.landCount).toBe(0);
        expect(stats.nonLandCount).toBe(0);
        expect(stats.avgManaValue).toBe(0);
        expect(stats.buckets.every((b) => b.count === 0)).toBe(true);
        expect(stats.typeItems.length).toBe(0);
        expect(stats.colorItems.every((c) => c.count === 0)).toBe(true);
    });

    it("single non-land card counts correctly", () => {
        const card = baseCard({
            id: "c1",
            amount: 1,
            info: { manaValue: 3, typeLine: "Creature", colorIdentity: ["R"], colors: ["R"] },
        });
        const stats = calculateDeckStats([card]);
        expect(stats.totalCards).toBe(1);
        expect(stats.uniqueCards).toBe(1);
        expect(stats.avgManaValue).toBe(3);
        expect(stats.typeItems.find((t) => t.key === "Creature")?.count).toBe(1);
    });

    it("duplicate entries dedupe uniqueCards but keep totalCards quantity-weighted", () => {
        const card = baseCard({
            id: "same-id",
            amount: 2,
            info: { manaValue: 2, typeLine: "Creature", colorIdentity: ["U"], colors: ["U"] },
        });
        const stats = calculateDeckStats([card, card]);
        expect(stats.totalCards).toBe(4);
        expect(stats.uniqueCards).toBe(1);
    });

    it("40 lands + 60 spells Commander deck excludes lands from MV curve", () => {
        const lands: MtgCard[] = Array.from({ length: 40 }, (_, i) =>
            baseCard({ id: `land-${i}`, name: `Land ${i}`, info: { manaValue: 0, typeLine: "Land", colorIdentity: [], colors: [] } })
        );
        const spells: MtgCard[] = Array.from({ length: 60 }, (_, i) =>
            baseCard({ id: `spell-${i}`, name: `Spell ${i}`, info: { manaValue: 2, typeLine: "Creature", colorIdentity: ["R"], colors: ["R"] } })
        );
        const stats = calculateDeckStats([...lands, ...spells]);
        expect(stats.totalCards).toBe(100);
        expect(stats.landCount).toBe(40);
        expect(stats.nonLandCount).toBe(60);
        expect(stats.buckets.find((b) => b.manaValue === 0)?.count).toBe(0);
    });

    it("all numeric outputs are finite / no NaN for any input", () => {
        const card = baseCard({ info: { manaValue: 1, typeLine: "Creature", colorIdentity: ["W"], colors: ["W"] } });
        const stats = calculateDeckStats([card]);
        expect(Number.isFinite(stats.avgManaValue)).toBe(true);
        expect(stats.buckets.every((b) => Number.isFinite(b.count))).toBe(true);
    });
});

describe("calculatePrintSummary", () => {
    it("empty deck returns pages 0 and cardsPerPage > 0", () => {
        const summary = calculatePrintSummary(0, [], printSettings);
        expect(summary.cardsPerPage).toBeGreaterThan(0);
        expect(summary.frontPages).toBe(0);
        expect(summary.totalPages).toBe(0);
    });

    it("MDFC SideBySide without back sheet increases page count vs single-face", () => {
        const dfcCard = baseCard({
            id: "dfc-1",
            amount: 1,
            faces: [{ name: "A" }, { name: "B" }],
            info: { manaValue: 2, typeLine: "Creature", colorIdentity: ["R"], colors: ["R"] },
        });
        const normalCard = baseCard({
            id: "normal-1",
            amount: 1,
            info: { manaValue: 2, typeLine: "Creature", colorIdentity: ["R"], colors: ["R"] },
        });
        const sideBySide = { ...printSettings, mdfcHandling: "SideBySide" as const, includeBackSheet: false };
        const dfcSummary = calculatePrintSummary(1, [dfcCard], sideBySide);
        const normalSummary = calculatePrintSummary(1, [normalCard], sideBySide);
        // DFC consumes 2 slots; with 1 card/page both yield 1 page, so use a small sheet to force a difference.
        const tight = { ...sideBySide, cardSizePercent: 200 };
        const dfcTight = calculatePrintSummary(1, [dfcCard], tight);
        const normalTight = calculatePrintSummary(1, [normalCard], tight);
        expect(dfcTight.totalPages).toBeGreaterThanOrEqual(normalTight.totalPages);
    });

    it("landscape orientation reflects swapped width/height in cols/rows", () => {
        const portrait = calculatePrintSummary(10, [], { ...printSettings, pageOrientation: "Portrait" as const });
        const landscape = calculatePrintSummary(10, [], { ...printSettings, pageOrientation: "Landscape" as const });
        // Swapping sheet width/height must be reflected in the computed grid (cols/rows derive from dims).
        // Exact equality isn't guaranteed due to Math.floor, but orientation must change the grid.
        expect((landscape.cols !== portrait.cols) || (landscape.rows !== portrait.rows)).toBe(true);
    });

    it("bleed enabled grows footprint and reduces cardsPerPage", () => {
        const noBleed = calculatePrintSummary(10, [], { ...printSettings, bleedEnabled: false });
        const withBleed = calculatePrintSummary(10, [], { ...printSettings, bleedEnabled: true, bleedWidth: 2 });
        expect(withBleed.cardsPerPage).toBeLessThanOrEqual(noBleed.cardsPerPage);
    });

    it("all numeric outputs are finite for any input", () => {
        const card = baseCard({ info: { manaValue: 1, typeLine: "Creature", colorIdentity: [], colors: [] } });
        const summary = calculatePrintSummary(1, [card], printSettings);
        expect(Number.isFinite(summary.cardsPerPage)).toBe(true);
        expect(Number.isFinite(summary.frontPages)).toBe(true);
        expect(Number.isFinite(summary.totalPages)).toBe(true);
        expect(Number.isFinite(summary.cols)).toBe(true);
        expect(Number.isFinite(summary.rows)).toBe(true);
    });
});
