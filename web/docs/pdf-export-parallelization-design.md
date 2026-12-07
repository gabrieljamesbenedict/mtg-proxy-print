# PDF Export Parallelization Design

## Context

The MTG Proxy Print web application generates printable proxy PDFs when the user clicks **"Export to PDF"** in the UI. The current implementation lives in `web/src/service/pdfExport.ts` and is orchestrated from `web/src/App.tsx`.

### How the export works today

1. **UI trigger**: `App.tsx` calls `exportDeckToPdf(cardList, printSettings)` when the button is pressed.
2. **Grid layout**: `calculateGridLayout()` computes sheet dimensions, card slots, columns, rows, and origins based on `PrintSettings` (paper size, orientation, bleed, gap spacing, etc.).
3. **Slot expansion**: Each card in the deck is expanded into `amount` copies. Double-faced cards may add a second face slot depending on `mdfcHandling`.
4. **Pagination**: Slots are chunked into pages of `cardsPerPage`.
5. **Per-page rendering**: For each page, `pdfDoc.addPage()` creates a page. For every slot, the code fetches the card image URL via `fetch()`, embeds it into `pdfDoc` (`embedPng`/`embedJpg`), draws it via `page.drawImage()`, and optionally draws cut guides. Images are cached in a `Map<string, PDFImage>` keyed by URL so duplicates across pages are not re-embedded.
6. **Back sheets**: Depending on `includeBackSheet` and `backSheetOrder`, back faces are rendered either interleaved with fronts or grouped after all fronts.
7. **Save & download**: `pdfDoc.save()` serializes the document to `Uint8Array`, which is then downloaded via a blob URL.

### The bottleneck

PDF page rendering and image embedding are **strictly sequential** inside `renderPage()` because they mutate a single `PDFDocument` object graph (`pdf-lib` is not thread-safe and `PDFDocument`/`PDFPage` cannot be transferred to Web Workers). The only safely parallelizable work is **image network fetching**. The current code fetches images one-at-a-time inside the render loop, meaning a 100-card deck incurs the sum of all network latencies before the PDF is even assembled.

### Memory constraints

- Typical deck: 100 cards, ~70–80 unique images.
- Image size: 10–15 MB compressed each.
- Raw payload for unique images: ~700 MB–1.2 GB.
- Browser tab memory limits are commonly in the 1–2 GB range.
- Holding all raw `ArrayBuffer`s simultaneously **before** embedding risks out-of-memory crashes.
- The recommended pattern: download a bounded batch concurrently, embed immediately into `pdfDoc`, then release the `ArrayBuffer`.

---

## Changes

### 1. Add bounded concurrent download pool

- **Description**: Introduce `boundedDownloads()` and `downloadImage()` helpers that fetch image URLs with a configurable concurrency cap. This allows multiple image network requests to be in flight simultaneously while preventing the browser from overwhelming its connection pool or exhausting memory by buffering every image at once. Results are returned as a `Map<string, ArrayBuffer | null>` keyed by URL.
- **Files**: `web/src/service/pdfExport.ts`
- **Implementation**:

Before:
```ts
import { PDFDocument, rgb, type PDFImage, type PDFPage } from "pdf-lib";
import { paperSizeDimensions, type MtgCard, type PrintSettings } from "../model";
```

After:
```ts
import { PDFDocument, rgb, type PDFImage, type PDFPage } from "pdf-lib";
import { paperSizeDimensions, type MtgCard, type PrintSettings } from "../model";

type DownloadEntry = {
    url: string;
    promise: Promise<ArrayBuffer | null>;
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
```

---

### 2. Restructure `renderPage` for per-page parallel fetches and immediate embed

- **Description**: Rewrite `renderPage()` so that instead of sequentially `await`-ing `fetch()` + `embedPng()` for each slot one-by-one, it first identifies the unique image URLs required by the current page, downloads them concurrently using the bounded pool, then iterates the slots and embeds each downloaded `ArrayBuffer` into `pdfDoc` immediately upon availability. After embedding, the raw `ArrayBuffer` reference is dropped so the garbage collector can reclaim it. This keeps peak memory bounded to roughly one page of images plus a small in-flight download buffer, rather than the entire deck.
- **Files**: `web/src/service/pdfExport.ts`
- **Implementation**:

Before:
```ts
    const renderPage = async (slots: PrintableSlot[], mirrorColumns: boolean): Promise<void> => {
        const page = pdfDoc.addPage([mmToPt(layout.sheetWidthMm), mmToPt(layout.sheetHeightMm)]);
        const drawBlackBacking =
            settings.blackCornersEnabled ||
            (settings.bleedEnabled && settings.bleedStyle === "Black");
        const fillFullSlot = settings.bleedEnabled && settings.bleedStyle === "Pre-bleeded";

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

            const imageUrl = getCardImageUrl(slot.card, slot.faceIndex);
            if (imageUrl) {
                const embedded = await embedImageFromUrl(pdfDoc, imageUrl, imageCache);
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
```

