import { useEffect, useState } from "react";
import type { MtgCard } from "../../model";
import { cn } from "../../utils";
import Modal from "./Modal";
import styles from "./CardInfoModal.module.css";

interface CardInfoModalProps {
    isOpen: boolean;
    onClose: () => void;
    card: MtgCard | null;
    onUpdateAmountByDelta: (id: string, delta: number) => void;
    onRemoveCard: (id: string) => void;
    onOpenChangePrinting: (card: MtgCard) => void;
}

const renderManaText = (text: string) =>
    text.split(/(\{[^}]+\})/g).map((part, idx) => {
        if (!/^\{[^}]+\}$/.test(part)) return part;
        const code = part.slice(1, -1).replace(/\//g, "").toUpperCase();
        return (
            <img
                key={`${code}-${idx}`}
                className={styles.manaSymbol}
                src={`https://svgs.scryfall.io/card-symbols/${code}.svg`}
                alt={part}
                title={part}
            />
        );
    });

const CardInfoModal = ({
    isOpen,
    onClose,
    card,
    onUpdateAmountByDelta,
    onRemoveCard,
    onOpenChangePrinting,
}: CardInfoModalProps) => {
    const [faceIndex, setFaceIndex] = useState(0);

    useEffect(() => {
        setFaceIndex(0);
    }, [card?.id]);

    if (!card) return null;

    const faces = card.faces ?? [];
    const hasMultipleFaces = faces.length > 1 || card.images.length > 1;
    const activeFace = faces[faceIndex];

    const displayName = activeFace?.name ?? card.name;
    const displayManaCost = activeFace?.mana_cost ?? card.info?.manaCost;
    const displayTypeLine = activeFace?.type_line ?? card.info?.typeLine;
    const displayOracleText = activeFace?.oracle_text ?? card.info?.oracleText;
    const displayFlavorText = activeFace?.flavor_text ?? card.info?.flavorText;
    const displayPower = activeFace?.power ?? card.info?.power;
    const displayToughness = activeFace?.toughness ?? card.info?.toughness;
    const displayLoyalty = activeFace?.loyalty ?? card.info?.loyalty;

    const imageSet = card.images[faceIndex] ?? card.images[0];
    const imageUri = imageSet?.display ?? imageSet?.grid ?? imageSet?.png ?? imageSet?.thumb;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            className={styles.cardInfoModal}
            ariaLabelledBy="card-info-modal-title"
        >
            <button
                type="button"
                className={styles.cardInfoModalClose}
                onClick={onClose}
                aria-label="Close card info modal"
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
            </button>

            <div className={styles.cardInfoModalBody}>
                <div className={styles.cardInfoModalMedia}>
                    <div className={styles.cardInfoModalImageFrame}>
                        {imageUri && <img src={imageUri} alt={displayName} />}
                    </div>
                    {hasMultipleFaces && (
                        <button
                            type="button"
                            className={styles.cardInfoModalFlipButton}
                            onClick={() => setFaceIndex((prev) => (prev === 0 ? 1 : 0))}
                        >
                            Flip Face
                        </button>
                    )}
                </div>

                <div className={styles.cardInfoModalDetails}>
                    <div className={styles.cardInfoModalContent}>
                        <div className={styles.cardInfoModalHeadline}>
                            <div className={styles.cardInfoModalTitle}>
                                <h3 id="card-info-modal-title">{displayName}</h3>
                                <span className={styles.cardInfoModalSetCode}>
                                    {card.set.toUpperCase()} #{card.collector_number}
                                </span>
                            </div>
                            <div className={styles.cardInfoModalCostGroup}>
                                {displayManaCost && (
                                    <span className={styles.manaCost} title={displayManaCost}>
                                        {renderManaText(displayManaCost)}
                                    </span>
                                )}
                                {card.info?.manaValue !== undefined && (
                                    <span className={styles.manaValue}>MV {card.info.manaValue}</span>
                                )}
                            </div>
                        </div>

                        {displayTypeLine && (
                            <div className={styles.cardInfoModalTypeLine}>{displayTypeLine}</div>
                        )}

                        {displayOracleText && (
                            <div className={styles.cardInfoModalOracle}>{renderManaText(displayOracleText)}</div>
                        )}

                        {displayFlavorText && (
                            <div className={styles.cardInfoModalFlavor}>{renderManaText(displayFlavorText)}</div>
                        )}

                        <div className={styles.cardInfoModalMetaGrid}>
                            {displayPower !== undefined && displayToughness !== undefined && (
                                <div className={styles.metaItem}>
                                    <span className={styles.metaItemLabel}>Power / Toughness</span>
                                    <span className={styles.metaItemValue}>
                                        {displayPower} / {displayToughness}
                                    </span>
                                </div>
                            )}
                            {displayLoyalty !== undefined && (
                                <div className={styles.metaItem}>
                                    <span className={styles.metaItemLabel}>Loyalty</span>
                                    <span className={styles.metaItemValue}>{displayLoyalty}</span>
                                </div>
                            )}
                            {card.info?.rarity && (
                                <div className={styles.metaItem}>
                                    <span className={styles.metaItemLabel}>Rarity</span>
                                    <span className={styles.metaItemValue}>
                                        {card.info.rarity.charAt(0).toUpperCase() + card.info.rarity.slice(1)}
                                    </span>
                                </div>
                            )}
                            <div className={styles.metaItem}>
                                <span className={styles.metaItemLabel}>Set</span>
                                <span className={styles.metaItemValue}>
                                    {card.info?.setName ?? card.set.toUpperCase()} ({card.set.toUpperCase()})
                                </span>
                            </div>
                            <div className={styles.metaItem}>
                                <span className={styles.metaItemLabel}>Collector #</span>
                                <span className={styles.metaItemValue}>{card.collector_number}</span>
                            </div>
                            {card.info?.artist && (
                                <div className={styles.metaItem}>
                                    <span className={styles.metaItemLabel}>Artist</span>
                                    <span className={styles.metaItemValue}>{card.info.artist}</span>
                                </div>
                            )}
                            {card.info?.releasedAt && (
                                <div className={styles.metaItem}>
                                    <span className={styles.metaItemLabel}>Released</span>
                                    <span className={styles.metaItemValue}>{card.info.releasedAt}</span>
                                </div>
                            )}
                            {card.info?.edhrecRank !== undefined && (
                                <div className={styles.metaItem}>
                                    <span className={styles.metaItemLabel}>EDHREC Rank</span>
                                    <span className={styles.metaItemValue}>
                                        #{card.info.edhrecRank.toLocaleString()}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className={styles.cardInfoModalActions}>
                        <div className={styles.quantityGroup}>
                            <span className={styles.quantityLabel}>Quantity</span>
                            <div className={styles.integerPicker}>
                                <button
                                    type="button"
                                    disabled={card.amount <= 1}
                                    onClick={() => onUpdateAmountByDelta(card.id, -1)}
                                    aria-label={`Decrease quantity of ${card.name}`}
                                >
                                    -
                                </button>
                                <span>{card.amount}</span>
                                <button
                                    type="button"
                                    onClick={() => onUpdateAmountByDelta(card.id, 1)}
                                    aria-label={`Increase quantity of ${card.name}`}
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        <div className={styles.actionButtons}>
                            <button
                                type="button"
                                className={styles.button}
                                onClick={() => onOpenChangePrinting(card)}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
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
                                Change Printing
                            </button>
                            <button
                                type="button"
                                className={cn(styles.button, styles.buttonDanger)}
                                onClick={() => {
                                    onRemoveCard(card.id);
                                    onClose();
                                }}
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default CardInfoModal;
