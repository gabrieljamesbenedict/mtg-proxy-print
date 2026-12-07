import { useCallback, useRef, useState } from "react";
import type { MtgCard, PrintSettings } from "../model";
import { downloadPdf, exportDeckToPdf, type ExportProgress } from "../service";

type ShowToast = (message: string, options?: { type?: "info" | "success" | "warning" | "error" }) => unknown;

export const usePdfExport = (showToast: ShowToast) => {
    const [progress, setProgress] = useState<ExportProgress | null>(null);
    const runningRef = useRef(false);

    const exportPdf = useCallback(
        async (cardList: MtgCard[], settings: PrintSettings) => {
            if (runningRef.current) return;
            if (cardList.length === 0) {
                showToast("Add cards to your deck before exporting", { type: "warning" });
                return;
            }
            runningRef.current = true;
            setProgress({ percent: 0, phase: "rendering", page: 0, totalPages: 0 });
            try {
                const bytes = await exportDeckToPdf(cardList, settings, setProgress);
                downloadPdf(bytes, "mtg-proxies.pdf");
                showToast("Export to PDF completed", { type: "success" });
            } catch {
                showToast("Export to PDF failed", { type: "error" });
            } finally {
                runningRef.current = false;
                setProgress(null);
            }
        },
        [showToast]
    );

    return { isExporting: progress !== null, progress, exportPdf };
};
