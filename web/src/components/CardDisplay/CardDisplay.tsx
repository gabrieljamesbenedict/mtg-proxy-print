import type { MtgCard } from "../../model";
import styles from "./CardDisplay.module.css"

interface CardDisplayProps {
    cardDisplayList: MtgCard[];
}

const CardDisplay = ({ cardDisplayList }: CardDisplayProps) => {
    return (
        <>
            <div className={styles["root-container"]}>
                <div className={styles["cardbox-grid"]}>
                    {
                        cardDisplayList.flatMap((card) => {
                            const gridImageURI = card.images?.[0]?.grid;
                            const cardAlt = `${card.name} ${card.set} ${card.collector_number}`;
                            const cardTitle = `${card.name} (${card.set.toUpperCase()}) ${card.collector_number}`;
                            const copies = Math.max(1, card.amount ?? 1);
                            return Array.from({ length: copies }).map((_, i) => (
                                <div key={`${card.id}-${i}`} className={styles["cardbox-grid__card-item"]}>
                                    <img src={gridImageURI} alt={cardAlt} title={cardTitle} />
                                </div>
                            ));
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
