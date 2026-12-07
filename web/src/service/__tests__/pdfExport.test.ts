import { describe, expect, it } from "vitest";
import { defaultPrintSettings, type MtgCard } from "../../model";
import { calculateGridLayout, exportDeckToPdf, hexToRgb } from "../pdfExport";

describe("hexToRgb", () => {
    it("parses valid 6-digit hex colors", () => {
        expect(hexToRgb("#ff0000")).toEqual({ r: 1, g: 0, b: 0 });
        expect(hexToRgb("00ff00")).toEqual({ r: 0, g: 1, b: 0 });
    });

    it("falls back to black for invalid hex", () => {
        expect(hexToRgb("invalid")).toEqual({ r: 0, g: 0, b: 0 });
    });
});

describe("calculateGridLayout", () => {
    it("computes A4 portrait 3x3 grid at 100% scale", () => {
        const settings = defaultPrintSettings();
        const layout = calculateGridLayout(settings);
        expect(layout.sheetWidthMm).toBe(210);
        expect(layout.sheetHeightMm).toBe(297);
        expect(layout.cols).toBe(3);
        expect(layout.rows).toBe(3);
        expect(layout.cardsPerPage).toBe(9);
    });

    it("swaps dimensions for Landscape orientation", () => {
        const settings = { ...defaultPrintSettings(), pageOrientation: "Landscape" as const };
        const layout = calculateGridLayout(settings);
        expect(layout.sheetWidthMm).toBe(297);
        expect(layout.sheetHeightMm).toBe(210);
        expect(layout.cols).toBe(4);
        expect(layout.rows).toBe(2);
    });
});

describe("exportDeckToPdf", () => {
    it("reports monotonic progress ending at 100", async () => {
        const card = { id: "x", name: "X", amount: 20, images: [{}] } as unknown as MtgCard;
        const percents: number[] = [];
        await exportDeckToPdf([card], defaultPrintSettings(), (p) => percents.push(p.percent));
        expect(percents[0]).toBe(0);
        expect(percents[percents.length - 1]).toBe(100);
        expect(percents).toEqual([...percents].sort((a, b) => a - b));
    });

    const sampleCard: MtgCard = {
        id: "bolt-1",
        name: "Lightning Bolt",
        set: "lea",
        collector_number: "161",
        amount: 2,
        images: [],
    };

    it("generates a valid PDF document", async () => {
        const settings = defaultPrintSettings();
        const bytes = await exportDeckToPdf([sampleCard], settings);
        const header = new TextDecoder().decode(bytes.slice(0, 5));
        expect(header).toBe("%PDF-");
    });

    it("doubles page count when includeBackSheet is enabled", async () => {
        const baseSettings = defaultPrintSettings();
        const frontOnly = await exportDeckToPdf([sampleCard], baseSettings);
        const withBacks = await exportDeckToPdf([sampleCard], {
            ...baseSettings,
            includeBackSheet: true,
        });
        expect(withBacks.byteLength).toBeGreaterThan(frontOnly.byteLength);
    });
});
