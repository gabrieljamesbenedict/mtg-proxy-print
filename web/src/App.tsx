import { useState } from "react";

import Header from "./components/Header/Header";

import styles from "./App.module.css"
import type { ScryfallCard } from "./model/ScryfallCard";

import ControlBar from "./components/ControlBar/ControlBar";
import CardDisplay from "./components/CardDisplay/CardDisplay";

const App = () => {

    const [cardList, setCardList] = useState<ScryfallCard[]>([])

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