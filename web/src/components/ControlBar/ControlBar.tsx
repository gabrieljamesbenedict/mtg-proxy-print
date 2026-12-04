import type { MtgCard } from "../../model";
import { defaultPrintSettings } from "../../model";
import styles from "./ControlBar.module.css";
import DeckImport from "../DeckImport";
import PrintSettingsComponent from "../PrintSettings";
import DeckStatistics from "../DeckStatistics";

type PrintSettingsValue = ReturnType<typeof defaultPrintSettings>;

interface ControlBarProps {
    cardList: MtgCard[];
    printSettings: PrintSettingsValue;
    onSettingsChange: (settings: PrintSettingsValue) => void;
    onImport: (decklist: string) => void;
    onExport: () => void;
    onClear: () => void;
}

const ControlBar = ({ cardList, printSettings, onSettingsChange, onImport, onExport, onClear }: ControlBarProps) => {
    return (
        <section className={styles["root-container"]} aria-label="Deck controls and statistics">
            <DeckImport onImport={onImport} onExport={onExport} onClear={onClear} />
            <PrintSettingsComponent printSettings={printSettings} onSettingsChange={onSettingsChange} />
            <DeckStatistics cardList={cardList} printSettings={printSettings} />
        </section>
    );
};

export default ControlBar;
