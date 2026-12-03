import { mapToLocalModel } from "../../service/mtg";
import type { ScryfallCard } from "../../service/scryfall";
import styles from "./ControlBar.module.css"

interface ControlBarProps {
    cardList: ScryfallCard[];
}

const ControlBar = ( {cardList }: ControlBarProps) => {

    const test = false;

    return (
        <>
            <div className={styles["root-container"]}>
                <div className={styles["control-bar-container"]}>
                    <div className={styles["control-bar__button-container"]}>
                        <button className={styles["control-bar__button"]}>Add Card</button>
                        <button className={styles["control-bar__button"]}>Import Deck</button>
                    </div>
                    <div>
                        {
                            test && (
                                <p className={styles["control-bar__header"]}>Card List</p>
                            )
                            ||
                            !test && (
                                <>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                    <p className={styles["control-bar__header"]}>Card List</p>
                                </>
                            )
                        }
                    </div>
                    <div className={styles["control-bar__cardlist-container"]}>
                        {
                            mapToLocalModel(...cardList).map(card => (
                                <div key={card.id} className={styles["control-bar__card-text"]}>
                                    <h1>{card.amount}x</h1>
                                    <p>{card.name}</p>
                                    <h2>({card.set.toUpperCase()})</h2>
                                    <h2>{card.collector_number.toUpperCase()}</h2>
                                </div>
                            ))
                        }
                    </div>
                </div>
            </div>
        </>
    );
}
 
export default ControlBar;