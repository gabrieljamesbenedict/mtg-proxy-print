import { useMemo, useState } from "react";
import type { MtgCard } from "../../model";
import { useModal } from "../../hooks";
import { cn } from "../../utils";
import { CardInfoModal, ChangePrintingModal } from "../Modal";
import styles from "./CardDisplay.module.css"

interface CardDisplayProps {
    cardList: MtgCard[];
    removeCard: (id: string) => void;
    updateCardAmountByDelta: (id: string, delta: number) => void;
    onChangePrinting?: (oldCardId: string, newPrinting: MtgCard) => void;
    onSearchCard?: () => void;
}

const CardDisplay = ({
    cardList,
    removeCard,
    updateCardAmountByDelta,
    onChangePrinting,
    onSearchCard,
}: CardDisplayProps) => {
    const [infoCardId, setInfoCardId] = useState<string | null>(null);
    const [printingCardId, setPrintingCardId] = useState<string | null>(null);
    const { isOpen: isInfoOpen, open: openInfo, close: closeInfo } = useModal();
    const { isOpen: isPrintingOpen, open: openPrinting, close: closePrinting } = useModal();

    const uniqueCards = useMemo(() => {
        const byKey = new Map<string, MtgCard>();
        for (const card of cardList) {
            const key = card.id || `${card.name}|${card.set}|${card.collector_number}`;
            const existing = byKey.get(key);
            byKey.set(key, existing
                ? { ...card, amount: (existing.amount ?? 1) + (card.amount ?? 1) }
                : card);
        }
        return [...byKey.values()];
    }, [cardList]);

    const findCardByKey = (targetKey: string | null): MtgCard | null => {
        if (!targetKey) return null;
        return (
            uniqueCards.find((card) => {
                const key = card.id || `${card.name}|${card.set}|${card.collector_number}`;
                return key === targetKey;
            }) ?? null
        );
    };

    const selectedInfoCard = findCardByKey(infoCardId);
    const selectedPrintingCard = findCardByKey(printingCardId);

    return (
        <>
            <div className={styles.rootContainer}>
                <div className={styles.cardboxGrid}>
                    {
                        uniqueCards.map((card) => {
                            const gridImageURI = card.images?.[0]?.grid;
                            const cardAlt = `${card.name} ${card.set} ${card.collector_number}`;
                            const cardTitle = `${card.name} (${card.set.toUpperCase()}) ${card.collector_number}`;
                            const key = card.id || `${card.name}|${card.set}|${card.collector_number}`;
                            return (
                                <div
                                    key={key}
                                    className={styles.cardboxGridCardItem}
                                    onClick={() => {
                                        setInfoCardId(key);
                                        openInfo();
                                    }}
                                >
                                    <img src={gridImageURI} alt={cardAlt} title={cardTitle} />

                                    {card.amount > 1 && (
                                        <span className={styles.cardboxGridCardBadge}>
                                            {card.amount}x
                                        </span>
                                    )}

                                    <div className={styles.cardboxGridCardControls}>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                updateCardAmountByDelta(card.id, 1);
                                            }}
                                            aria-label={`Add one ${card.name}`}
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <line x1="12" y1="5" x2="12" y2="19" />
                                                <line x1="5" y1="12" x2="19" y2="12" />
                                            </svg>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                updateCardAmountByDelta(card.id, -1);
                                            }}
                                            aria-label={`Remove one ${card.name}`}
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <line x1="5" y1="12" x2="19" y2="12" />
                                            </svg>
                                        </button>
                                        <button
                                            type="button"
                                            className={styles.cardboxGridCardBtnDelete}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeCard(card.id);
                                            }}
                                            aria-label={`Remove ${card.name}`}
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <polyline points="3 6 5 6 21 6" />
                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                            </svg>
                                        </button>
                                        <button
                                            type="button"
                                            className={styles.cardboxGridCardBtnMenu}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setPrintingCardId(key);
                                                openPrinting();
                                            }}
                                            aria-label={`Change printing for ${card.name}`}
                                            title="Change printing"
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                            >
                                                <circle cx="5" cy="5" r="2" />
                                                <circle cx="12" cy="5" r="2" />
                                                <circle cx="19" cy="5" r="2" />
                                                <circle cx="5" cy="12" r="2" />
                                                <circle cx="12" cy="12" r="2" />
                                                <circle cx="19" cy="12" r="2" />
                                                <circle cx="5" cy="19" r="2" />
                                                <circle cx="12" cy="19" r="2" />
                                                <circle cx="19" cy="19" r="2" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    }
                    <div
                        key="add-card"
                        className={cn(styles.cardboxGridCardItem, styles.cardboxGridCardItemInput)}
                        role="button"
                        tabIndex={0}
                        onClick={onSearchCard}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                onSearchCard?.();
                            }
                        }}
                    >
                        <p>Add a card</p>
                        <p>Or drag an image here</p>
                    </div>
                </div>
            </div>

            <CardInfoModal
                isOpen={isInfoOpen}
                onClose={() => {
                    closeInfo();
                    setInfoCardId(null);
                }}
                card={selectedInfoCard}
                onUpdateAmountByDelta={updateCardAmountByDelta}
                onRemoveCard={removeCard}
                onOpenChangePrinting={(card) => {
                    const key = card.id || `${card.name}|${card.set}|${card.collector_number}`;
                    closeInfo();
                    setInfoCardId(null);
                    setPrintingCardId(key);
                    openPrinting();
                }}
            />

            <ChangePrintingModal
                isOpen={isPrintingOpen}
                onClose={() => {
                    closePrinting();
                    setPrintingCardId(null);
                }}
                card={selectedPrintingCard}
                onSelectPrinting={(oldCardId, newPrinting) => {
                    onChangePrinting?.(oldCardId, newPrinting);
                }}
            />
        </>
    );
};

export default CardDisplay;
