import { useRef } from "react";
import { cn } from "../../utils";
import styles from "./DeckImport.module.css";

interface DeckImportProps {
    onImport: (decklist: string) => void;
    onClear?: () => void;
    onSearchCard?: () => void;
}

const DeckImport = ({ onImport, onClear, onSearchCard }: DeckImportProps) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    return (
        <div className={styles.deckImport}>
            <div className={styles.sectionHeading}>
                <h2>Import Deck</h2>
                <p>Paste your decklist below, one card per line.</p>
            </div>

            <textarea
                ref={textareaRef}
                className={styles.deckImport__Textarea}
                aria-label="Decklist"
                placeholder={"4 Lightning Bolt (STA) 42\n2 Counterspell (MH2) 267\n1 Sol Ring (C21) 263"}
                spellCheck={false}
            />

            <div className={styles.deckImport__Actions}>
                <button
                    className={cn(styles.button, styles.button__Clear)}
                    type="button"
                    onClick={() => {
                        onClear?.();
                        textareaRef.current!.value = "";
                    }}
                >
                    Clear
                </button>
                <button
                    className={styles.button}
                    type="button"
                    onClick={() => {
                        const text = textareaRef.current?.value ?? "";
                        if (text.trim()) onImport(text);
                    }}
                >
                    Import Deck
                </button>
                <button
                    className={styles.button}
                    type="button"
                    onClick={onSearchCard}
                >
                    Search Card
                </button>
            </div>
        </div>
    );
};

export default DeckImport;
