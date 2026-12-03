import { useState, useEffect } from "react";

import Header from "./components/Header/Header";

import styles from "./App.module.css"
import { getCardCollection, type ScryfallCard } from "./service/scryfall";

import testDeckTxt from "./service/test_deck.txt?raw"
import { parseCardList } from "./service/parser";
import ControlBar from "./components/ControlBar/ControlBar";
import CardDisplay from "./components/CardDisplay/CardDisplay";

const App = () => {

    const [cardList, setCardList] = useState<ScryfallCard[]>([])

    useEffect(() => {
        const parsedIdentifierList = parseCardList(testDeckTxt);
        getCardCollection(parsedIdentifierList).then((scryfallCardList) => {
            setCardList(scryfallCardList);
        })
    }, [])

    return (
        <>
            <div className={styles["root-container"]}>
                <Header/>
                <div className={styles["body-container"]}>
                    <ControlBar cardList={cardList}/>
                    <CardDisplay cardDisplayList={cardList}/>
                </div>
            </div>
        </>
    );
}
 
export default App;