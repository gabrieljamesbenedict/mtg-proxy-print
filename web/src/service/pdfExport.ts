import { PDFDocument, rgb, type PDFImage, type PDFPage } from "pdf-lib";
import { paperSizeDimensions, type ImageQuality, type MtgCard, type PrintSettings } from "../model";

export interface GridLayout {
    sheetWidthMm: number;
    sheetHeightMm: number;
    cardWidthMm: number;
    cardHeightMm: number;
    bleedMm: number;
    slotWidthMm: number;
    slotHeightMm: number;
    cols: number;
    rows: number;
    cardsPerPage: number;
    originXMm: number;
    originYMm: number;
}

interface PrintableSlot {
    card: MtgCard;
    faceIndex: number;
}

export const mmToPt = (mm: number): number => (mm * 72) / 25.4;

export const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
    const cleaned = hex.trim().replace(/^#/, "");
    if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
        return { r: 0, g: 0, b: 0 };
    }
    return {
        r: parseInt(cleaned.slice(0, 2), 16) / 255,
        g: parseInt(cleaned.slice(2, 4), 16) / 255,
        b: parseInt(cleaned.slice(4, 6), 16) / 255,
    };
};

export const calculateGridLayout = (settings: PrintSettings): GridLayout => {
    const dim = paperSizeDimensions[settings.paperSize];
    let sheetWidthMm = dim.widthMm;
    let sheetHeightMm = dim.heightMm;

    if (settings.pageOrientation === "Landscape") {
        [sheetWidthMm, sheetHeightMm] = [sheetHeightMm, sheetWidthMm];
    }

    const cardWidthMm = (63 * settings.cardSizePercent) / 100;
    const cardHeightMm = (88 * settings.cardSizePercent) / 100;
    const bleedMm = settings.bleedEnabled ? settings.bleedWidth : 0;
    const slotWidthMm = cardWidthMm + 2 * bleedMm;
    const slotHeightMm = cardHeightMm + 2 * bleedMm;

    const cols = Math.max(
        1,
        Math.floor((sheetWidthMm + settings.gapSpacing) / (slotWidthMm + settings.gapSpacing))
    );
    const rows = Math.max(
        1,
        Math.floor((sheetHeightMm + settings.gapSpacing) / (slotHeightMm + settings.gapSpacing))
    );

    const gridWidthMm = cols * slotWidthMm + (cols - 1) * settings.gapSpacing;
    const gridHeightMm = rows * slotHeightMm + (rows - 1) * settings.gapSpacing;

    return {
        sheetWidthMm,
        sheetHeightMm,
        cardWidthMm,
        cardHeightMm,
        bleedMm,
        slotWidthMm,
        slotHeightMm,
        cols,
        rows,
        cardsPerPage: cols * rows,
        originXMm: Math.max(0, (sheetWidthMm - gridWidthMm) / 2),
        originYMm: Math.max(0, (sheetHeightMm - gridHeightMm) / 2),
    };
};

export const getCardImageUrl = (
    card: MtgCard,
    faceIndex: number,
    quality: ImageQuality = "highest"
): string | undefined => {
    const imageSet = card.images[faceIndex] ?? card.images[0];
    switch (quality) {
        case "high":
            return imageSet?.display ?? imageSet?.png ?? imageSet?.grid ?? imageSet?.thumb;
        case "medium":
            return imageSet?.grid ?? imageSet?.display ?? imageSet?.thumb ?? imageSet?.png;
        case "low":
            return imageSet?.thumb ?? imageSet?.grid ?? imageSet?.display ?? imageSet?.png;
        case "highest":
        default:
            return imageSet?.png ?? imageSet?.display ?? imageSet?.grid ?? imageSet?.thumb;
    }
};

const isPngBytes = (bytes: Uint8Array): boolean =>
    bytes.length >= 4 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;

