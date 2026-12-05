import { Header, ControlBar, CardDisplay, Toast, useToast } from "./components";

import styles from "./App.module.css"
import type { PrintSettings } from "./model";
import { usePrintSettings, useCardList, useDeckImport, useModal } from "./hooks";
import SearchCardModal from "./components/Modal/SearchCardModal";

const App = () => {
    const { cardList, addCardList, clearCardList, removeCard, updateCardAmountByDelta } = useCardList();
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

    const onSearchCard = (cardName: string) => {
        console.log("Search card:", cardName);
        closeSearch();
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
            <div className={styles["root-container"]}>
                <Header/>
                <div className={styles["body-container"]}>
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
                onSearchCard={onSearchCard}
            />
        </>
    );
}
 
export default App;
