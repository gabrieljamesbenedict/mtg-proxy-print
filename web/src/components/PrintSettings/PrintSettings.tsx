import type { PaperSize, ExportDpi } from "../../model";
import { defaultPrintSettings, paperSizeDimensions } from "../../model";
import styles from "./PrintSettings.module.css";

type PrintSettingsValue = ReturnType<typeof defaultPrintSettings>;

interface PrintSettingsProps {
    printSettings: PrintSettingsValue;
    onSettingsChange: (settings: PrintSettingsValue) => void;
    onExport?: () => void;
    onPreview?: () => void;
}

const PrintSettings = ({ printSettings, onSettingsChange, onExport, onPreview }: PrintSettingsProps) => {
    const {
        paperSize,
        pageOrientation,
        blackCornersEnabled,
        exportDpi,
        includeBackSheet,
        backSheetOrder,
        reverseBackOrder,
        mdfcHandling,
        unit,
        cardSizePercent,
        gapSpacing,
        bleedEnabled,
        bleedWidth,
        bleedStyle,
        cutGuidesEnabled,
        guideStyle,
        guideWidth,
        guideColor,
    } = printSettings;

    const setSetting = (key: keyof PrintSettingsValue, value: unknown) => {
        onSettingsChange({ ...printSettings, [key]: value } as PrintSettingsValue);
    };

    const baseWidth = 63;
    const baseHeight = 88;
    const scaledWidth = Math.round((baseWidth * cardSizePercent) / 100);
    const scaledHeight = Math.round((baseHeight * cardSizePercent) / 100);

    const mmToIn = (mm: number) => mm / 25.4;
    const mmToPx = (mm: number) => mm * exportDpi / 25.4;

    const convertDimension = (mm: number) => {
        switch (unit) {
            case "in": return mmToIn(mm);
            case "px": return mmToPx(mm);
            default: return mm;
        }
    };

    const unitLabel = unit === "in" ? "in" : unit === "px" ? "px" : "mm";

    const mmToPxLabel = (mm: number) => Math.round(mm * exportDpi / 25.4);
    const paperSizeLabel = (size: PaperSize) => {
        const dim = paperSizeDimensions[size];
        if (unit === "in") return `${mmToIn(dim.widthMm).toFixed(2)} × ${mmToIn(dim.heightMm).toFixed(2)} in`;
        if (unit === "px") return `${mmToPxLabel(dim.widthMm)} × ${mmToPxLabel(dim.heightMm)} px`;
        return `${dim.widthMm} × ${dim.heightMm} mm`;
    };

    return (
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
                            value={paperSize}
                            onChange={(e) => setSetting("paperSize", e.target.value)}
                        >
                            <option value="A3">A3 ({paperSizeLabel("A3")})</option>
                            <option value="A4">A4 ({paperSizeLabel("A4")})</option>
                            <option value="A5">A5 ({paperSizeLabel("A5")})</option>
                            <option value="Letter">Letter ({paperSizeLabel("Letter")})</option>
                            <option value="Legal">Legal ({paperSizeLabel("Legal")})</option>
                            <option value="Tabloid">Tabloid ({paperSizeLabel("Tabloid")})</option>
                            <option value="Ledger">Ledger ({paperSizeLabel("Ledger")})</option>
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
                                onClick={() => setSetting("unit", "mm")}
                            >
                                mm
                            </button>
                            <button
                                type="button"
                                data-active={unit === "in"}
                                onClick={() => setSetting("unit", "in")}
                            >
                                in
                            </button>
                            <button
                                type="button"
                                data-active={unit === "px"}
                                onClick={() => setSetting("unit", "px")}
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
                                    onClick={() => setSetting("cardSizePercent", cardSizePercent - 1)}
                                >
                                    −
                                </button>
                                <span>{cardSizePercent}%</span>
                                <button
                                    type="button"
                                    onClick={() => setSetting("cardSizePercent", cardSizePercent + 1)}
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
                                    onClick={() => setSetting("gapSpacing", gapSpacing - 1)}
                                >
                                    −
                                </button>
                                <span>{gapSpacing}</span>
                                <button
                                    type="button"
                                    onClick={() => setSetting("gapSpacing", gapSpacing + 1)}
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
                                    onChange={() => setSetting("bleedEnabled", !bleedEnabled)}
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
                                            onClick={() => setSetting("bleedWidth", bleedWidth - 1)}
                                        >
                                            −
                                        </button>
                                        <span>{bleedWidth}</span>
                                        <button
                                            type="button"
                                            onClick={() => setSetting("bleedWidth", bleedWidth + 1)}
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
                                        onChange={(e) => setSetting("bleedStyle", e.target.value)}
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
                                    onChange={() => setSetting("cutGuidesEnabled", !cutGuidesEnabled)}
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
                                        onChange={(e) => setSetting("guideStyle", e.target.value)}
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
                                            onClick={() => setSetting("guideWidth", guideWidth - 1)}
                                        >
                                            −
                                        </button>
                                        <span>{guideWidth}</span>
                                        <button
                                            type="button"
                                            onClick={() => setSetting("guideWidth", guideWidth + 1)}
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
                                        onChange={(e) => setSetting("guideColor", e.target.value)}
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
                                onClick={() => setSetting("pageOrientation", "Portrait")}
                            >
                                Portrait
                            </button>
                            <button
                                type="button"
                                data-active={pageOrientation === "Landscape"}
                                onClick={() => setSetting("pageOrientation", "Landscape")}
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
                                    onChange={() => setSetting("blackCornersEnabled", !blackCornersEnabled)}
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
                            onChange={(e) => setSetting("exportDpi", e.target.value as unknown as ExportDpi)}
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
                                    onChange={() => setSetting("includeBackSheet", !includeBackSheet)}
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
                                        onClick={() => setSetting("backSheetOrder", "Interleaved")}
                                    >
                                        Interleaved
                                    </button>
                                    <button
                                        type="button"
                                        data-active={backSheetOrder === "Grouped"}
                                        onClick={() => setSetting("backSheetOrder", "Grouped")}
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
                                                onChange={() => setSetting("reverseBackOrder", !reverseBackOrder)}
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
                                            setSetting("mdfcHandling", mdfcHandling === "SideBySide" ? "FrontFaceOnly" : "SideBySide")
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

            <div className={styles["print-settings__actions"]}>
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
        </div>
    );
};

export default PrintSettings;
