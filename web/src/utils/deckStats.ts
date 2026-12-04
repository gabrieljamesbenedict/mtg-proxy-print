import type { MtgCard } from "../model";
import type { PrintSettings } from "../model";
import { paperSizeDimensions } from "../model";

export interface ManaCurveBucket {
    label: string;
    manaValue: number;
    count: number;
}

export interface TypeBreakdownItem {
    key: string;
    label: string;
    count: number;
    color: string;
}

export interface ColorBreakdownItem {
    code: "W" | "U" | "B" | "R" | "G" | "C";
    label: string;
    count: number;
    bg: string;
    fg: string;
    border: string;
}

export interface PrintSummary {
    cardsPerPage: number;
    frontPages: number;
    totalPages: number;
    cols: number;
    rows: number;
}

const MANA_PIPS: Record<string, ColorBreakdownItem> = {
    W: { code: "W", label: "White", count: 0, bg: "#fef9c3", fg: "#854d0e", border: "#fde047" },
    U: { code: "U", label: "Blue", count: 0, bg: "#dbeafe", fg: "#1e40af", border: "#93c5fd" },
    B: { code: "B", label: "Black", count: 0, bg: "#e2e8f0", fg: "#1e293b", border: "#94a3b8" },
    R: { code: "R", label: "Red", count: 0, bg: "#fee2e2", fg: "#991b1b", border: "#fca5a5" },
    G: { code: "G", label: "Green", count: 0, bg: "#dcfce7", fg: "#166534", border: "#86efac" },
    C: { code: "C", label: "Colorless", count: 0, bg: "#f1f5f9", fg: "#475569", border: "#cbd5e1" },
};

const TYPE_ORDER: Array<{ key: string; label: string; color: string }> = [
    { key: "Creature", label: "Creature", color: "#2563eb" },
    { key: "Instant", label: "Instant", color: "#0ea5e9" },
    { key: "Sorcery", label: "Sorcery", color: "#6366f1" },
    { key: "Artifact", label: "Artifact", color: "#64748b" },
    { key: "Enchantment", label: "Enchantment", color: "#8b5cf6" },
    { key: "Planeswalker / Battle", label: "Planeswalker / Battle", color: "#ec4899" },
    { key: "Land", label: "Land", color: "#10b981" },
    { key: "Other", label: "Other", color: "#94a3b8" },
];

const getQuantity = (card: MtgCard): number => {
    const raw = card.amount ?? 1;
    return typeof raw === "number" && raw > 0 ? raw : 1;
};

const getCardInfo = (card: MtgCard): MtgCard["info"] | undefined => card?.info;

const getFrontFaceTypeLine = (card: MtgCard): string | undefined => {
    const info = getCardInfo(card);
    if (!info) return undefined;
    if (info.typeLine) return info.typeLine;
    return undefined;
};

const getManaValue = (card: MtgCard): number | undefined => {
    const info = getCardInfo(card);
    return info?.manaValue;
};

const getColors = (card: MtgCard): string[] => {
    const info = getCardInfo(card);
    return info?.colors ?? [];
};

const getColorIdentity = (card: MtgCard): string[] => {
    const info = getCardInfo(card);
    return info?.colorIdentity ?? [];
};

const isLand = (card: MtgCard): boolean => {
    const typeLine = getFrontFaceTypeLine(card);
    return Boolean(typeLine && /land/i.test(typeLine));
};

