import type { MtgCard } from "../../model";
import { defaultPrintSettings } from "../../model";
import type { ExportProgress } from "../../service";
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
    onExport?: () => void;
    exportProgress?: ExportProgress | null;
    onClear: () => void;
    removeCard: (id: string) => void;
    updateCardAmountByDelta: (id: string, delta: number) => void;
    onPreview?: () => void;
    onSearchCard?: () => void;
}

const ControlBar = ({
    cardList,
    printSettings,
    onSettingsChange,
    onImport,
    onExport,
    exportProgress,
    onClear,
    removeCard,
    updateCardAmountByDelta,
    onPreview,
    onSearchCard,
}: ControlBarProps) => {
    return (
        <section className={styles.rootContainer} aria-label="Deck controls and statistics">
            <DeckImport onImport={onImport} onClear={onClear} onSearchCard={onSearchCard} />
            <DeckStatistics
                cardList={cardList}
                printSettings={printSettings}
            />
            <PrintSettingsComponent
                printSettings={printSettings}
                onSettingsChange={onSettingsChange}
                onExport={onExport}
                exportProgress={exportProgress}
                onPreview={onPreview}
            />
        </section>
    );
};

export default ControlBar;
