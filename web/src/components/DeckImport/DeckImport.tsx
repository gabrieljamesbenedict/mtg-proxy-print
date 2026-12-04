import { useRef } from "react";
import styles from "./DeckImport.module.css";

interface DeckImportProps {
    onImport: (decklist: string) => void;
    onExport: () => void;
    onClear?: () => void;
}

const DeckImport = ({ onImport, onExport, onClear }: DeckImportProps) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    return (
        <div className={styles["deck-import"]}>
            <div className={styles["section-heading"]}>
                <h2>Import Deck</h2>
                <p>Paste your decklist below, one card per line.</p>
            </div>

            <textarea
                ref={textareaRef}
                className={styles["deck-import__textarea"]}
                aria-label="Decklist"
                placeholder={"4 Lightning Bolt (STA) 42\n2 Counterspell (MH2) 267\n1 Sol Ring (C21) 263"}
                spellCheck={false}
            />

            <div className={styles["deck-import__actions"]}>
                <button
                    className={`${styles["button"]} ${styles["button--clear"]}`}
                    type="button"
                    onClick={() => {
                        onClear?.();
                        textareaRef.current!.value = "";
                    }}
                >
                    Clear
                </button>
                <button
                    className={styles["button"]}
                    type="button"
                    onClick={() => {
                        const text = textareaRef.current?.value ?? "";
                        if (text.trim()) onImport(text);
                    }}
                >
                    Import Deck
                </button>
                <button
                    className={`${styles["button"]} ${styles["button--primary"]}`}
                    type="button"
                    onClick={onExport}
                >
                    Export to PDF
                </button>
            </div>
        </div>
    );
};

export default DeckImport;
