import type { MtgCard } from "../../model";
import type { PrintSettings } from "../../model";
import { calculateDeckStats, calculatePrintSummary } from "../../utils";
import ManaValueChart from "../ManaValueChart";
import styles from "./DeckStatistics.module.css";

interface DeckStatisticsProps {
    cardList: MtgCard[];
    printSettings: PrintSettings;
    onExport?: () => void;
    onPreview?: () => void;
}

// WUBRG order for the color bar (includes C/colorless)
const COLOR_BAR_ORDER = [
    { code: "W" as const, label: "White", color: "#fde047" },   // yellow
    { code: "U" as const, label: "Blue", color: "#93c5fd" },    // blue
    { code: "B" as const, label: "Black", color: "#64748b" },   // slate/dark
    { code: "R" as const, label: "Red", color: "#fca5a5" },     // red
    { code: "G" as const, label: "Green", color: "#86efac" },   // green
    { code: "C" as const, label: "Colorless", color: "#cbd5e1" }, // gray/slate
] as const;

const DeckStatistics = ({ cardList, printSettings, onExport, onPreview }: DeckStatisticsProps) => {
    const {
        totalCards,
        uniqueCards,
        landCount,
        nonLandCount,
        avgManaValue,
        buckets,
        typeItems,
        colorItems,
    } = calculateDeckStats(cardList);

    const printSummary = calculatePrintSummary(totalCards, cardList, printSettings);

    const totalTypeCount = typeItems.reduce((sum, item) => sum + item.count, 0);

    // Color bar data (WUBRG only, excluding colorless)
    const colorBarData = COLOR_BAR_ORDER.map(({ code, label, color }) => {
        const item = colorItems.find((c) => c.code === code);
        return { code, label, color, count: item?.count ?? 0 };
    });
    const totalColorCount = colorBarData.reduce((sum, item) => sum + item.count, 0);

    return (
        <aside className={styles["deck-statistics"]} aria-label="Deck statistics">
            <div className={styles["section-header"]}>
                <h2 className={styles["title"]}>Deck Statistics</h2>
                <p className={styles["subtitle"]}>Live composition & print layout summary.</p>
            </div>

            <div className={styles["kpi-grid"]}>
                <div className={styles["stat-tile"]}>
                    <span className={styles["stat-value"]}>{totalCards}</span>
                    <span className={styles["stat-label"]}>Total Cards</span>
                </div>
                <div className={styles["stat-tile"]}>
                    <span className={styles["stat-value"]}>{uniqueCards}</span>
                    <span className={styles["stat-label"]}>Unique</span>
                </div>
                <div className={styles["stat-tile"]}>
                    <span className={styles["stat-value"]}>{landCount} / {nonLandCount}</span>
                    <span className={styles["stat-label"]}>Lands / Spells</span>
                </div>
                <div className={styles["stat-tile"]}>
                    <span className={styles["stat-value"]}>{avgManaValue.toFixed(2)}</span>
                    <span className={styles["stat-label"]}>Avg. MV</span>
                </div>
            </div>

            <div className={styles["section"]}>
                <div className={styles["section-header-row"]}>
                    <h3 className={styles["section-title"]}>Mana Curve (Non-Land)</h3>
                    <span className={styles["section-count"]}>{nonLandCount} spells</span>
                </div>
                <ManaValueChart
                    data={buckets.map((b) => ({ label: b.label, count: b.count }))}
                    height={175}
                    barColor="#2563eb"
                />
            </div>

            <div className={styles["section"]}>
                <div className={styles["types-wrapper"]}>
                    <div className={styles["segmented-bar"]}>
                        {typeItems.map((item) => {
                            const width = totalTypeCount === 0 ? 0 : (item.count / totalTypeCount) * 100;
                            return (
                                <div
                                    key={item.key}
                                    className={styles["segment"]}
                                    style={{ width: `${width}%`, backgroundColor: item.color }}
                                    title={`${item.label}: ${item.count}`}
                                />
                            );
                        })}
                    </div>
                    <div className={styles["type-legend"]}>
                        {typeItems.map((item) => (
                            <div key={item.key} className={styles["legend-item"]}>
                                <span className={`${styles["legend-dot"]} ${styles["legend-dot--" + item.key]}`} style={{ backgroundColor: item.color }} />
                                <span className={styles["legend-name"]}>{item.label}</span>
                                <span className={styles["legend-count"]}>{item.count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className={styles["section"]}>
                <div className={styles["colors-wrapper"]}>
                    <div className={styles["segmented-bar"]}>
                        {colorBarData.map((item) => {
                            const width = totalColorCount === 0 ? 0 : (item.count / totalColorCount) * 100;
                            return (
                                <div
                                    key={item.code}
                                    className={styles["segment"]}
                                    style={{ width: `${width}%`, backgroundColor: item.color }}
                                    title={`${item.label}: ${item.count}`}
                                />
                            );
                        })}
                    </div>
                    <div className={styles["color-legend"]}>
                        {colorBarData.map((item) => (
                            <div key={item.code} className={styles["legend-item"]}>
                                <span className={styles["legend-dot"]} style={{ backgroundColor: item.color }} />
                                <span className={styles["legend-name"]}>{item.label}</span>
                                <span className={styles["legend-count"]}>{item.count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className={styles["print-banner"]}>
                <span className={styles["print-text"]}>
                    {printSummary.totalPages === 1 ? "1 Page" : `${printSummary.totalPages} Pages`}
                    &nbsp;•&nbsp;
                    {printSummary.cols} x {printSummary.rows}
                    &nbsp;•&nbsp;
                    {printSummary.cardsPerPage} cards/page
                </span>
                {printSettings.includeBackSheet && <span className={styles["print-text"]}>Incl. Backs</span>}
            </div>

            <div className={styles["actions"]}>
                {onPreview && (
                    <button
                        className={styles["button"]}
                        type="button"
                        onClick={onPreview}
                    >
                        Preview
                    </button>
                )}
                {onExport && (
                    <button
                        className={`${styles["button"]} ${styles["button--primary"]}`}
                        type="button"
                        onClick={onExport}
                    >
                        Export to PDF
                    </button>
                )}
            </div>
        </aside>
    );
};

export default DeckStatistics;
