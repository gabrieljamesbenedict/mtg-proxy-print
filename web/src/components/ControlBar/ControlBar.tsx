import type { PaperSize, ExportDpi } from "../../model/PrintSettings";
import { defaultPrintSettings } from "../../model/PrintSettings";
import styles from "./ControlBar.module.css";
import DeckImport from "../DeckImport/DeckImport";
import PrintSettings from "../PrintSettings/PrintSettings";
import DeckStatistics from "../DeckStatistics/DeckStatistics";

type PrintSettingsValue = ReturnType<typeof defaultPrintSettings>;

interface ControlBarProps {
    cardList: MtgCard[];
    printSettings: PrintSettingsValue;
    onSettingsChange: (settings: PrintSettingsValue) => void;
    onImport: (decklist: string) => void;
    onExport: () => void;
}

const ControlBar = ({ cardList, printSettings, onSettingsChange, onImport, onExport }: ControlBarProps) => {
    return (
        <section className={styles["root-container"]} aria-label="Deck controls and statistics">
            <DeckImport onImport={onImport} onExport={onExport} />
            <PrintSettings printSettings={printSettings} onSettingsChange={onSettingsChange} />
            <DeckStatistics cardList={cardList} printSettings={printSettings} />
        </section>
    );
};

export default ControlBar;
