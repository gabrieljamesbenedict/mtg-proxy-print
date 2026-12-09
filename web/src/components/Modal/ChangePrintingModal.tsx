import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import type { MtgCard } from "../../model";
import {
    searchCardPrintings,
    type CardSearchDirection,
    type PrintingSort,
} from "../../service";
import { cn } from "../../utils";
import Modal from "./Modal";
import styles from "./ChangePrintingModal.module.css";

interface ChangePrintingModalProps {
    isOpen: boolean;
    onClose: () => void;
    card: MtgCard | null;
    onSelectPrinting: (oldCardId: string, newPrinting: MtgCard) => void;
}

const RARITY_OPTIONS = ["common", "uncommon", "rare", "mythic"] as const;

const SORT_OPTIONS: Array<{ value: PrintingSort; label: string }> = [
    { value: "released", label: "Release Date" },
    { value: "set", label: "Set" },
    { value: "rarity", label: "Rarity" },
    { value: "artist", label: "Artist" },
];

const ChangePrintingModal = ({
    isOpen,
    onClose,
    card,
    onSelectPrinting,
}: ChangePrintingModalProps) => {
    const [setQuery, setSetQuery] = useState("");
    const [rarity, setRarity] = useState("");
    const [fullArtOnly, setFullArtOnly] = useState(false);
    const [sortBy, setSortBy] = useState<PrintingSort>("released");
    const [sortDir, setSortDir] = useState<CardSearchDirection>("desc");

    const [results, setResults] = useState<MtgCard[]>([]);
    const [totalCards, setTotalCards] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    const cardName = card?.name ?? "";
    const hasActiveFilters = Boolean(setQuery.trim() || rarity || fullArtOnly);
    const activeFilterCount =
        (setQuery.trim() ? 1 : 0) +
        (rarity ? 1 : 0) +
        (fullArtOnly ? 1 : 0) +
        (sortBy !== "released" || sortDir !== "desc" ? 1 : 0);

    const resetState = useCallback(() => {
        setSetQuery("");
        setRarity("");
        setFullArtOnly(false);
        setSortBy("released");
        setSortDir("desc");
        setResults((prev) => (prev.length === 0 ? prev : []));
        setTotalCards(0);
        setHasMore(false);
        setPage(1);
        setIsLoading(false);
        setIsLoadingMore(false);
        setError(null);
        setIsFiltersOpen(false);
    }, []);

    const executeSearch = useCallback(
        async (targetPage = 1, append = false) => {
            if (!cardName) return;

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
                const res = await searchCardPrintings({
                    cardName,
                    setQuery,
                    rarity,
                    fullArtOnly,
                    sortBy,
                    sortDir,
                    page: targetPage,
                    signal: controller.signal,
                });

                if (append) {
                    setResults((prev) => {
                        const existingIds = new Set(prev.map((c) => c.id));
                        return [...prev, ...res.cards.filter((c) => !existingIds.has(c.id))];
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
                setError("Failed to load printings from Scryfall.");
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                    setIsLoadingMore(false);
                }
            }
        },
        [cardName, setQuery, rarity, fullArtOnly, sortBy, sortDir]
    );

    useEffect(() => {
        if (!isOpen) {
            if (debounceRef.current) clearTimeout(debounceRef.current);
            abortRef.current?.abort();
            resetState();
        }
    }, [isOpen, resetState]);

    useEffect(() => {
        if (!isOpen || !cardName) return;

        if (debounceRef.current) clearTimeout(debounceRef.current);
        const delay = setQuery.trim() ? 350 : 0;
        debounceRef.current = setTimeout(() => {
            void executeSearch(1, false);
        }, delay);

        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [isOpen, cardName, setQuery, executeSearch]);

    const handleSelect = (printing: MtgCard) => {
        if (!card) return;
        onSelectPrinting(card.id, printing);
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            className={styles.printingModal}
            ariaLabelledBy="change-printing-modal-title"
        >
            <div className={styles.printingModalHeader}>
                <div className={styles.printingModalTitleGroup}>
                    <h2 id="change-printing-modal-title">Change Printing</h2>
                    <p>
                        {card
                            ? `Select a printing for ${card.name} (currently ${card.set.toUpperCase()} #${card.collector_number})`
                            : "Select a printing"}
                    </p>
                </div>
                <button
                    type="button"
                    className={styles.printingModalClose}
                    onClick={onClose}
                    aria-label="Close change printing modal"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>
            </div>

            <div className={styles.printingModalMobileBar}>
                <button
                    type="button"
                    className={styles.printingModalFilterToggle}
                    aria-expanded={isFiltersOpen}
                    data-active={isFiltersOpen || activeFilterCount > 0}
                    onClick={() => setIsFiltersOpen((prev) => !prev)}
                >
                    <span>Filters &amp; Sort</span>
                    {activeFilterCount > 0 && (
                        <span className={styles.printingModalFilterBadge}>{activeFilterCount}</span>
                    )}
                </button>
                {hasActiveFilters && (
                    <button
                        type="button"
                        className={styles.resetButton}
                        onClick={() => {
                            setSetQuery("");
                            setRarity("");
                            setFullArtOnly(false);
                        }}
                    >
                        Reset
                    </button>
                )}
            </div>

            <div className={styles.printingModalControls} data-open={isFiltersOpen}>
                <div className={styles.filterGroup}>
                    <label className={styles.filterGroupLabel} htmlFor="printing-filter-set">
                        Set
                    </label>
                    <input
                        id="printing-filter-set"
                        className={styles.filterGroupInput}
                        type="text"
                        placeholder="e.g. mh2"
                        value={setQuery}
                        onChange={(e) => setSetQuery(e.target.value)}
                    />
                </div>

                <div className={styles.filterGroup}>
                    <label className={styles.filterGroupLabel} htmlFor="printing-filter-rarity">
                        Rarity
                    </label>
                    <select
                        id="printing-filter-rarity"
                        className={styles.filterGroupSelect}
                        value={rarity}
                        onChange={(e) => setRarity(e.target.value)}
                    >
                        <option value="">All</option>
                        {RARITY_OPTIONS.map((r) => (
                            <option key={r} value={r}>
                                {r.charAt(0).toUpperCase() + r.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    type="button"
                    className={styles.togglePill}
                    data-active={fullArtOnly}
                    aria-pressed={fullArtOnly}
                    onClick={() => setFullArtOnly((prev) => !prev)}
                >
                    Full Art
                </button>

                <div className={styles.filterGroup}>
                    <label className={styles.filterGroupLabel} htmlFor="printing-sort-by">
                        Sort
                    </label>
                    <select
                        id="printing-sort-by"
                        className={styles.filterGroupSelect}
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as PrintingSort)}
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

                {hasActiveFilters && (
                    <button
                        type="button"
                        className={styles.resetButton}
                        onClick={() => {
                            setSetQuery("");
                            setRarity("");
                            setFullArtOnly(false);
                        }}
                    >
                        Reset
                    </button>
                )}
            </div>

            <div className={styles.printingModalResults}>
                {isLoading && (
                    <div className={styles.cardGrid} aria-label="Loading printings">
                        {Array.from({ length: 8 }).map((_, idx) => (
                            <div key={idx} className={styles.cardSkeleton} />
                        ))}
                    </div>
                )}

                {!isLoading && error && (
                    <div className={cn(styles.stateMessage, styles.stateMessageError)}>
                        <strong>Failed to load printings</strong>
                        <p>{error}</p>
                    </div>
                )}

                {!isLoading && !error && results.length === 0 && (
                    <div className={styles.stateMessage}>
                        <strong>No printings found</strong>
                        <p>Try adjusting your printing filters above.</p>
                    </div>
                )}

                {!isLoading && !error && results.length > 0 && (
                    <>
                        <div className={styles.resultsMeta}>
                            <span>
                                Showing {results.length} of {totalCards.toLocaleString()} printings
                            </span>
                        </div>
                        <div className={styles.cardGrid}>
                            {results.map((printing) => {
                                const imageUri = printing.images?.[0]?.grid ?? printing.images?.[0]?.thumb;
                                const isCurrent = card?.id === printing.id;

                                return (
                                    <button
                                        key={printing.id}
                                        type="button"
                                        className={styles.cardItem}
                                        data-current={isCurrent}
                                        onClick={() => handleSelect(printing)}
                                        title={`${printing.info?.setName ?? printing.set.toUpperCase()} (${printing.set.toUpperCase()} #${printing.collector_number})`}
                                    >
                                        {imageUri ? (
                                            <img src={imageUri} alt={`${printing.name} (${printing.set})`} loading="lazy" />
                                        ) : (
                                            <div className={styles.cardItemFallback}>
                                                <span>{printing.name}</span>
                                                <span>{printing.set.toUpperCase()}</span>
                                            </div>
                                        )}

                                        <span className={styles.cardItemSetBadge}>
                                            {printing.set.toUpperCase()} #{printing.collector_number}
                                        </span>

                                        {isCurrent && (
                                            <span className={styles.cardItemCurrentBadge}>Current</span>
                                        )}

                                        <span className={styles.cardItemSelectPill}>
                                            {isCurrent ? "Selected" : "Select"}
                                        </span>
                                    </button>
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

export default ChangePrintingModal;
