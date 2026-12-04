import { useState } from "react";
import type { ScryfallCard } from "../../model/ScryfallCard";
import styles from "./ControlBar.module.css"

interface ControlBarProps {
    cardList: ScryfallCard[];
}

const ControlBar = ({ cardList }: ControlBarProps) => {
    const [paperType, setPaperType] = useState<"A4" | "Letter">("A4");
    const [pageOrientation, setPageOrientation] = useState<"Portrait" | "Landscape">("Portrait");
    const [blackCornersEnabled, setBlackCornersEnabled] = useState(false);
    const [exportDpi, setExportDpi] = useState<300 | 600 | 800 | 1200>(300);
    const [includeBackSheet, setIncludeBackSheet] = useState(false);
    const [backSheetOrder, setBackSheetOrder] = useState<"Interleaved" | "Grouped">("Interleaved");
    const [reverseBackOrder, setReverseBackOrder] = useState(false);
    const [mdfcHandling, setMdfcHandling] = useState<"SideBySide" | "FrontFaceOnly">("SideBySide");
    const [unit, setUnit] = useState<"mm" | "in" | "px">("mm");
    const [cardSizePercent, setCardSizePercent] = useState(100);
    const [gapSpacing, setGapSpacing] = useState(0);
    const [bleedEnabled, setBleedEnabled] = useState(false);
    const [bleedWidth, setBleedWidth] = useState(0);
    const [bleedStyle, setBleedStyle] = useState<"Black" | "Mirrored" | "Pre-bleeded">("Black");
    const [cutGuidesEnabled, setCutGuidesEnabled] = useState(false);
    const [guideStyle, setGuideStyle] = useState<"Corner" | "Grid">("Corner");
    const [guideWidth, setGuideWidth] = useState(1);
    const [guideColor, setGuideColor] = useState("#000000");

    const baseWidth = 63;
    const baseHeight = 88;
    const scaledWidth = Math.round((baseWidth * cardSizePercent) / 100);
    const scaledHeight = Math.round((baseHeight * cardSizePercent) / 100);

    const mmToIn = (mm: number) => mm / 25.4;
    const mmToPx = (mm: number) => mm * exportDpi / 25.4;
    const inToMm = (inches: number) => inches * 25.4;
    const pxToMm = (px: number) => px * 25.4 / exportDpi;

    const convertDimension = (mm: number) => {
        switch (unit) {
            case "in": return mmToIn(mm);
            case "px": return mmToPx(mm);
            default: return mm;
        }
    };

    const unitLabel = unit === "in" ? "in" : unit === "px" ? "px" : "mm";

    const mmToPxLabel = (mm: number) => Math.round(mm * exportDpi / 25.4);
    const a4Label = unit === "in" ? "8.27 × 11.69 in"
        : unit === "px" ? `${mmToPxLabel(210)} × ${mmToPxLabel(297)} px`
        : "210 × 297 mm";
    const letterLabel = unit === "in" ? "8.5 × 11 in"
        : unit === "px" ? `${mmToPxLabel(216)} × ${mmToPxLabel(279)} px`
        : "216 × 279 mm";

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

                <div className={styles["print-settings__settings-form"]}>
                    <div className={styles["print-settings__settings-field"]}>
                        <label className={styles["settings-field__label"]}>Paper Type</label>
                        <div className={styles["settings-field__controls"]}>
                            <select
                                value={paperType}
                                onChange={(e) => setPaperType(e.target.value as "A4" | "Letter")}
                            >
                                <option value="A4">A4 ({a4Label})</option>
                                <option value="Letter">Letter ({letterLabel})</option>
                            </select>
                        </div>
                    </div>

                    <div className={styles["print-settings__settings-field"]}>
                        <label className={styles["settings-field__label"]}>Units</label>
                        <div className={styles["settings-field__controls"]}>
                            <div className={`${styles["setting-row"]} ${styles["setting-row--segmented"]}`}>
                                <button
                                    type="button"
                                    data-active={unit === "mm"}
                                    onClick={() => setUnit("mm")}
                                >
                                    mm
                                </button>
                                <button
                                    type="button"
                                    data-active={unit === "in"}
                                    onClick={() => setUnit("in")}
                                >
                                    in
                                </button>
                                <button
                                    type="button"
                                    data-active={unit === "px"}
                                    onClick={() => setUnit("px")}
                                >
                                    px
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className={styles["print-settings__settings-field"]}>
                        <label className={styles["settings-field__label"]}>Card Size</label>
                        <div className={styles["settings-field__controls"]}>
                            <div className={styles["setting-row"]}>
                                <div className={styles["integer-picker"]}>
                                    <button
                                        type="button"
                                        onClick={() => setCardSizePercent((p) => Math.max(1, p - 1))}
                                    >
                                        −
                                    </button>
                                    <span>{cardSizePercent}%</span>
                                    <button
                                        type="button"
                                        onClick={() => setCardSizePercent((p) => p + 1)}
                                    >
                                        +
                                    </button>
                                </div>
                                <span className={styles["dimensions-hint"]}>
                                    {convertDimension(scaledWidth).toFixed(1)} x {convertDimension(scaledHeight).toFixed(1)} {unitLabel}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className={styles["print-settings__settings-field"]}>
                        <label className={styles["settings-field__label"]}>Gap / Card Spacing</label>
                        <div className={styles["settings-field__controls"]}>
                            <div className={styles["setting-row"]}>
                                <div className={styles["integer-picker"]}>
                                    <button
                                        type="button"
                                        onClick={() => setGapSpacing((p) => Math.max(0, p - 1))}
                                    >
                                        −
                                    </button>
                                    <span>{gapSpacing}</span>
                                    <button
                                        type="button"
                                        onClick={() => setGapSpacing((p) => p + 1)}
                                    >
                                        +
                                    </button>
                                </div>
                                <span className={styles["dimensions-hint"]}>
                                    {gapSpacing} mm
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className={styles["print-settings__settings-field"]}>
                        <label className={styles["settings-field__label"]}>Bleed Edge</label>
                        <div className={styles["settings-field__controls"]}>
                            <div className={styles["setting-row"]}>
                                <label className={styles["toggle-label"]}>
                                    <input
                                        type="checkbox"
                                        role="switch"
                                        checked={bleedEnabled}
                                        onChange={() => setBleedEnabled(!bleedEnabled)}
                                    />
                                    <span />
                                </label>
                                <span className={styles["setting-label"]}>Enable Bleed</span>
                            </div>
                            {bleedEnabled && (
                                <div className={styles["setting-group"]}>
                                    <fieldset>
                                        <legend>Bleed Edge Options</legend>
                                        <div className={styles["setting-row"]}>
                                            <span className={styles["setting-label"]}>Bleed Width</span>
                                        <div className={styles["integer-picker"]}>
                                            <button
                                                type="button"
                                                onClick={() => setBleedWidth((p) => Math.max(0, p - 1))}
                                            >
                                                −
                                            </button>
                                            <span>{bleedWidth}</span>
                                            <button
                                                type="button"
                                                onClick={() => setBleedWidth((p) => Math.min(3, p + 1))}
                                            >
                                                +
                                            </button>
                                        </div>
                                        <span className={styles["dimensions-hint"]}>
                                            mm (0–3)
                                        </span>
                                    </div>
                                    <div className={styles["setting-row"]}>
                                        <span className={styles["setting-label"]}>Bleed Style</span>
                                        <select
                                            value={bleedStyle}
                                            onChange={(e) =>
                                                setBleedStyle(e.target.value as "Black" | "Mirrored" | "Pre-bleeded")
                                            }
                                        >
                                            <option value="Black">Black</option>
                                            <option value="Mirrored">Mirrored</option>
                                            <option value="Pre-bleeded">Pre-bleeded</option>
                                        </select>
                                    </div>
                                    </fieldset>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className={styles["print-settings__settings-field"]}>
                        <label className={styles["settings-field__label"]}>Cut Guides & Crop Marks</label>
                        <div className={styles["settings-field__controls"]}>
                            <div className={styles["setting-row"]}>
                                <label className={styles["toggle-label"]}>
                                    <input
                                        type="checkbox"
                                        role="switch"
                                        checked={cutGuidesEnabled}
                                        onChange={() => setCutGuidesEnabled(!cutGuidesEnabled)}
                                    />
                                    <span />
                                </label>
                                <span className={styles["setting-label"]}>Enable Cut Guides</span>
                            </div>
                            {cutGuidesEnabled && (
                                <div className={styles["setting-group"]}>
                                    <fieldset>
                                        <legend>Cut Guide Options</legend>
                                        <div className={styles["setting-row"]}>
                                            <span className={styles["setting-label"]}>Guide Style</span>
                                        <select
                                            value={guideStyle}
                                            onChange={(e) =>
                                                setGuideStyle(e.target.value as "Corner" | "Grid")
                                            }
                                        >
                                            <option value="Corner">Corner Crop Marks</option>
                                            <option value="Grid">Full Grid Lines</option>
                                        </select>
                                    </div>
                                    <div className={styles["setting-row"]}>
                                        <span className={styles["setting-label"]}>Guide Width</span>
                                        <div className={styles["integer-picker"]}>
                                            <button
                                                type="button"
                                                onClick={() => setGuideWidth((p) => Math.max(0, p - 1))}
                                            >
                                                −
                                            </button>
                                            <span>{guideWidth}</span>
                                            <button
                                                type="button"
                                                onClick={() => setGuideWidth((p) => p + 1)}
                                            >
                                                +
                                            </button>
                                        </div>
                                        <span className={styles["dimensions-hint"]}>px</span>
                                    </div>
                                    <div className={styles["setting-row"]}>
                                        <span className={styles["setting-label"]}>Guide Color</span>
                                        <input
                                            type="color"
                                            value={guideColor}
                                            onChange={(e) => setGuideColor(e.target.value)}
                                        />
                                    </div>
                                </fieldset>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className={styles["print-settings__settings-field"]}>
                        <label className={styles["settings-field__label"]}>Orientation</label>
                        <div className={styles["settings-field__controls"]}>
                            <div className={`${styles["setting-row"]} ${styles["setting-row--segmented"]}`}>
                                <button
                                    type="button"
                                    data-active={pageOrientation === "Portrait"}
                                    onClick={() => setPageOrientation("Portrait")}
                                >
                                    Portrait
                                </button>
                                <button
                                    type="button"
                                    data-active={pageOrientation === "Landscape"}
                                    onClick={() => setPageOrientation("Landscape")}
                                >
                                    Landscape
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className={styles["print-settings__settings-field"]}>
                        <label className={styles["settings-field__label"]}>Black Corners</label>
                        <div className={styles["settings-field__controls"]}>
                            <div className={styles["setting-row"]}>
                                <label className={styles["toggle-label"]}>
                                    <input
                                        type="checkbox"
                                        role="switch"
                                        checked={blackCornersEnabled}
                                        onChange={() => setBlackCornersEnabled(!blackCornersEnabled)}
                                    />
                                    <span />
                                </label>
                                <span className={styles["setting-label"]}>Enable Black Corners</span>
                            </div>
                        </div>
                    </div>

                    <div className={styles["print-settings__settings-field"]}>
                        <label className={styles["settings-field__label"]}>Export Resolution</label>
                        <div className={styles["settings-field__controls"]}>
                            <select
                                value={exportDpi}
                                onChange={(e) => setExportDpi(e.target.value as unknown as 300 | 600 | 800 | 1200)}
                            >
                                <option value={300}>300 DPI (Standard)</option>
                                <option value={600}>600 DPI (High)</option>
                                <option value={800}>800 DPI (Very High)</option>
                                <option value={1200}>1200 DPI (Max)</option>
                            </select>
                        </div>
                    </div>

                    <div className={styles["print-settings__settings-field"]}>
                        <label className={styles["settings-field__label"]}>Include Back Sheet</label>
                        <div className={styles["settings-field__controls"]}>
                            <div className={styles["setting-row"]}>
                                <label className={styles["toggle-label"]}>
                                    <input
                                        type="checkbox"
                                        role="switch"
                                        checked={includeBackSheet}
                                        onChange={() => setIncludeBackSheet(!includeBackSheet)}
                                    />
                                    <span />
                                </label>
                                <span className={styles["setting-label"]}>Print card backs on separate sheets</span>
                            </div>
                            {includeBackSheet ? (
                                <div className={styles["setting-group"]}>
                                    <div className={`${styles["setting-row"]} ${styles["setting-row--segmented"]}`}>
                                        <button
                                            type="button"
                                            data-active={backSheetOrder === "Interleaved"}
                                            onClick={() => setBackSheetOrder("Interleaved")}
                                        >
                                            Interleaved
                                        </button>
                                        <button
                                            type="button"
                                            data-active={backSheetOrder === "Grouped"}
                                            onClick={() => setBackSheetOrder("Grouped")}
                                        >
                                            Grouped
                                        </button>
                                    </div>
                                    {backSheetOrder === "Grouped" && (
                                        <div className={styles["setting-row"]}>
                                            <label className={styles["toggle-label"]}>
                                                <input
                                                    type="checkbox"
                                                    role="switch"
                                                    checked={reverseBackOrder}
                                                    onChange={() => setReverseBackOrder(!reverseBackOrder)}
                                                />
                                                <span />
                                            </label>
                                            <span className={styles["setting-label"]}>Reverse Back Page Order</span>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className={styles["setting-row"]}>
                                    <label className={styles["toggle-label"]}>
                                        <input
                                            type="checkbox"
                                            role="switch"
                                            checked={mdfcHandling === "FrontFaceOnly"}
                                            onChange={() =>
                                                setMdfcHandling(
                                                    mdfcHandling === "SideBySide" ? "FrontFaceOnly" : "SideBySide"
                                                )
                                            }
                                        />
                                        <span />
                                    </label>
                                    <span className={styles["setting-label"]}>Include Front Face Only for DFCs</span>
                                </div>
                            )}
                        </div>
                    </div>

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
