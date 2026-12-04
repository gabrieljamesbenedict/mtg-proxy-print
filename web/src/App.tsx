import { Header, ControlBar, CardDisplay } from "./components";

import styles from "./App.module.css"
import type { PrintSettings } from "./model";
import { usePrintSettings, useCardList } from "./hooks";
import { parseCardList, getCardCollection } from "./service";

const App = () => {
    const { cardList, addCardList, clearCardList } = useCardList();
    const { settings: printSettings, updateSettings } = usePrintSettings();

    const onImport = async (input: string) => {
        try {
            const identifiers = parseCardList(input);
            const cards = await getCardCollection(identifiers);
            addCardList(cards);
        } catch (error) {
            console.error("Failed to import decklist:", error);
        }
    };

    const onExport = () => {
        console.log("Export to PDF", { printSettings, cardList });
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
                        onClear={clearCardList}
                    />
                    <CardDisplay cardDisplayList={cardList}/>
                </div>
            </div>
        </>
    );
}
 
export default App;
