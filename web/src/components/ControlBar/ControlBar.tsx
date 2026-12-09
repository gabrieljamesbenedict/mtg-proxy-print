import { useState } from "react";
import type { MtgCard } from "../../model";
import { defaultPrintSettings } from "../../model";
import type { ExportProgress } from "../../service";
import { calculateDeckStats, calculatePrintSummary, cn } from "../../utils";
import styles from "./ControlBar.module.css";

import DeckImport from "../DeckImport";
import PrintSettingsComponent from "../PrintSettings";
import DeckStatistics from "../DeckStatistics";

type PrintSettingsValue = ReturnType<typeof defaultPrintSettings>;
type ControlTab = "import" | "stats" | "print";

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

const TAB_ITEMS: Array<{ key: ControlTab; label: string }> = [
    { key: "import", label: "Import" },
    { key: "stats", label: "Stats" },
    { key: "print", label: "Print" },
];

const ControlBar = ({
    cardList,
    printSettings,
    onSettingsChange,
    onImport,
    onExport,
    exportProgress,
    onClear,
    onPreview,
    onSearchCard,
}: ControlBarProps) => {
    const [activeTab, setActiveTab] = useState<ControlTab | null>("import");

    const { totalCards } = calculateDeckStats(cardList);
    const printSummary = calculatePrintSummary(totalCards, cardList, printSettings);

    const handleTabClick = (tab: ControlTab) => {
        setActiveTab((prev) => (prev === tab ? null : tab));
    };

    return (
        <section className={styles.rootContainer} aria-label="Deck controls and statistics">
            <div className={styles.mobileTabBar} role="tablist" aria-label="Deck panels">
                {TAB_ITEMS.map(({ key, label }) => {
                    const isActive = activeTab === key;
                    return (
                        <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            className={cn(styles.mobileTabButton, isActive && styles.mobileTabButtonActive)}
                            onClick={() => handleTabClick(key)}
                        >
                            <span>{label}</span>
                            <svg
                                className={cn(styles.mobileTabChevron, isActive && styles.mobileTabChevronOpen)}
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.25"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <polyline points="6 9 12 15 18 9" />
                            </svg>
                        </button>
                    );
                })}
            </div>

            <div className={styles.panelImport} data-active={activeTab === "import"}>
                <DeckImport onImport={onImport} onClear={onClear} onSearchCard={onSearchCard} />
            </div>

            <div className={styles.panelStats} data-active={activeTab === "stats"}>
                <DeckStatistics
                    cardList={cardList}
                    printSettings={printSettings}
                />
            </div>

            <div className={styles.panelPrint} data-active={activeTab === "print"}>
                <PrintSettingsComponent
                    printSettings={printSettings}
                    onSettingsChange={onSettingsChange}
                    onExport={onExport}
                    exportProgress={exportProgress}
                    onPreview={onPreview}
                />
            </div>

            <div className={styles.mobileBottomBar}>
                <div className={styles.mobileBottomSummary}>
                    <strong>{totalCards}</strong> {totalCards === 1 ? "card" : "cards"}
                    <span aria-hidden="true"> • </span>
                    <strong>{printSummary.totalPages}</strong> {printSummary.totalPages === 1 ? "pg" : "pgs"}
                </div>

                <div className={styles.mobileBottomActions}>
                    {onSearchCard && (
                        <button
                            type="button"
                            className={styles.mobileBottomButton}
                            onClick={onSearchCard}
                            disabled={!!exportProgress}
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                            <span>Search</span>
                        </button>
                    )}

                    {onExport && (
                        <button
                            type="button"
                            className={cn(
                                styles.mobileBottomButton,
                                styles.mobileBottomButtonPrimary,
                                exportProgress && styles.mobileBottomButtonBusy
                            )}
                            onClick={onExport}
                            disabled={!!exportProgress}
                            aria-busy={!!exportProgress}
                            style={
                                exportProgress
                                    ? ({ "--progress": String(exportProgress.percent / 100) } as React.CSSProperties)
                                    : undefined
                            }
                        >
                            {exportProgress ? (
                                <>
                                    <span className={styles.mobileBottomButtonFill} aria-hidden="true" />
                                    <span
                                        className={styles.mobileBottomButtonLabel}
                                        role="progressbar"
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        aria-valuenow={exportProgress.percent}
                                    >
                                        <span className={styles.mobileSpinner} aria-hidden="true" />
                                        {exportProgress.phase === "saving"
                                            ? "Saving…"
                                            : `${exportProgress.percent}%`}
                                    </span>
                                </>
                            ) : (
                                "Export PDF"
                            )}
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
};

export default ControlBar;