export const calculateDeckStats = (cardList: MtgCard[]) => {
    let totalCards = 0;
    let landCount = 0;

    const typeCounts = new Map<string, number>();
    const colorCounts = new Map<string, number>();

    for (const card of cardList) {
        const qty = getQuantity(card);
        totalCards += qty;

        if (isLand(card)) {
            landCount += qty;
        }

        // Type breakdown (first match in priority order)
        const typeLine = getFrontFaceTypeLine(card) ?? "";
        const typeKey = categorizeType(typeLine);
        typeCounts.set(typeKey, (typeCounts.get(typeKey) ?? 0) + qty);

        // Color breakdown
        const colors = [...getColors(card), ...getColorIdentity(card)];
        const uniqueColors = new Set(colors);
        if (uniqueColors.size === 0) {
            colorCounts.set("C", (colorCounts.get("C") ?? 0) + qty);
        } else {
            for (const code of uniqueColors) {
                colorCounts.set(code, (colorCounts.get(code) ?? 0) + qty);
            }
        }
    }

    const nonLandCount = totalCards - landCount;
    const uniqueCards = new Set(cardList.map((c) => c.id)).size;

    // Average mana value (non-land)
    let manaValueSum = 0;
    let nonLandMvCount = 0;
    for (const card of cardList) {
        if (isLand(card)) continue;
        const mv = getManaValue(card);
        if (mv === undefined) continue;
        const qty = getQuantity(card);
        manaValueSum += mv * qty;
        nonLandMvCount += qty;
    }
    const avgManaValue = nonLandMvCount === 0 ? 0 : Math.round((manaValueSum / nonLandMvCount) * 100) / 100;

    // Mana curve buckets (non-land only)
    const buckets: ManaCurveBucket[] = [
        { label: "0", manaValue: 0, count: 0 },
        { label: "1", manaValue: 1, count: 0 },
        { label: "2", manaValue: 2, count: 0 },
        { label: "3", manaValue: 3, count: 0 },
        { label: "4", manaValue: 4, count: 0 },
        { label: "5", manaValue: 5, count: 0 },
        { label: "6", manaValue: 6, count: 0 },
        { label: "7+", manaValue: 7, count: 0 },
    ];
    for (const card of cardList) {
        if (isLand(card)) continue;
        const mv = getManaValue(card);
        if (mv === undefined) continue;
        const qty = getQuantity(card);
        if (mv >= 7) {
            buckets[7].count += qty;
        } else {
            buckets[mv].count += qty;
        }
    }

    // Type breakdown items (only present types)
    const typeItems: TypeBreakdownItem[] = TYPE_ORDER.map((t) => ({
        ...t,
        count: typeCounts.get(t.key) ?? 0,
    })).filter((t) => t.count > 0);

    // Color breakdown items (W, U, B, R, G, C order)
    const colorOrder: ColorBreakdownItem["code"][] = ["W", "U", "B", "R", "G", "C"];
    const colorItems: ColorBreakdownItem[] = colorOrder.map((code) => ({
        ...MANA_PIPS[code],
        count: colorCounts.get(code) ?? 0,
    }));

    return {
        totalCards,
        uniqueCards,
        landCount,
        nonLandCount,
        avgManaValue,
        buckets,
        typeItems,
        colorItems,
    };
};

const categorizeType = (typeLine: string): string => {
    const lower = typeLine.toLowerCase();
    if (/creature/.test(lower)) return "Creature";
    if (/instant/.test(lower)) return "Instant";
    if (/sorcery/.test(lower)) return "Sorcery";
    if (/artifact/.test(lower)) return "Artifact";
    if (/enchantment/.test(lower)) return "Enchantment";
    if (/planeswalker/.test(lower) || /battle/.test(lower)) return "Planeswalker / Battle";
    if (/land/.test(lower)) return "Land";
    return "Other";
};

export const calculatePrintSummary = (
    totalCards: number,
    cardList: MtgCard[],
    printSettings: PrintSettings,
): PrintSummary => {
    const { paperSize, pageOrientation, cardSizePercent, gapSpacing, bleedEnabled, bleedWidth, includeBackSheet } = printSettings;

    const dim = paperSizeDimensions[paperSize];
    let sheetWidthMm = dim.widthMm;
    let sheetHeightMm = dim.heightMm;
    if (pageOrientation === "Landscape") {
        [sheetWidthMm, sheetHeightMm] = [sheetHeightMm, sheetWidthMm];
    }

    let cardFootprintW = (63 * cardSizePercent) / 100;
    let cardFootprintH = (88 * cardSizePercent) / 100;
    if (bleedEnabled) {
        cardFootprintW += 2 * bleedWidth;
        cardFootprintH += 2 * bleedWidth;
    }

    const cols = Math.max(1, Math.floor((sheetWidthMm + gapSpacing) / (cardFootprintW + gapSpacing)));
    const rows = Math.max(1, Math.floor((sheetHeightMm + gapSpacing) / (cardFootprintH + gapSpacing)));
    const cardsPerPage = cols * rows;

    // Count double-faced cards that occupy 2 slots when SideBySide and no back sheet.
    let printableCardSlots = totalCards;
    if (printSettings.mdfcHandling === "SideBySide" && !printSettings.includeBackSheet) {
        let dfcCount = 0;
        for (const card of cardList) {
            const qty = getQuantity(card);
            const hasFaces = Array.isArray(card.faces) && card.faces.length > 1;
            // Fallback: inspect image count (face images) if faces not yet populated.
            const hasMultipleImages = Array.isArray(card.images) && card.images.length > 1;
            if (hasFaces || hasMultipleImages) {
                dfcCount += qty;
            }
        }
        printableCardSlots = totalCards + dfcCount; // each DFC adds one extra slot
    }

    const frontPages = totalCards === 0 ? 0 : Math.ceil(printableCardSlots / cardsPerPage);
    const totalPages = includeBackSheet ? frontPages * 2 : frontPages;

    return { cardsPerPage, frontPages, totalPages, cols, rows };
};