After:
```ts
    const IMAGE_DOWNLOAD_CONCURRENCY = 4;

    const renderPage = async (slots: PrintableSlot[], mirrorColumns: boolean): Promise<void> => {
        const page = pdfDoc.addPage([mmToPt(layout.sheetWidthMm), mmToPt(layout.sheetHeightMm)]);
        const drawBlackBacking =
            settings.blackCornersEnabled ||
            (settings.bleedEnabled && settings.bleedStyle === "Black");
        const fillFullSlot = settings.bleedEnabled && settings.bleedStyle === "Pre-bleeded";

        // Collect unique image URLs required by this page only
        const pageUrls = new Set<string>();
        for (const slot of slots) {
            const url = getCardImageUrl(slot.card, slot.faceIndex);
            if (url) pageUrls.add(url);
        }

        // Concurrently download this page's images using a bounded pool
        const downloaded = await boundedDownloads([...pageUrls], IMAGE_DOWNLOAD_CONCURRENCY);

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

            const imageUrl = getCardImageUrl(slot.card, slot.faceIndex);
            if (imageUrl) {
                const bytes = downloaded.get(imageUrl) ?? null;
                let embedded: PDFImage | null = null;
                if (bytes) {
                    embedded = isPngBytes(new Uint8Array(bytes))
                        ? await pdfDoc.embedPng(bytes)
                        : await pdfDoc.embedJpg(bytes);
                    // Release the raw ArrayBuffer now that pdf-lib has copied what it needs
                    downloaded.set(imageUrl, null);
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
```

---

### 3. Remove cross-page image cache (`imageCache`)

- **Description**: The original code maintained a `Map<string, PDFImage>` cache across all pages so that if the same card image appeared on multiple pages, it was embedded only once and retained for the lifetime of the document. While this avoided duplicate embedding, it also meant every unique image in the deck remained resident in the `PDFDocument` object graph simultaneously. With per-page downloading and immediate embedding, images are consumed and released as each page is rendered, eliminating the need for a long-lived `PDFImage` cache and significantly reducing sustained memory pressure.
- **Files**: `web/src/service/pdfExport.ts`
- **Implementation**:

Before:
```ts
export const exportDeckToPdf = async (
    cardList: MtgCard[],
    settings: PrintSettings
): Promise<Uint8Array> => {
    const pdfDoc = await PDFDocument.create();
    const layout = calculateGridLayout(settings);
    const imageCache = new Map<string, PDFImage>();

    const frontSlots: PrintableSlot[] = [];
```

After:
```ts
export const exportDeckToPdf = async (
    cardList: MtgCard[],
    settings: PrintSettings
): Promise<Uint8Array> => {
    const pdfDoc = await PDFDocument.create();
    const layout = calculateGridLayout(settings);

    const frontSlots: PrintableSlot[] = [];
```

---

### 4. Remove unused `embedImageFromUrl` helper

- **Description**: `embedImageFromUrl()` previously encapsulated fetch, embed, and cross-page caching in one sequential function. The new architecture splits network I/O (bounded pool) from PDF embedding (main thread, immediate), so this helper is no longer invoked anywhere and must be deleted to avoid dead code.
- **Files**: `web/src/service/pdfExport.ts`
- **Implementation**:

Before:
```ts
const embedImageFromUrl = async (
    pdfDoc: PDFDocument,
    url: string,
    cache: Map<string, PDFImage>
): Promise<PDFImage | null> => {
    const cached = cache.get(url);
    if (cached) return cached;

    try {
        const response = await fetch(url);
        if (!response.ok) return null;
        const bytes = new Uint8Array(await response.arrayBuffer());
        const embedded = isPngBytes(bytes)
            ? await pdfDoc.embedPng(bytes)
            : await pdfDoc.embedJpg(bytes);
        cache.set(url, embedded);
        return embedded;
    } catch {
        return null;
    }
};
```

After: (delete the entire `embedImageFromUrl` function block)

---

## Why Web Workers are not used for pdf-lib

- `PDFDocument`, `PDFPage`, and `PDFImage` are bound to the main thread's JavaScript realm in pdf-lib. They cannot be transferred to or shared with Web Workers.
- A worker can `fetch()` image bytes and `postMessage` an `ArrayBuffer` back, but it cannot call `pdfDoc.embedPng()` or `page.drawImage()`.
- Therefore, workers (if used at all) are limited to the download phase only; all PDF object mutation remains on the main thread.

## Expected outcome

- **Speed**: Network fetches for images on the same page overlap, reducing total export wall-clock time compared to sequential `await fetch()` per slot.
- **Memory**: Peak memory stays close to one page's worth of images plus a small bounded download buffer (~4 concurrent downloads), avoiding the ~1.2 GB spike that would occur if all 70–80 unique images were buffered simultaneously before embedding.