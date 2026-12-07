export type PaperSize =
    | "A3"
    | "A4"
    | "A5"
    | "Letter"
    | "Legal"
    | "Tabloid"
    | "Ledger";
export type PageOrientation = "Portrait" | "Landscape";
export type Unit = "mm" | "in" | "px";
export type ExportDpi = 300 | 600 | 800 | 1200;
export type ImageQuality = "highest" | "high" | "medium" | "low";
export type BleedStyle = "Black" | "Mirrored" | "Pre-bleeded";
export type GuideStyle = "Corner" | "Grid";
export type BackSheetOrder = "Interleaved" | "Grouped";
export type MdfcHandling = "SideBySide" | "FrontFaceOnly";

export interface PrintSettings {
    paperSize: PaperSize;
    pageOrientation: PageOrientation;
    blackCornersEnabled: boolean;
    exportDpi: ExportDpi;
    imageQuality: ImageQuality;
    includeBackSheet: boolean;
    backSheetOrder: BackSheetOrder;
    reverseBackOrder: boolean;
    mdfcHandling: MdfcHandling;
    unit: Unit;
    cardSizePercent: number;
    gapSpacing: number;
    bleedEnabled: boolean;
    bleedWidth: number;
    bleedStyle: BleedStyle;
    cutGuidesEnabled: boolean;
    guideStyle: GuideStyle;
    guideWidth: number;
    guideColor: string;
}

export interface PrintSettingsDefaults {
    /** Minimum allowed card size percentage. */
    readonly minCardSizePercent: number;
    /** Maximum allowed card size percentage. */
    readonly maxCardSizePercent: number;
    /** Minimum allowed gap spacing (in mm). */
    readonly minGapSpacing: number;
    /** Maximum allowed gap spacing (in mm). */
    readonly maxGapSpacing: number;
    /** Minimum allowed bleed width (in mm). */
    readonly minBleedWidth: number;
    /** Maximum allowed bleed width (in mm). */
    readonly maxBleedWidth: number;
    /** Minimum allowed guide width (in px). */
    readonly minGuideWidth: number;
    /** Maximum allowed guide width (in px). */
    readonly maxGuideWidth: number;
}

export const printSettingsDefaults: PrintSettingsDefaults = {
    minCardSizePercent: 1,
    maxCardSizePercent: 200,
    minGapSpacing: 0,
    maxGapSpacing: 50,
    minBleedWidth: 0,
    maxBleedWidth: 3,
    minGuideWidth: 0,
    maxGuideWidth: 10,
};

export interface PaperSizeDim {
    widthMm: number;
    heightMm: number;
    aspectRatio: number;
}

export const paperSizeDimensions: Record<PaperSize, PaperSizeDim> = {
    A3: { widthMm: 297, heightMm: 420, aspectRatio: Math.sqrt(2) },
    A4: { widthMm: 210, heightMm: 297, aspectRatio: Math.sqrt(2) },
    A5: { widthMm: 148, heightMm: 210, aspectRatio: Math.sqrt(2) },
    Letter: { widthMm: 215.9, heightMm: 279.4, aspectRatio: 279.4 / 215.9 },
    Legal: { widthMm: 215.9, heightMm: 355.6, aspectRatio: 355.6 / 215.9 },
    Tabloid: { widthMm: 279.4, heightMm: 431.8, aspectRatio: 431.8 / 279.4 },
    Ledger: { widthMm: 431.8, heightMm: 279.4, aspectRatio: 431.8 / 279.4 },
};

export const defaultPrintSettings = (): PrintSettings => ({
    paperSize: "A4",
    pageOrientation: "Portrait",
    blackCornersEnabled: false,
    exportDpi: 300,
    imageQuality: "highest",
    includeBackSheet: false,
    backSheetOrder: "Interleaved",
    reverseBackOrder: false,
    mdfcHandling: "SideBySide",
    unit: "mm",
    cardSizePercent: 100,
    gapSpacing: 0,
    bleedEnabled: false,
    bleedWidth: 0,
    bleedStyle: "Black",
    cutGuidesEnabled: false,
    guideStyle: "Corner",
    guideWidth: 1,
    guideColor: "#000000",
});

const STORAGE_KEY = "mtg-proxy-print-settings";

export const savePrintSettings = (settings: PrintSettings): void => {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
        console.warn("Failed to save print settings to sessionStorage:", error);
    }
};

export const loadPrintSettings = (): PrintSettings | null => {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return { ...defaultPrintSettings(), ...(JSON.parse(raw) as Partial<PrintSettings>) };
    } catch (error) {
        console.warn("Failed to load print settings from sessionStorage:", error);
        return null;
    }
};
