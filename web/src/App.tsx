import { useState } from "react";

import Header from "./components/Header/Header";

import styles from "./App.module.css"
import type { ScryfallCard } from "./model/ScryfallCard";
import type { PrintSettings } from "./model/PrintSettings";
import { usePrintSettings } from "./hooks/usePrintSettings";
import { parseCardList } from "./service/parser";
import { getCardCollection } from "./service/scryfall";
import { mapToLocalModel } from "./service/mtg";

import ControlBar from "./components/ControlBar/ControlBar";
import CardDisplay from "./components/CardDisplay/CardDisplay";

const App = () => {

    const [cardList, setCardList] = useState<ScryfallCard[]>([])
    const { settings: printSettings, updateSettings } = usePrintSettings();

    const onImport = async (input: string) => {
        try {
            const identifiers = parseCardList(input);
            const cards = await getCardCollection(identifiers);
            setCardList(cards);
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
                    />
                    <CardDisplay cardDisplayList={cardList}/>
                </div>
            </div>
        </>
    );
}
 
export default App;