export const computeDownloadConcurrency = (
    hardwareConcurrency?: number,
    deviceMemory?: number
): number => {
    const nav =
        typeof navigator !== "undefined"
            ? (navigator as Navigator & { deviceMemory?: number })
            : undefined;

    const rawCores = hardwareConcurrency ?? nav?.hardwareConcurrency;
    const cores =
        typeof rawCores === "number" && Number.isFinite(rawCores) && rawCores > 0
            ? rawCores
            : 4;

    const rawMemory = deviceMemory ?? nav?.deviceMemory;
    const memoryGb =
        typeof rawMemory === "number" && Number.isFinite(rawMemory) && rawMemory > 0
            ? rawMemory
            : 4;

    const memoryCap = memoryGb <= 2 ? 2 : memoryGb <= 4 ? 4 : 8;
    return Math.max(2, Math.min(Math.floor(cores), memoryCap));
};

const downloadImage = async (url: string): Promise<ArrayBuffer | null> => {
    try {
        const response = await fetch(url);
        if (!response.ok) return null;
        return await response.arrayBuffer();
    } catch {
        return null;
    }
};

const boundedDownloads = async (
    urls: string[],
    concurrency: number
): Promise<Map<string, ArrayBuffer | null>> => {
    const results = new Map<string, ArrayBuffer | null>();
    const queue = [...urls];
    const workers = Array.from({ length: Math.max(1, concurrency) }, async () => {
        while (queue.length > 0) {
            const url = queue.shift()!;
            results.set(url, await downloadImage(url));
        }
    });
    await Promise.all(workers);
    return results;
};

const drawCutGuides = (
    page: PDFPage,
    layout: GridLayout,
    settings: PrintSettings,
    slotsOnPage: number
): void => {
    if (!settings.cutGuidesEnabled || slotsOnPage === 0) return;

    const { r, g, b } = hexToRgb(settings.guideColor);
    const color = rgb(r, g, b);
    const thickness = Math.max(0.25, settings.guideWidth * 0.5);

    if (settings.guideStyle === "Grid") {
        const pageW = mmToPt(layout.sheetWidthMm);
        const pageH = mmToPt(layout.sheetHeightMm);

        for (let c = 0; c < layout.cols; c++) {
            const trimLeftMm = layout.originXMm + c * (layout.slotWidthMm + settings.gapSpacing) + layout.bleedMm;
            const trimRightMm = trimLeftMm + layout.cardWidthMm;

            page.drawLine({
                start: { x: mmToPt(trimLeftMm), y: 0 },
                end: { x: mmToPt(trimLeftMm), y: pageH },
                thickness,
                color,
            });
            page.drawLine({
                start: { x: mmToPt(trimRightMm), y: 0 },
                end: { x: mmToPt(trimRightMm), y: pageH },
                thickness,
                color,
            });
        }

        for (let row = 0; row < layout.rows; row++) {
            const trimTopMm = layout.originYMm + row * (layout.slotHeightMm + settings.gapSpacing) + layout.bleedMm;
            const trimBottomMm = trimTopMm + layout.cardHeightMm;

            const yTop = mmToPt(layout.sheetHeightMm - trimTopMm);
            const yBottom = mmToPt(layout.sheetHeightMm - trimBottomMm);

            page.drawLine({
                start: { x: 0, y: yTop },
                end: { x: pageW, y: yTop },
                thickness,
                color,
            });
            page.drawLine({
                start: { x: 0, y: yBottom },
                end: { x: pageW, y: yBottom },
                thickness,
                color,
            });
        }
        return;
    }

    // Corner guides
    const tickPt = mmToPt(3);
    for (let idx = 0; idx < slotsOnPage; idx++) {
        const col = idx % layout.cols;
        const row = Math.floor(idx / layout.cols);

        const trimLeftMm = layout.originXMm + col * (layout.slotWidthMm + settings.gapSpacing) + layout.bleedMm;
        const trimTopMm = layout.originYMm + row * (layout.slotHeightMm + settings.gapSpacing) + layout.bleedMm;

        const x1 = mmToPt(trimLeftMm);
        const x2 = mmToPt(trimLeftMm + layout.cardWidthMm);
        const yTop = mmToPt(layout.sheetHeightMm - trimTopMm);
        const yBottom = mmToPt(layout.sheetHeightMm - (trimTopMm + layout.cardHeightMm));

        // Top-left
        page.drawLine({ start: { x: x1, y: yTop }, end: { x: x1 + tickPt, y: yTop }, thickness, color });
        page.drawLine({ start: { x: x1, y: yTop }, end: { x: x1, y: yTop - tickPt }, thickness, color });
        // Top-right
        page.drawLine({ start: { x: x2, y: yTop }, end: { x: x2 - tickPt, y: yTop }, thickness, color });
        page.drawLine({ start: { x: x2, y: yTop }, end: { x: x2, y: yTop - tickPt }, thickness, color });
        // Bottom-left
        page.drawLine({ start: { x: x1, y: yBottom }, end: { x: x1 + tickPt, y: yBottom }, thickness, color });
        page.drawLine({ start: { x: x1, y: yBottom }, end: { x: x1, y: yBottom + tickPt }, thickness, color });
        // Bottom-right
        page.drawLine({ start: { x: x2, y: yBottom }, end: { x: x2 - tickPt, y: yBottom }, thickness, color });
        page.drawLine({ start: { x: x2, y: yBottom }, end: { x: x2, y: yBottom + tickPt }, thickness, color });
    }
};

