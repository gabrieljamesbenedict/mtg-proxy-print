import { Header, ControlBar, CardDisplay, Toast, useToast } from "./components";

import styles from "./App.module.css";

import type { MtgCard, PrintSettings } from "./model";
import { usePrintSettings, useCardList, useDeckImport, useModal } from "./hooks";
import { SearchCardModal } from "./components/Modal";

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

    const onExport = () => {
        console.log("Export to PDF", { printSettings, cardList });
        showToast("Export to PDF started", { type: "info" });
        setTimeout(() => showToast("Export to PDF completed", { type: "success" }), 1200);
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
