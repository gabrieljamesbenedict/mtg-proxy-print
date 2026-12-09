import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import axios from "axios";
import type { MtgCard } from "../../model";
import {
    searchCards,
    sortSearchCards,
    type CardSearchDirection,
    type CardSearchSort,
    type ManaValueOperator,
} from "../../service";
import { cn } from "../../utils";
import Modal from "./Modal";
import styles from "./SearchCardModal.module.css";

interface SearchCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddCard: (card: MtgCard) => void;
    cardList?: MtgCard[];
}

const COLOR_OPTIONS = [
    { code: "W", label: "White" },
    { code: "U", label: "Blue" },
    { code: "B", label: "Black" },
    { code: "R", label: "Red" },
    { code: "G", label: "Green" },
    { code: "C", label: "Colorless" },
] as const;

const TYPE_OPTIONS = [
    "Creature",
    "Instant",
    "Sorcery",
    "Artifact",
    "Enchantment",
    "Planeswalker",
    "Land",
    "Battle",
] as const;

const MANA_VALUE_OPERATORS: Array<{ value: ManaValueOperator; label: string }> = [
    { value: "eq", label: "Exactly" },
    { value: "lte", label: "At most" },
    { value: "gte", label: "At least" },
];

const SORT_OPTIONS: Array<{ value: CardSearchSort; label: string }> = [
    { value: "name", label: "Name" },
    { value: "cmc", label: "Mana Value" },
    { value: "type", label: "Type" },
    { value: "rarity", label: "Rarity" },
    { value: "released", label: "Release Date" },
    { value: "edhrec", label: "EDHREC Rank" },
];

