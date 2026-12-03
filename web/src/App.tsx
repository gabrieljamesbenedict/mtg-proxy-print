import { useState, useEffect, useMemo } from "react";

import Header from "./components/Header/Header";

import styles from "./App.module.css"
import { getCardCollection, type ScryfallCard } from "./service/scryfall";

import testDeckTxt from "./service/test_deck.txt?raw"
import { parseCardList } from "./service/parser";
import ControlBar from "./components/ControlBar/ControlBar";
import CardDisplay from "./components/CardDisplay/CardDisplay";
import DeckControls from "./components/DeckControls/DeckControls";
import type { SortField, SortDirection, FilterField } from "./components/DeckControls/DeckControls";

const App = () => {

    const [cardList, setCardList] = useState<ScryfallCard[]>([])
    const [searchTerm, setSearchTerm] = useState("")
    const [sortField, setSortField] = useState<SortField>("name")
    const [sortDir, setSortDir] = useState<SortDirection>("asc")
    const [filterField, setFilterField] = useState<FilterField>("none")
    const [filterValue, setFilterValue] = useState("")

    useEffect(() => {
        const parsedIdentifierList = parseCardList(testDeckTxt);
        getCardCollection(parsedIdentifierList).then((scryfallCardList) => {
            setCardList(scryfallCardList);
        })
    }, [])

    const displayList = useMemo(() => {
        let list = [...cardList];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            list = list.filter((card) => card.name.toLowerCase().includes(term));
        }

        if (filterField !== "none" && filterValue) {
            list = list.filter((card) => {
                switch (filterField) {
                    case "color": {
                        const ids = card.color_identity.length > 0 ? card.color_identity : ["C"];
                        return ids.includes(filterValue);
                    }
                    case "type":
                        return card.type_line.toLowerCase().includes(filterValue.toLowerCase());
                    case "rarity":
                        return card.rarity.toLowerCase() === filterValue.toLowerCase();
                    default:
                        return true;
                }
            });
        }

        list.sort((a, b) => {
            let av: string | number = "";
            let bv: string | number = "";
            switch (sortField) {
                case "name":
                    av = a.name; bv = b.name; break;
                case "type":
                    av = a.type_line; bv = b.type_line; break;
                case "color":
                    av = a.color_identity.join(","); bv = b.color_identity.join(","); break;
                case "cmc":
                    av = a.cmc; bv = b.cmc; break;
                case "rarity":
                    av = a.rarity; bv = b.rarity; break;
                case "set":
                    av = a.set; bv = b.set; break;
            }
            if (av < bv) return sortDir === "asc" ? -1 : 1;
            if (av > bv) return sortDir === "asc" ? 1 : -1;
            return 0;
        });

        return list;
    }, [cardList, searchTerm, sortField, sortDir, filterField, filterValue]);

    return (
        <>
            <div className={styles["root-container"]}>
                <Header/>
                <div className={styles["body-container"]}>
                    <ControlBar cardList={cardList}/>
                    <DeckControls
                        cardList={cardList}
                        onSearch={setSearchTerm}
                        onSort={(field, dir) => {
                            setSortField(field);
                            setSortDir(dir);
                        }}
                        onFilter={(field, value) => {
                            setFilterField(field);
                            setFilterValue(value);
                        }}
                    />
                    <CardDisplay cardDisplayList={displayList}/>
                </div>
            </div>
        </>
    );
}
 
export default App;