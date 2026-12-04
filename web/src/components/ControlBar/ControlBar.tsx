import type { ScryfallCard } from "../../model/ScryfallCard";
import styles from "./ControlBar.module.css"

interface ControlBarProps {
    cardList: ScryfallCard[];
}

const ControlBar = ({ cardList }: ControlBarProps) => {
    return (
        <section className={styles["root-container"]} aria-label="Deck controls and statistics">
            <div className={styles["deck-import"]}>
                <div className={styles["section-heading"]}>
                    <h2>Import Deck</h2>
                    <p>Paste your decklist below, one card per line.</p>
                </div>

                <textarea
                    className={styles["deck-import__textarea"]}
                    aria-label="Decklist"
                    placeholder={"4 Lightning Bolt (STA) 42\n2 Counterspell (MH2) 267\n1 Sol Ring (C21) 263"}
                    spellCheck={false}
                />

                <div className={styles["deck-import__actions"]}>
                    <button className={styles["button"]} type="button">Add Card</button>
                    <button className={styles["button"]} type="button">Import Deck</button>
                    <button className={`${styles["button"]} ${styles["button--primary"]}`} type="button">Export to PDF</button>
                </div>
            </div>

            <div className={styles["print-settings"]}>
                <div className={styles["section-heading"]}>
                    <h2>Print Settings</h2>
                    <p>Configure options for printing or exporting to PDF.</p>
                </div>
            </div>

            <aside className={styles["deck-statistics"]} aria-label="Card statistics">
                <div className={styles["section-heading"]}>
                    <h2>Deck Statistics</h2>
                    <p>A quick overview of your current deck.</p>
                </div>

                <div className={styles["deck-statistics__summary"]}>
                    <div className={styles["stat-card"]}>
                        <span>Total cards</span>
                        <strong>{cardList.length}</strong>
                    </div>
                    <div className={styles["stat-card"]}>
                        <span>Unique cards</span>
                        <strong>{cardList.length}</strong>
                    </div>
                </div>

                <div className={styles["deck-statistics__charts"]}>
                    <div className={styles["chart-card"]}>
                        <div className={`${styles["chart-card__chart"]} ${styles["chart-card__chart--colors"]}`} aria-hidden="true">
                            <span>Colors</span>
                        </div>
                        <div className={styles["chart-card__legend"]}>
                            <h3>Color distribution</h3>
                            <ul>
                                <li><span className={`${styles["legend-dot"]} ${styles["legend-dot--white"]}`} />White</li>
                                <li><span className={`${styles["legend-dot"]} ${styles["legend-dot--blue"]}`} />Blue</li>
                                <li><span className={`${styles["legend-dot"]} ${styles["legend-dot--black"]}`} />Black</li>
                                <li><span className={`${styles["legend-dot"]} ${styles["legend-dot--red"]}`} />Red</li>
                                <li><span className={`${styles["legend-dot"]} ${styles["legend-dot--green"]}`} />Green</li>
                            </ul>
                        </div>
                    </div>

                    <div className={styles["chart-card"]}>
                        <div className={`${styles["chart-card__chart"]} ${styles["chart-card__chart--types"]}`} aria-hidden="true">
                            <span>Types</span>
                        </div>
                        <div className={styles["chart-card__legend"]}>
                            <h3>Card types</h3>
                            <ul>
                                <li><span className={`${styles["legend-dot"]} ${styles["legend-dot--creatures"]}`} />Creatures</li>
                                <li><span className={`${styles["legend-dot"]} ${styles["legend-dot--spells"]}`} />Instants &amp; sorceries</li>
                                <li><span className={`${styles["legend-dot"]} ${styles["legend-dot--lands"]}`} />Lands</li>
                                <li><span className={`${styles["legend-dot"]} ${styles["legend-dot--other"]}`} />Other</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </aside>


        </section>
    );
}
 
export default ControlBar;
