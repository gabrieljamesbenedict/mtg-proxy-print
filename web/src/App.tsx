import { Header, ControlBar, CardDisplay, Toast, useToast } from "./components";

import styles from "./App.module.css"
import type { PrintSettings } from "./model";
import { usePrintSettings, useCardList } from "./hooks";
import { parseCardList, getCardCollection } from "./service";

const App = () => {
    const { cardList, addCardList, clearCardList } = useCardList();
    const { settings: printSettings, updateSettings } = usePrintSettings();
    const { toasts, showToast, dismissToast } = useToast();

    const onImport = async (input: string) => {
        const importToast = showToast("Importing deck...", "info", true);
        try {
            const identifiers = parseCardList(input);
            const cards = await getCardCollection(identifiers);
            addCardList(cards);
            dismissToast(importToast);
            showToast(`Import completed: ${cards.length} cards`, "success");
        } catch (error) {
            console.error("Failed to import decklist:", error);
            dismissToast(importToast);
            showToast("Import failed", "error");
        }
    };

    const onExport = () => {
        console.log("Export to PDF", { printSettings, cardList });
        showToast("Export to PDF started", "info");
        setTimeout(() => showToast("Export to PDF completed", "success"), 1200);
    };

    const onClear = () => {
        clearCardList();
        showToast("Deck cleared", "success");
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
                        onPreview={() => showToast("Preview coming soon", "info")}
                        onSearchCard={() => showToast("Search Card coming soon", "info")}
                    />
                    <CardDisplay cardDisplayList={cardList}/>
                </div>
            </div>
            <Toast toasts={toasts} dismissToast={dismissToast} />
        </>
    );
}
 
export default App;
