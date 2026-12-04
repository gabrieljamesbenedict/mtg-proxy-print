import { useState, useCallback } from "react";
import type { MtgCard } from "../model/MtgCard";

const STORAGE_KEY = "mtg-proxy-print-cardlist";

const saveCardList = (cards: MtgCard[]): void => {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch (error) {
        console.warn("Failed to save card list to sessionStorage:", error);
    }
};

const loadCardList = (): MtgCard[] | null => {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as MtgCard[];
    } catch (error) {
        console.warn("Failed to load card list from sessionStorage:", error);
        return null;
    }
};

export const useCardList = () => {
    const [cardList, setCardList] = useState<MtgCard[]>(() => {
        const saved = loadCardList();
        return saved ?? [];
    });

    const addCard = useCallback((card: MtgCard): void => {
        setCardList((prev) => {
            const next = [...prev, card];
            saveCardList(next);
            return next;
        });
    }, []);

    const addCardList = useCallback((cards: MtgCard[]): void => {
        saveCardList(cards);
        setCardList(cards);
    }, []);

    const removeCard = useCallback((id: string): void => {
        setCardList((prev) => {
            const next = prev.filter((card) => card.id !== id);
            saveCardList(next);
            return next;
        });
    }, []);

    const clearCardList = useCallback((): void => {
        saveCardList([]);
        setCardList([]);
    }, []);

    return { cardList, addCard, addCardList, removeCard, clearCardList };
};

