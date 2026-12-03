import { useState, useEffect } from "react";
import type { ScryfallCard } from "../../service/scryfall";
import styles from "./DeckControls.module.css"

export type SortField = "name" | "type" | "color" | "cmc" | "rarity" | "set";
export type SortDirection = "asc" | "desc";
export type FilterField = "none" | "color" | "type" | "rarity";

interface DeckControlsProps {
    cardList: ScryfallCard[];
    onSearch: (term: string) => void;
    onSort: (field: SortField, direction: SortDirection) => void;
    onFilter: (field: FilterField, value: string) => void;
}

const SORT_OPTIONS: Array<{ value: SortField; label: string }> = [
    { value: "name", label: "Name" },
    { value: "type", label: "Type" },
    { value: "color", label: "Color" },
    { value: "cmc", label: "Mana Cost" },
    { value: "rarity", label: "Rarity" },
    { value: "set", label: "Set" },
];

const FILTER_OPTIONS: Array<{ value: FilterField; label: string }> = [
    { value: "none", label: "Filter by" },
    { value: "color", label: "Color" },
    { value: "type", label: "Type" },
    { value: "rarity", label: "Rarity" },
];

const DeckControls = ({
    cardList,
    onSearch,
    onSort,
    onFilter,
}: DeckControlsProps) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState<SortField>("name");
    const [sortDir, setSortDir] = useState<SortDirection>("asc");
    const [filterField, setFilterField] = useState<FilterField>("none");
    const [filterValue, setFilterValue] = useState("");

    useEffect(() => {
        onSearch(searchTerm);
    }, [searchTerm, onSearch]);

    useEffect(() => {
        onSort(sortField, sortDir);
    }, [sortField, sortDir, onSort]);

    useEffect(() => {
        onFilter(filterField, filterValue);
    }, [filterField, filterValue, onFilter]);

    return (
        <section className={styles["root-container"]} aria-label="Search, sort, and filter deck">
            <div className={styles["deck-controls"]}>
                <div className={styles["control-group"]}>
                    <div className={styles["control-row"]}>
                        <label htmlFor="deck-search" className={styles["control-group__label"]}>
                            Search
                        </label>
                        <input
                            id="deck-search"
                            className={styles["control-group__input"]}
                            type="text"
                            placeholder="Search cards by name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            aria-label="Search cards"
                        />
                    </div>
                </div>

                <div className={styles["control-group"]}>
                    <div className={styles["control-row"]}>
                        <label htmlFor="deck-sort" className={styles["control-group__label"]}>
                            Sort by
                        </label>
                        <select
                            id="deck-sort"
                            className={styles["control-group__select"]}
                            value={sortField}
                            onChange={(e) => setSortField(e.target.value as SortField)}
                        >
                            {SORT_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <button
                            className={`${styles["control-group__button"]} ${styles["control-group__button--active"]}`}
                            type="button"
                            onClick={() => setSortDir("asc")}
                            aria-label="Sort ascending"
                        >
                            Ascending
                        </button>
                        <button
                            className={`${styles["control-group__button"]} ${sortDir === "desc" ? styles["control-group__button--active"] : ""}`}
                            type="button"
                            onClick={() => setSortDir("desc")}
                            aria-label="Sort descending"
                        >
                            Descending
                        </button>
                    </div>
                </div>

                <div className={styles["control-group"]}>
                    <div className={styles["control-row"]}>
                        <label htmlFor="deck-filter-field" className={styles["control-group__label"]}>
                            Filter by
                        </label>
                        <select
                            id="deck-filter-field"
                            className={styles["control-group__select"]}
                            value={filterField}
                            onChange={(e) => setFilterField(e.target.value as FilterField)}
                        >
                            {FILTER_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <select
                            id="deck-filter-value"
                            className={styles["control-group__select"]}
                            value={filterValue}
                            disabled={filterField === "none"}
                            onChange={(e) => setFilterValue(e.target.value)}
                        >
                            {getFilterOptions().map((opt) => (
                                <option key={opt} value={opt}>
                                    {opt}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <button
                    className={styles["control-group__button"]}
                    type="button"
                    onClick={() => {
                        setSearchTerm("");
                        setSortField("name");
                        setSortDir("asc");
                        setFilterField("none");
                        setFilterValue("");
                    }}
                >
                    Reset
                </button>
            </div>
        </section>
    );

    function getFilterOptions(): string[] {
        const values = new Set<string>();
        for (const card of cardList) {
            let val: string | string[] = "";
            switch (filterField) {
                case "color":
                    val = card.color_identity.length > 0 ? card.color_identity : ["C"];
                    break;
                case "type":
                    val = card.type_line;
                    break;
                case "rarity":
                    val = card.rarity;
                    break;
                default:
                    val = "";
            }
            if (Array.isArray(val)) {
                for (const v of val) values.add(v);
            } else if (val) {
                values.add(val);
            }
        }
        return Array.from(values).sort();
    }
};

export default DeckControls;
