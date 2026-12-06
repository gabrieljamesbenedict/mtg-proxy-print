import { useState, useCallback } from "react";
import type { MtgCard } from "../model";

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
            const existingIndex = prev.findIndex((c) => c.id === card.id);
            const next =
                existingIndex !== -1
                    ? prev.map((c, idx) =>
                          idx === existingIndex
                              ? { ...c, amount: (c.amount ?? 1) + (card.amount ?? 1) }
                              : c
                      )
                    : [...prev, card];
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

    const updateCardAmount = useCallback((id: string, amount: number): void => {
        setCardList((prev) => {
            const found = prev.some((card) => card.id === id);
            if (!found) return prev;

            const next = prev
                .map((card) => (card.id === id ? { ...card, amount } : card))
                .filter((card) => card.amount > 0);

            saveCardList(next);
            return next;
        });
    }, []);

    const updateCardAmountByDelta = useCallback((id: string, delta: number): void => {
        setCardList((prev) => {
            const found = prev.find((card) => card.id === id);
            if (!found) return prev;

            const nextAmount = Math.max(1, (found.amount ?? 1) + delta);
            const next = prev
                .map((card) => (card.id === id ? { ...card, amount: nextAmount } : card))
                .filter((card) => card.amount > 0);

            saveCardList(next);
            return next;
        });
    }, []);

    const clearCardList = useCallback((): void => {
        saveCardList([]);
        setCardList([]);
    }, []);

    const replaceCardPrinting = useCallback((oldCardId: string, newCard: MtgCard): void => {
        setCardList((prev) => {
            const oldCard = prev.find((c) => c.id === oldCardId);
            if (!oldCard || oldCardId === newCard.id) return prev;

            const amount = oldCard.amount ?? 1;
            const hasNewCard = prev.some((c) => c.id === newCard.id);

            const next = hasNewCard
                ? prev
                      .filter((c) => c.id !== oldCardId)
                      .map((c) =>
                          c.id === newCard.id ? { ...c, amount: (c.amount ?? 1) + amount } : c
                      )
                : prev.map((c) => (c.id === oldCardId ? { ...newCard, amount } : c));

            saveCardList(next);
            return next;
        });
    }, []);

    return {
        cardList,
        addCard,
        addCardList,
        removeCard,
        updateCardAmount,
        updateCardAmountByDelta,
        clearCardList,
        replaceCardPrinting,
    };
};

