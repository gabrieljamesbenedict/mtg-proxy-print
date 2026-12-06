import type { MtgCard } from "../../model";
import type { PrintSettings } from "../../model";
import { calculateDeckStats, calculatePrintSummary, cn } from "../../utils";
import ManaValueChart from "../ManaValueChart";
import styles from "./DeckStatistics.module.css";

interface DeckStatisticsProps {
    cardList: MtgCard[];
    printSettings: PrintSettings;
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

const DeckStatistics = ({ cardList, printSettings }: DeckStatisticsProps) => {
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
        <aside className={styles.deckStatistics} aria-label="Deck statistics">
            <div className={styles.sectionHeading}>
                <h2>Deck Statistics</h2>
                <p>Live composition & print layout summary.</p>
            </div>

            <div className={styles.deckStatistics__Body}>
                <div className={styles.kpiGrid}>
                <div className={styles.statTile}>
                    <span className={styles.statValue}>{totalCards}</span>
                    <span className={styles.statLabel}>Total Cards</span>
                </div>
                <div className={styles.statTile}>
                    <span className={styles.statValue}>{uniqueCards}</span>
                    <span className={styles.statLabel}>Unique</span>
                </div>
                <div className={styles.statTile}>
                    <span className={styles.statValue}>{landCount} / {nonLandCount}</span>
                    <span className={styles.statLabel}>Lands / Spells</span>
                </div>
                <div className={styles.statTile}>
                    <span className={styles.statValue}>{avgManaValue.toFixed(2)}</span>
                    <span className={styles.statLabel}>Avg. MV</span>
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionHeaderRow}>
                    <h3 className={styles.sectionTitle}>Mana Curve (Non-Land)</h3>
                    <span className={styles.sectionCount}>{nonLandCount} spells</span>
                </div>
                <ManaValueChart
                    data={buckets.map((b) => ({ label: b.label, count: b.count }))}
                    height={175}
                    barColor="#2563eb"
                />
            </div>

            <div className={styles.section}>
                <div className={styles.typesWrapper}>
                    <div className={styles.segmentedBar}>
                        {typeItems.map((item) => {
                            const width = totalTypeCount === 0 ? 0 : (item.count / totalTypeCount) * 100;
                            return (
                                <div
                                    key={item.key}
                                    className={styles.segment}
                                    style={{ width: `${width}%`, backgroundColor: item.color }}
                                    title={`${item.label}: ${item.count}`}
                                />
                            );
                        })}
                    </div>
                    <div className={styles.typeLegend}>
                        {typeItems.map((item) => (
                            <div key={item.key} className={styles.legendItem}>
                                <span className={cn(styles.legendDot, styles[`legendDot--${item.key}` as keyof typeof styles])} style={{ backgroundColor: item.color }} />
                                <span className={styles.legendName}>{item.label}</span>
                                <span className={styles.legendCount}>{item.count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.colorsWrapper}>
                    <div className={styles.segmentedBar}>
                        {colorBarData.map((item) => {
                            const width = totalColorCount === 0 ? 0 : (item.count / totalColorCount) * 100;
                            return (
                                <div
                                    key={item.code}
                                    className={styles.segment}
                                    style={{ width: `${width}%`, backgroundColor: item.color }}
                                    title={`${item.label}: ${item.count}`}
                                />
                            );
                        })}
                    </div>
                    <div className={styles.colorLegend}>
                        {colorBarData.map((item) => (
                            <div key={item.code} className={styles.legendItem}>
                                <span className={styles.legendDot} style={{ backgroundColor: item.color }} />
                                <span className={styles.legendName}>{item.label}</span>
                                <span className={styles.legendCount}>{item.count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        <div className={styles.printBanner}>
            <span className={styles.printText}>
                {printSummary.totalPages === 1 ? "1 Page" : `${printSummary.totalPages} Pages`}
                &nbsp;•&nbsp;
                {printSummary.cols} x {printSummary.rows}
                &nbsp;•&nbsp;
                {printSummary.cardsPerPage} cards/page
            </span>
            {printSettings.includeBackSheet && <span className={styles.printText}>Incl. Backs</span>}
        </div>
        </aside>
    );
};

export default DeckStatistics;
