# PDF Export Parallelization Enhancements

## Brief information and context

This document describes enhancements to the MTG Proxy Print web application's PDF export pipeline, building on parallelization work already present in `web/src/service/pdfExport.ts` (bounded concurrent downloads via `boundedDownloads()`/`downloadImage()`, per-page fetching with immediate embed and buffer release, per-page `pageEmbedded` map replacing the cross-page `imageCache`, and `embedImageFromUrl` removed).

### Current state of the codebase

- **PDF export entry point**: `web/src/service/pdfExport.ts` — `exportDeckToPdf(cardList, settings, onProgress?)` orchestrates grid layout, slot expansion, pagination, per-page rendering, back sheets, and save/download.
- **Image selection**: `getCardImageUrl(card, faceIndex)` (line 81 of pdfExport.ts) currently hard-codes a PNG-first preference (`png ?? display ?? grid ?? thumb`).
- **Concurrency**: Module-level constant `IMAGE_DOWNLOAD_CONCURRENCY = 4` (line 93), passed to `boundedDownloads` at line 269.
- **Print settings model**: `web/src/model/PrintSettings.ts` — `PrintSettings` interface with `defaultPrintSettings()`, persisted via sessionStorage in `savePrintSettings`/`loadPrintSettings` (JSON round-trip, so new fields are automatically persisted).
- **Print settings UI**: `web/src/components/PrintSettings/PrintSettings.tsx` — form with segmented controls (Orientation, Units) using the `.segmented-control` and `settingRow--segmented` CSS classes defined in `PrintSettings.module.css`.
- **Card image model**: `web/src/model/MtgCard.ts` — `CardImageSet` carries `thumb`, `grid`, `display`, `png` URLs.
- **Constraints**: pdf-lib objects (`PDFDocument`, `PDFPage`, `PDFImage`) are main-thread only; only image network fetching is safely parallelizable. Memory is bounded by downloading one page at a time and releasing `ArrayBuffer`s after embed.

---

## The changes discussed

### 1. Image Quality Setting
- Description: Add a new `imageQuality` option to `PrintSettings` so users can choose between Highest, High, Medium, Low image quality for PDF export, mapping to PNG/display/grid/thumb URLs respectively. Defaults to Highest to preserve existing output behavior. Lower quality tiers download smaller images, reducing export time and memory pressure.
- Files: `web/src/model/PrintSettings.ts`
- Implementation: Define `export type ImageQuality = "highest" | "high" | "medium" | "low";`, add `imageQuality: ImageQuality;` to the `PrintSettings` interface with default `"highest"` in `defaultPrintSettings()`. sessionStorage persistence is handled automatically by the existing JSON round-trip in `savePrintSettings`/`loadPrintSettings`.

### 2. Quality-Aware Image URL Selection
- Description: Make `getCardImageUrl` honor the chosen image quality instead of always preferring PNG, so lower-quality settings download smaller images and export faster. Each tier prefers its target URL first, then falls back through the others.
- Files: `web/src/service/pdfExport.ts`
- Implementation: Change `getCardImageUrl(card, faceIndex)` to `getCardImageUrl(card, faceIndex, quality)` with a switch statement per quality tier, each with its own preferred-first fallback chain (e.g., Low prefers thumb → grid → display → png). Thread `settings.imageQuality` through `renderPageInner` to both call sites (page URL collection and per-slot embedding). URL dedup by `pageUrls` Set remains valid since quality is a global setting.

### 3. Image Quality UI (Segmented Radio Button)
- Description: Add a new "Image Quality" field in the Print Settings form using a segmented radio button control, consistent with the existing Orientation/Units segmented controls.
- Files: `web/src/components/PrintSettings/PrintSettings.tsx`
- Implementation: Destructure `imageQuality` from `printSettings`, add a `printSettingsSettingsField` with a segmented control using the existing `.segmented-control` CSS module class (radios styled as buttons) with four labels: Highest, High, Medium, Low. Each button toggles `imageQuality` via `setSetting`. Place near "Export Resolution" since it is quality-related.

### 4. Dynamic Parallel Download Controller
- Description: Replace the hardcoded `IMAGE_DOWNLOAD_CONCURRENCY = 4` with a computed concurrency based on device CPU cores and memory, so stronger devices do more parallel work while low-end devices stay within safe bounds and never crash.
- Files: `web/src/service/pdfExport.ts`
- Implementation: Add `computeDownloadConcurrency()` reading `navigator.hardwareConcurrency` (fallback 4) and `navigator.deviceMemory` (fallback 4 GB). Scale concurrency with cores, apply a floor for low-memory devices so they don't crash, cap at a sane max mindful of per-origin connection limits. Call it once at the start of `exportDeckToPdf` and pass the result into `boundedDownloads` instead of the module constant.

---

### Suggested implementation order
1. Add `ImageQuality` type + setting to `PrintSettings.ts`
2. Wire `getCardImageUrl` to honor `settings.imageQuality` in `pdfExport.ts`
3. Add the segmented radio UI in `PrintSettings.tsx`
4. Replace `IMAGE_DOWNLOAD_CONCURRENCY` constant with `computeDownloadConcurrency()` in `pdfExport.ts`
5. Add/update tests (quality mapping, concurrency bounds)

### Notes for AI consumers
- `navigator.deviceMemory` is Chrome/Chromium-only; always guard with fallback.
- `navigator.hardwareConcurrency` is widely supported but can return 0; guard with fallback.
- Do not attempt to move `PDFDocument`/`PDFPage`/`PDFImage` to Web Workers — they are realm-bound to the main thread. Workers are limited to the download phase only.
- Concurrency is computed once per export to keep behavior stable mid-export.
