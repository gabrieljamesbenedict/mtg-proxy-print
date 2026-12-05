import { useMemo, useState } from "react";
import type { MtgCard } from "../../model";
import { useModal } from "../../hooks";
import CardMenuModal from "../Modal/CardMenuModal";
import styles from "./CardDisplay.module.css"

interface CardDisplayProps {
    cardList: MtgCard[];
    removeCard: (id: string) => void;
    updateCardAmountByDelta: (id: string, delta: number) => void;
}

const CardDisplay = ({ cardList, removeCard, updateCardAmountByDelta }: CardDisplayProps) => {
    const [openMenuCardId, setOpenMenuCardId] = useState<string | null>(null);
    const { isOpen, open: openMenu, close: closeMenu } = useModal();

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

    const handleMenuAction = (cardId: string, action: "increment" | "decrement" | "removeAll") => {
        switch (action) {
            case "increment":
                updateCardAmountByDelta(cardId, 1);
                break;
            case "decrement":
                updateCardAmountByDelta(cardId, -1);
                break;
            case "removeAll":
                removeCard(cardId);
                break;
        }
        closeMenu();
        setOpenMenuCardId(null);
    };

    const handleBadgeClick = (card: MtgCard) => {
        setOpenMenuCardId(card.id === openMenuCardId ? null : card.id);
    };

    return (
        <>
            <div className={styles["root-container"]}>
                <div className={styles["cardbox-grid"]}>
                    {
                        uniqueCards.map((card) => {
                            const gridImageURI = card.images?.[0]?.grid;
                            const cardAlt = `${card.name} ${card.set} ${card.collector_number}`;
                            const cardTitle = `${card.name} (${card.set.toUpperCase()}) ${card.collector_number}`;
                            const key = card.id || `${card.name}|${card.set}|${card.collector_number}`;
                            const isMenuOpen = openMenuCardId === key;
                            return (
                                <div key={key} className={styles["cardbox-grid__card-item"]}>
                                    <img src={gridImageURI} alt={cardAlt} title={cardTitle} />

                                    {card.amount > 1 && (
                                        <span
                                            className={styles["cardbox-grid__card-badge"]}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleBadgeClick(card);
                                            }}
                                        >
                                            {card.amount}x
                                        </span>
                                    )}

                                    <div className={styles["cardbox-grid__card-controls"]}>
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
                                            className={styles["cardbox-grid__card-btn--delete"]}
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
                                            className={styles["cardbox-grid__card-btn--menu"]}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                openMenu();
                                                setOpenMenuCardId(key);
                                            }}
                                            aria-label={isMenuOpen ? "Close options" : "Open options"}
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
                                                <circle cx="5" cy="12" r="1" />
                                                <circle cx="12" cy="12" r="1" />
                                                <circle cx="19" cy="12" r="1" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    }
                    <div key="add-card" className={`${styles["cardbox-grid__card-item"]} ${styles["cardbox-grid__card-item--input"]}`}>
                        <p>Add a card</p>
                        <p>Or drag an image here</p>
                    </div>
                </div>
            </div>

            {openMenuCardId !== null && (
                <CardMenuModal
                    isOpen={isOpen}
                    onClose={() => {
                        closeMenu();
                        setOpenMenuCardId(null);
                    }}
                    cardName={uniqueCards.find((card) => {
                        const key = card.id || `${card.name}|${card.set}|${card.collector_number}`;
                        return key === openMenuCardId;
                    })?.name ?? ""}
                    onIncrement={() => handleMenuAction(openMenuCardId, "increment")}
                    onDecrement={() => handleMenuAction(openMenuCardId, "decrement")}
                    onRemoveAll={() => handleMenuAction(openMenuCardId, "removeAll")}
                />
            )}
        </>
    );
};

export default CardDisplay;
