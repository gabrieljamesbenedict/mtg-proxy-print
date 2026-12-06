import type { PaperSize, ExportDpi } from "../../model";
import { defaultPrintSettings, paperSizeDimensions } from "../../model";
import { cn } from "../../utils";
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
        <div className={styles.printSettings}>
            <div className={styles.sectionHeading}>
                <h2>Print Settings</h2>
                <p>Configure options for printing or exporting to PDF.</p>
            </div>

            <div className={styles.printSettings__SettingsForm}>
                <div className={styles.printSettings__SettingsField}>
                    <label className={styles.settingsField__Label}>Paper Type</label>
                    <div className={styles.settingsField__Controls}>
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

                <div className={styles.printSettings__SettingsField}>
                    <label className={styles.settingsField__Label}>Units</label>
                    <div className={styles.settingsField__Controls}>
                        <div className={cn(styles.settingRow, styles.settingRow__Segmented)}>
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

                <div className={styles.printSettings__SettingsField}>
                    <label className={styles.settingsField__Label}>Card Size</label>
                    <div className={styles.settingsField__Controls}>
                        <div className={styles.settingRow}>
                            <div className={styles.integerPicker}>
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
                            <span className={styles.dimensionsHint}>
                                {convertDimension(scaledWidth).toFixed(1)} x {convertDimension(scaledHeight).toFixed(1)} {unitLabel}
                            </span>
                        </div>
                    </div>
                </div>

                <div className={styles.printSettings__SettingsField}>
                    <label className={styles.settingsField__Label}>Gap / Card Spacing</label>
                    <div className={styles.settingsField__Controls}>
                        <div className={styles.settingRow}>
                            <div className={styles.integerPicker}>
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
                            <span className={styles.dimensionsHint}>
                                {gapSpacing} mm
                            </span>
                        </div>
                    </div>
                </div>

                <div className={styles.printSettings__SettingsField}>
                    <label className={styles.settingsField__Label}>Bleed Edge</label>
                    <div className={styles.settingsField__Controls}>
                        <div className={styles.settingRow}>
                            <label className={styles.toggleLabel}>
                                <input
                                    type="checkbox"
                                    role="switch"
                                    checked={bleedEnabled}
                                    onChange={() => setSetting("bleedEnabled", !bleedEnabled)}
                                />
                                <span />
                            </label>
                            <span className={styles.settingLabel}>Enable Bleed</span>
                        </div>
                        {bleedEnabled && (
                            <div className={styles.settingGroup}>
                                <fieldset>
                                    <legend>Bleed Edge Options</legend>
                                    <div className={styles.settingRow}>
                                        <span className={styles.settingLabel}>Bleed Width</span>
                                    <div className={styles.integerPicker}>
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
                                    <span className={styles.dimensionsHint}>
                                        mm (0–3)
                                    </span>
                                </div>
                                <div className={styles.settingRow}>
                                    <span className={styles.settingLabel}>Bleed Style</span>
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

                <div className={styles.printSettings__SettingsField}>
                    <label className={styles.settingsField__Label}>Cut Guides & Crop Marks</label>
                    <div className={styles.settingsField__Controls}>
                        <div className={styles.settingRow}>
                            <label className={styles.toggleLabel}>
                                <input
                                    type="checkbox"
                                    role="switch"
                                    checked={cutGuidesEnabled}
                                    onChange={() => setSetting("cutGuidesEnabled", !cutGuidesEnabled)}
                                />
                                <span />
                            </label>
                            <span className={styles.settingLabel}>Enable Cut Guides</span>
                        </div>
                        {cutGuidesEnabled && (
                            <div className={styles.settingGroup}>
                                <fieldset>
                                    <legend>Cut Guide Options</legend>
                                    <div className={styles.settingRow}>
                                        <span className={styles.settingLabel}>Guide Style</span>
                                    <select
                                        value={guideStyle}
                                        onChange={(e) => setSetting("guideStyle", e.target.value)}
                                    >
                                        <option value="Corner">Corner Crop Marks</option>
                                        <option value="Grid">Full Grid Lines</option>
                                    </select>
                                </div>
                                <div className={styles.settingRow}>
                                    <span className={styles.settingLabel}>Guide Width</span>
                                    <div className={styles.integerPicker}>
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
                                    <span className={styles.dimensionsHint}>px</span>
                                </div>
                                <div className={styles.settingRow}>
                                    <span className={styles.settingLabel}>Guide Color</span>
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

                <div className={styles.printSettings__SettingsField}>
                    <label className={styles.settingsField__Label}>Orientation</label>
                    <div className={styles.settingsField__Controls}>
                        <div className={cn(styles.settingRow, styles.settingRow__Segmented)}>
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

                <div className={styles.printSettings__SettingsField}>
                    <label className={styles.settingsField__Label}>Black Corners</label>
                    <div className={styles.settingsField__Controls}>
                        <div className={styles.settingRow}>
                            <label className={styles.toggleLabel}>
                                <input
                                    type="checkbox"
                                    role="switch"
                                    checked={blackCornersEnabled}
                                    onChange={() => setSetting("blackCornersEnabled", !blackCornersEnabled)}
                                />
                                <span />
                            </label>
                            <span className={styles.settingLabel}>Enable Black Corners</span>
                        </div>
                    </div>
                </div>

                <div className={styles.printSettings__SettingsField}>
                    <label className={styles.settingsField__Label}>Export Resolution</label>
                    <div className={styles.settingsField__Controls}>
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

                <div className={styles.printSettings__SettingsField}>
                    <label className={styles.settingsField__Label}>Include Back Sheet</label>
                    <div className={styles.settingsField__Controls}>
                        <div className={styles.settingRow}>
                            <label className={styles.toggleLabel}>
                                <input
                                    type="checkbox"
                                    role="switch"
                                    checked={includeBackSheet}
                                    onChange={() => setSetting("includeBackSheet", !includeBackSheet)}
                                />
                                <span />
                            </label>
                            <span className={styles.settingLabel}>Print card backs on separate sheets</span>
                        </div>
                        {includeBackSheet ? (
                            <div className={styles.settingGroup}>
                                <div className={cn(styles.settingRow, styles.settingRow__Segmented)}>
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
                                    <div className={styles.settingRow}>
                                        <label className={styles.toggleLabel}>
                                            <input
                                                type="checkbox"
                                                role="switch"
                                                checked={reverseBackOrder}
                                                onChange={() => setSetting("reverseBackOrder", !reverseBackOrder)}
                                            />
                                            <span />
                                        </label>
                                        <span className={styles.settingLabel}>Reverse Back Page Order</span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className={styles.settingRow}>
                                <label className={styles.toggleLabel}>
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
                                <span className={styles.settingLabel}>Include Front Face Only for DFCs</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className={styles.printSettings__Actions}>
                {onPreview && (
                    <button
                        className={styles.button}
                        type="button"
                        onClick={onPreview}
                    >
                        Preview
                    </button>
                )}
                {onExport && (
                    <button
                        className={cn(styles.button, styles.button__Primary)}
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