const SearchCardModal = ({
    isOpen,
    onClose,
    onAddCard,
    cardList = [],
}: SearchCardModalProps) => {
    const [query, setQuery] = useState("");
    const [selectedColors, setSelectedColors] = useState<string[]>([]);
    const [selectedType, setSelectedType] = useState("");
    const [manaValueOp, setManaValueOp] = useState<ManaValueOperator>("eq");
    const [selectedManaValue, setSelectedManaValue] = useState<number | null>(null);
    const [sortBy, setSortBy] = useState<CardSearchSort>("name");
    const [sortDir, setSortDir] = useState<CardSearchDirection>("asc");

    const [results, setResults] = useState<MtgCard[]>([]);
    const [totalCards, setTotalCards] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [cardQuantities, setCardQuantities] = useState<Record<string, number>>({});
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    const hasActiveCriteria = Boolean(
        query.trim() || selectedType || selectedManaValue !== null || selectedColors.length > 0
    );

    const activeFilterCount =
        (selectedColors.length > 0 ? 1 : 0) +
        (selectedType ? 1 : 0) +
        (selectedManaValue !== null ? 1 : 0) +
        (sortBy !== "name" || sortDir !== "asc" ? 1 : 0);

    const inDeckCounts = useMemo(() => {
        const counts = new Map<string, number>();
        for (const card of cardList) {
            counts.set(card.id, (counts.get(card.id) ?? 0) + (card.amount ?? 1));
        }
        return counts;
    }, [cardList]);

    const resetState = useCallback(() => {
        setQuery("");
        setSelectedColors((prev) => (prev.length === 0 ? prev : []));
        setSelectedType("");
        setManaValueOp("eq");
        setSelectedManaValue(null);
        setSortBy("name");
        setSortDir("asc");
        setResults((prev) => (prev.length === 0 ? prev : []));
        setTotalCards(0);
        setHasMore(false);
        setPage(1);
        setIsLoading(false);
        setIsLoadingMore(false);
        setError(null);
        setCardQuantities((prev) => (Object.keys(prev).length === 0 ? prev : {}));
        setIsFiltersOpen(false);
    }, []);

    const adjustCardQuantity = useCallback((cardId: string, delta: number) => {
        setCardQuantities((prev) => {
            const current = prev[cardId] ?? 1;
            const next = Math.min(99, Math.max(1, current + delta));
            if (next === current) return prev;
            return { ...prev, [cardId]: next };
        });
    }, []);

    const executeSearch = useCallback(
        async (targetPage = 1, append = false) => {
            if (!hasActiveCriteria) {
                setResults([]);
                setTotalCards(0);
                setHasMore(false);
                setError(null);
                setIsLoading(false);
                return;
            }

            abortRef.current?.abort();
            const controller = new AbortController();
            abortRef.current = controller;

            if (append) {
                setIsLoadingMore(true);
            } else {
                setIsLoading(true);
            }
            setError(null);

            try {
                const res = await searchCards({
                    query,
                    colors: selectedColors,
                    type: selectedType,
                    manaValue: { operator: manaValueOp, value: selectedManaValue },
                    sortBy,
                    sortDir,
                    page: targetPage,
                    signal: controller.signal,
                });

                if (append) {
                    setResults((prev) => {
                        const existingIds = new Set(prev.map((c) => c.id));
                        const merged = [...prev, ...res.cards.filter((c) => !existingIds.has(c.id))];
                        return sortBy === "type" ? sortSearchCards(merged, "type", sortDir) : merged;
                    });
                } else {
                    setResults(res.cards);
                }

                setTotalCards(res.totalCards);
                setHasMore(res.hasMore);
                setPage(targetPage);
            } catch (err) {
                if (axios.isCancel(err) || (err instanceof Error && err.name === "AbortError")) {
                    return;
                }
                setError("Failed to search Scryfall. Please try again.");
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                    setIsLoadingMore(false);
                }
            }
        },
        [hasActiveCriteria, query, selectedColors, selectedType, manaValueOp, selectedManaValue, sortBy, sortDir]
    );

    useEffect(() => {
        if (!isOpen) {
            if (debounceRef.current) clearTimeout(debounceRef.current);
            abortRef.current?.abort();
            resetState();
        }
    }, [isOpen, resetState]);

    useEffect(() => {
        if (!isOpen) return;

        if (!hasActiveCriteria) {
            if (debounceRef.current) clearTimeout(debounceRef.current);
            abortRef.current?.abort();
            setResults((prev) => (prev.length === 0 ? prev : []));
            setTotalCards(0);
            setHasMore(false);
            setError(null);
            setIsLoading(false);
            return;
        }

        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            void executeSearch(1, false);
        }, 1000);

        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [isOpen, hasActiveCriteria, executeSearch]);

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (debounceRef.current) clearTimeout(debounceRef.current);
        void executeSearch(1, false);
    };

    const handleToggleColor = (code: string) => {
        setSelectedColors((prev) => {
            if (code === "C") {
                return prev.includes("C") ? [] : ["C"];
            }
            const withoutColorless = prev.filter((c) => c !== "C");
            return withoutColorless.includes(code)
                ? withoutColorless.filter((c) => c !== code)
                : [...withoutColorless, code];
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            className={styles.searchModal}
            ariaLabelledBy="search-card-modal-title"
        >
            <div className={styles.searchModalHeader}>
                <div className={styles.searchModalTitleGroup}>
                    <h2 id="search-card-modal-title">Search Cards</h2>
                    <p>Search Scryfall and click any card to add it to your deck.</p>
                </div>
                <button
                    type="button"
                    className={styles.searchModalClose}
                    onClick={onClose}
                    aria-label="Close search modal"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>
            </div>

            <form className={styles.searchModalControls} onSubmit={handleSubmit}>
                <div className={styles.searchModalSearchRow}>
                    <div className={styles.searchModalSearchInputWrap}>
                        <span className={styles.searchModalSearchIcon} aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                        </span>
                        <input
                            id="search-card-input"
                            className={styles.searchModalInput}
                            type="text"
                            placeholder="Search by card name (e.g. Lightning Bolt)..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            autoFocus
                        />
                        {query && (
                            <button
                                type="button"
                                className={styles.searchModalClearInput}
                                onClick={() => setQuery("")}
                                aria-label="Clear search query"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        )}
                    </div>
                    <button
                        type="button"
                        className={styles.searchModalFilterToggle}
                        aria-expanded={isFiltersOpen}
                        data-active={isFiltersOpen || activeFilterCount > 0}
                        onClick={() => setIsFiltersOpen((prev) => !prev)}
                    >
                        <span>Filters</span>
                        {activeFilterCount > 0 && (
                            <span className={styles.searchModalFilterBadge}>{activeFilterCount}</span>
                        )}
                    </button>
                </div>

                <div className={styles.searchModalFiltersRow} data-open={isFiltersOpen}>
                    <div className={styles.filterGroup}>
                        <span className={styles.filterGroupLabel}>Color</span>
                        <div className={styles.colorPills} role="group" aria-label="Filter by color">
                            {COLOR_OPTIONS.map((color) => {
                                const active = selectedColors.includes(color.code);
                                return (
                                    <button
                                        key={color.code}
                                        type="button"
                                        className={styles.colorPill}
                                        data-active={active}
                                        data-color={color.code}
                                        onClick={() => handleToggleColor(color.code)}
                                        aria-pressed={active}
                                        title={color.label}
                                    >
                                        {color.code}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className={styles.filterGroup}>
                        <label className={styles.filterGroupLabel} htmlFor="search-filter-type">
                            Type
                        </label>
                        <select
                            id="search-filter-type"
                            className={styles.filterGroupSelect}
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                        >
                            <option value="">All</option>
                            {TYPE_OPTIONS.map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.filterGroup}>
                        <label className={styles.filterGroupLabel} htmlFor="search-filter-mv-op">
                            MV
                        </label>
                        <select
                            id="search-filter-mv-op"
                            className={styles.filterGroupSelect}
                            value={manaValueOp}
                            onChange={(e) => setManaValueOp(e.target.value as ManaValueOperator)}
                            aria-label="Mana value comparison"
                        >
                            {MANA_VALUE_OPERATORS.map((op) => (
                                <option key={op.value} value={op.value}>
                                    {op.label}
                                </option>
                            ))}
                        </select>
                        <div className={styles.integerPicker} role="group" aria-label="Mana value">
                            <button
                                type="button"
                                disabled={selectedManaValue === null}
                                onClick={() =>
                                    setSelectedManaValue((prev) =>
                                        prev === null || prev <= 0 ? null : prev - 1
                                    )
                                }
                                aria-label="Decrease mana value"
                            >
                                -
                            </button>
                            <span>{selectedManaValue === null ? "Any" : selectedManaValue}</span>
                            <button
                                type="button"
                                onClick={() =>
                                    setSelectedManaValue((prev) => (prev === null ? 0 : prev + 1))
                                }
                                aria-label="Increase mana value"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <div className={styles.filterGroup}>
                        <label className={styles.filterGroupLabel} htmlFor="search-sort-by">
                            Sort
                        </label>
                        <select
                            id="search-sort-by"
                            className={styles.filterGroupSelect}
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as CardSearchSort)}
                        >
                            {SORT_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <div className={styles.sortDirection} role="group" aria-label="Sort direction">
                            <button
                                type="button"
                                data-active={sortDir === "asc"}
                                onClick={() => setSortDir("asc")}
                            >
                                Asc
                            </button>
                            <button
                                type="button"
                                data-active={sortDir === "desc"}
                                onClick={() => setSortDir("desc")}
                            >
                                Desc
                            </button>
                        </div>
                    </div>

                    {hasActiveCriteria && (
                        <button
                            type="button"
                            className={styles.resetButton}
                            onClick={resetState}
                        >
                            Reset
                        </button>
                    )}
                </div>
            </form>

            <div className={styles.searchModalResults}>
                {!hasActiveCriteria && (
                    <div className={styles.stateMessage}>
                        <strong>Start searching</strong>
                        <p>Type a card name or select a filter above. Results update automatically.</p>
                    </div>
                )}

                {hasActiveCriteria && isLoading && (
                    <div className={styles.cardGrid} aria-label="Loading search results">
                        {Array.from({ length: 8 }).map((_, idx) => (
                            <div key={idx} className={styles.cardSkeleton} />
                        ))}
                    </div>
                )}

                {hasActiveCriteria && !isLoading && error && (
                    <div className={cn(styles.stateMessage, styles.stateMessageError)}>
                        <strong>Search error</strong>
                        <p>{error}</p>
                    </div>
                )}

                {hasActiveCriteria && !isLoading && !error && results.length === 0 && (
                    <div className={styles.stateMessage}>
                        <strong>No cards found</strong>
                        <p>Try adjusting your search query or filters.</p>
                    </div>
                )}

                {hasActiveCriteria && !isLoading && !error && results.length > 0 && (
                    <>
                        <div className={styles.resultsMeta}>
                            <span>
                                Showing {results.length} of {totalCards.toLocaleString()} cards
                            </span>
                        </div>
                        <div className={styles.cardGrid}>
                            {results.map((card) => {
                                const imageUri = card.images?.[0]?.grid ?? card.images?.[0]?.thumb;
                                const inDeckCount = inDeckCounts.get(card.id) ?? 0;
                                const addQty = cardQuantities[card.id] ?? 1;

                                return (
                                    <div
                                        key={card.id}
                                        className={styles.cardItem}
                                        title={`${card.name} (${card.set.toUpperCase()})`}
                                    >
                                        {imageUri ? (
                                            <img src={imageUri} alt={card.name} loading="lazy" />
                                        ) : (
                                            <div className={styles.cardItemFallback}>
                                                <span>{card.name}</span>
                                            </div>
                                        )}

                                        {inDeckCount > 0 && (
                                            <span className={styles.cardItemBadge}>{inDeckCount}x in deck</span>
                                        )}

                                        <div className={styles.cardItemActions}>
                                            <div className={styles.cardItemAddX} onClick={(e) => e.stopPropagation()}>
                                                <button
                                                    type="button"
                                                    disabled={addQty <= 1}
                                                    onClick={() => adjustCardQuantity(card.id, -1)}
                                                    aria-label={`Decrease add quantity for ${card.name}`}
                                                >
                                                    -
                                                </button>
                                                <button
                                                    type="button"
                                                    className={styles.cardItemAddXSubmit}
                                                    onClick={() => onAddCard({ ...card, amount: addQty })}
                                                    aria-label={`Add ${addQty} ${card.name}`}
                                                >
                                                    Add {addQty}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => adjustCardQuantity(card.id, 1)}
                                                    aria-label={`Increase add quantity for ${card.name}`}
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {hasMore && (
                            <div className={styles.loadMoreRow}>
                                <button
                                    type="button"
                                    className={styles.loadMoreButton}
                                    disabled={isLoadingMore}
                                    onClick={() => void executeSearch(page + 1, true)}
                                >
                                    {isLoadingMore ? "Loading..." : "Load more"}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </Modal>
    );
};

export default SearchCardModal;
