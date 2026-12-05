import { useEffect, useMemo, useState } from "react";
import type { MtgCard } from "../../model";
import styles from "./CardDisplay.module.css"

interface CardDisplayProps {
    cardList: MtgCard[];
    removeCard: (id: string) => void;
    updateCardAmountByDelta: (id: string, delta: number) => void;
}

const CardDisplay = ({ cardList, removeCard, updateCardAmountByDelta }: CardDisplayProps) => {
    const [openMenuCardId, setOpenMenuCardId] = useState<string | null>(null);
    const [menuPosition, setMenuPosition] = useState<{ x: number; y: number } | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (openMenuCardId === null) return;
            const target = event.target as Node;
            if (!target) return;
            let node: Node | null = target;
            while (node) {
                if ((node as HTMLElement).classList?.contains?.(styles["cardbox-grid__card-item"])) {
                    return;
                }
                if ((node as HTMLElement).classList?.contains?.(styles["cardbox-grid__card-menu-overlay"])) {
                    return;
                }
                node = node.parentNode;
            }
            setOpenMenuCardId(null);
            setMenuPosition(null);
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [openMenuCardId]);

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
                                                if (isMenuOpen) {
                                                    setOpenMenuCardId(null);
                                                    setMenuPosition(null);
                                                } else {
                                                    setMenuPosition({ x: e.clientX, y: e.clientY });
                                                    setOpenMenuCardId(key);
                                                }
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

                                    {isMenuOpen && menuPosition && (
                                        <div className={styles["cardbox-grid__card-menu-overlay"]} onClick={() => {
                                            setOpenMenuCardId(null);
                                            setMenuPosition(null);
                                        }}>
                                            <div
                                                className={styles["cardbox-grid__card-menu"]}
                                                style={{ left: menuPosition.x, top: menuPosition.y }}
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <button
                                                    type="button"
                                                    className={styles["cardbox-grid__card-menu-item"]}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleMenuAction(key, "increment");
                                                    }}
                                                >
                                                    <span>+1</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    className={styles["cardbox-grid__card-menu-item"]}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleMenuAction(key, "decrement");
                                                    }}
                                                >
                                                    <span>-1</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`${styles["cardbox-grid__card-menu-item"]} ${styles["cardbox-grid__card-menu-item--delete"]}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleMenuAction(key, "removeAll");
                                                    }}
                                                >
                                                    <span>Remove all</span>
                                                </button>
                                            </div>
                                        </div>
                                    )}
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
        </>
    );
};

export default CardDisplay;
