import { Header, ControlBar, CardDisplay, Toast, useToast } from "./components";

import styles from "./App.module.css";

import type { MtgCard, PrintSettings } from "./model";
import { usePrintSettings, useCardList, useDeckImport, useModal } from "./hooks";
import { SearchCardModal } from "./components/Modal";
import { downloadPdf, exportDeckToPdf } from "./service";

const App = () => {
    const {
        cardList,
        addCard,
        addCardList,
        clearCardList,
        removeCard,
        updateCardAmountByDelta,
        replaceCardPrinting,
    } = useCardList();
    const { settings: printSettings, updateSettings } = usePrintSettings();
    const { toasts, showToast, dismissToast, pauseToast, resumeToast } = useToast();
    const { importDecklist } = useDeckImport({ addCardList, showToast, dismissToast });
    const { isOpen: isSearchOpen, open: openSearch, close: closeSearch } = useModal();

    const onImport = async (input: string) => {
        await importDecklist(input);
    };

    const onExport = async () => {
        if (cardList.length === 0) {
            showToast("Add cards to your deck before exporting", { type: "warning" });
            return;
        }

        const toastId = showToast("Generating PDF...", { type: "info", persistent: true });
        try {
            const pdfBytes = await exportDeckToPdf(cardList, printSettings);
            downloadPdf(pdfBytes, "mtg-proxies.pdf");
            dismissToast(toastId);
            showToast("Export to PDF completed", { type: "success" });
        } catch (error) {
            dismissToast(toastId);
            showToast("Export to PDF failed", { type: "error" });
        }
    };

    const handleAddSearchedCard = (card: MtgCard) => {
        addCard(card);
        const qty = card.amount ?? 1;
        const prefix = qty > 1 ? `${qty}x ` : "";
        showToast(`Added ${prefix}"${card.name}" to deck`, { type: "success" });
    };

    const handleChangePrinting = (oldCardId: string, newPrinting: MtgCard) => {
        replaceCardPrinting(oldCardId, newPrinting);
        showToast(
            `Changed printing to ${newPrinting.set.toUpperCase()} #${newPrinting.collector_number}`,
            { type: "success" }
        );
    };

    const onClear = () => {
        clearCardList();
        showToast("Deck cleared", { type: "success" });
    };

    const onSettingsChange = (settings: PrintSettings) => {
        updateSettings(settings);
    };

    return (
        <>
            <div className={styles.rootContainer}>
                <Header/>
                <div className={styles.bodyContainer}>
                    <ControlBar
                        cardList={cardList}
                        printSettings={printSettings}
                        onSettingsChange={onSettingsChange}
                        onImport={onImport}
                        onExport={onExport}
                        onClear={onClear}
                        removeCard={removeCard}
                        updateCardAmountByDelta={updateCardAmountByDelta}
                        onPreview={() => showToast("Preview coming soon", { type: "info" })}
                        onSearchCard={openSearch}
                    />
                    <CardDisplay
                        cardList={cardList}
                        removeCard={removeCard}
                        updateCardAmountByDelta={updateCardAmountByDelta}
                        onChangePrinting={handleChangePrinting}
                        onSearchCard={openSearch}
                    />
                </div>
            </div>
            <Toast
                toasts={toasts}
                dismissToast={dismissToast}
                pauseToast={pauseToast}
                resumeToast={resumeToast}
            />
            <SearchCardModal
                isOpen={isSearchOpen}
                onClose={closeSearch}
                onAddCard={handleAddSearchedCard}
                cardList={cardList}
            />
        </>
    );
}
 
export default App;