export type ExportProgress = {
    percent: number;
    phase: "rendering" | "saving";
    page: number;
    totalPages: number;
};

const yieldToUi = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export const exportDeckToPdf = async (
    cardList: MtgCard[],
    settings: PrintSettings,
    onProgress?: (progress: ExportProgress) => void
): Promise<Uint8Array> => {
    const pdfDoc = await PDFDocument.create();
    const layout = calculateGridLayout(settings);
    const downloadConcurrency = computeDownloadConcurrency();

    const frontSlots: PrintableSlot[] = [];
    for (const card of cardList) {
        const qty = Math.max(1, card.amount ?? 1);
        const hasBackFace =
            (Array.isArray(card.faces) && card.faces.length > 1) ||
            (Array.isArray(card.images) && card.images.length > 1);

        for (let i = 0; i < qty; i++) {
            frontSlots.push({ card, faceIndex: 0 });
            if (settings.mdfcHandling === "SideBySide" && !settings.includeBackSheet && hasBackFace) {
                frontSlots.push({ card, faceIndex: 1 });
            }
        }
    }

    const frontPages: PrintableSlot[][] = [];
    for (let i = 0; i < frontSlots.length; i += layout.cardsPerPage) {
        frontPages.push(frontSlots.slice(i, i + layout.cardsPerPage));
    }

    const totalPages = frontPages.length * (settings.includeBackSheet ? 2 : 1);
    let donePages = 0;
    const report = (phase: ExportProgress["phase"], percent: number) =>
        onProgress?.({ percent: Math.round(percent), phase, page: donePages, totalPages });
    report("rendering", 0);

    const renderPage = async (slots: PrintableSlot[], mirrorColumns: boolean): Promise<void> => {
        await renderPageInner(slots, mirrorColumns);
        donePages++;
        report("rendering", (donePages / Math.max(1, totalPages)) * 95);
        await yieldToUi();
    };

    const renderPageInner = async (slots: PrintableSlot[], mirrorColumns: boolean): Promise<void> => {
        const page = pdfDoc.addPage([mmToPt(layout.sheetWidthMm), mmToPt(layout.sheetHeightMm)]);
        const drawBlackBacking =
            settings.blackCornersEnabled ||
            (settings.bleedEnabled && settings.bleedStyle === "Black");
        const fillFullSlot = settings.bleedEnabled && settings.bleedStyle === "Pre-bleeded";

        const pageUrls = new Set<string>();
        for (const slot of slots) {
            const url = getCardImageUrl(slot.card, slot.faceIndex, settings.imageQuality);
            if (url) pageUrls.add(url);
        }
        const downloaded = await boundedDownloads([...pageUrls], downloadConcurrency);
        // Embed each unique URL once per page; duplicates reuse the embedded image.
        const pageEmbedded = new Map<string, PDFImage | null>();

        for (let idx = 0; idx < slots.length; idx++) {
            const slot = slots[idx];
            const rawCol = idx % layout.cols;
            const col = mirrorColumns ? layout.cols - 1 - rawCol : rawCol;
            const row = Math.floor(idx / layout.cols);

            const slotXMm = layout.originXMm + col * (layout.slotWidthMm + settings.gapSpacing);
            const slotYMm = layout.originYMm + row * (layout.slotHeightMm + settings.gapSpacing);

            if (drawBlackBacking) {
                page.drawRectangle({
                    x: mmToPt(slotXMm),
                    y: mmToPt(layout.sheetHeightMm - slotYMm - layout.slotHeightMm),
                    width: mmToPt(layout.slotWidthMm),
                    height: mmToPt(layout.slotHeightMm),
                    color: rgb(0, 0, 0),
                });
            }

            const imageUrl = getCardImageUrl(slot.card, slot.faceIndex, settings.imageQuality);
            if (imageUrl) {
                let embedded: PDFImage | null = null;
                if (pageEmbedded.has(imageUrl)) {
                    embedded = pageEmbedded.get(imageUrl) ?? null;
                } else {
                    const bytes = downloaded.get(imageUrl) ?? null;
                    if (bytes) {
                        try {
                            embedded = isPngBytes(new Uint8Array(bytes))
                                ? await pdfDoc.embedPng(bytes)
                                : await pdfDoc.embedJpg(bytes);
                        } catch {
                            embedded = null;
                        }
                        downloaded.set(imageUrl, null);
                    }
                    pageEmbedded.set(imageUrl, embedded);
                }
                if (embedded) {
                    const imgXMm = fillFullSlot ? slotXMm : slotXMm + layout.bleedMm;
                    const imgYMm = fillFullSlot ? slotYMm : slotYMm + layout.bleedMm;
                    const imgWMm = fillFullSlot ? layout.slotWidthMm : layout.cardWidthMm;
                    const imgHMm = fillFullSlot ? layout.slotHeightMm : layout.cardHeightMm;

                    page.drawImage(embedded, {
                        x: mmToPt(imgXMm),
                        y: mmToPt(layout.sheetHeightMm - imgYMm - imgHMm),
                        width: mmToPt(imgWMm),
                        height: mmToPt(imgHMm),
                    });
                }
            }
        }

        drawCutGuides(page, layout, settings, slots.length);
    };

    if (!settings.includeBackSheet) {
        for (const pageSlots of frontPages) {
            await renderPage(pageSlots, false);
        }
    } else if (settings.backSheetOrder === "Interleaved") {
        for (const pageSlots of frontPages) {
            await renderPage(pageSlots, false);
            const backSlots = pageSlots.map((s) => ({ card: s.card, faceIndex: 1 }));
            await renderPage(
                settings.reverseBackOrder ? [...backSlots].reverse() : backSlots,
                true
            );
        }
    } else {
        for (const pageSlots of frontPages) {
            await renderPage(pageSlots, false);
        }
        const orderedBackPages = settings.reverseBackOrder ? [...frontPages].reverse() : frontPages;
        for (const pageSlots of orderedBackPages) {
            const backSlots = pageSlots.map((s) => ({ card: s.card, faceIndex: 1 }));
            await renderPage(
                settings.reverseBackOrder ? [...backSlots].reverse() : backSlots,
                true
            );
        }
    }

    report("saving", 95);
    await yieldToUi();
    const bytes = await pdfDoc.save();
    report("saving", 100);
    return bytes;
};

export const downloadPdf = (bytes: Uint8Array, filename = "mtg-proxies.pdf"): void => {
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
