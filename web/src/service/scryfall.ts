import axios from "axios"
import type { CardIdentifier, MtgCard, ScryfallCard } from "../model";
import { mapToLocalModel } from "../model";

const SCRYFALL_ENDPOINT = "https://api.scryfall.com"

const SCRYFALL_API = axios.create({
    baseURL: SCRYFALL_ENDPOINT
});

export const getCardByName = async (cardName: string): Promise<MtgCard> => {
    const response = await SCRYFALL_API.get(
        "cards/named",
        {
            params: {
                exact: cardName
            }
        }
    );
    return mapToLocalModel(response.data, 1);
}

export interface CardReadResult {
    cards: MtgCard[];
    notFound: CardIdentifier[];
}

export const getCardCollection = async (identifierList: CardIdentifier[]): Promise<CardReadResult> => {
    const chunks: CardIdentifier[][] = [];
    for (let i = 0; i < identifierList.length; i += 75) {
        chunks.push(identifierList.slice(i, i + 75));
    }
    const totalResponse: MtgCard[] = [];
    const notFound: CardIdentifier[] = [];

    const normalizeFront = (name: string): string =>
        name.split(/\/\/|\//)[0].trim().toLowerCase();

    const namesMatch = (inputName: string, card: ScryfallCard): boolean => {
        const inputLower = inputName.trim().toLowerCase();
        const cardLower = card.name.toLowerCase();
        if (inputLower === cardLower) return true;

        const cardFront = normalizeFront(card.name);
        if (inputLower === cardFront) return true;

        return normalizeFront(inputName) === cardFront;
    };

    for (let c = 0; c < chunks.length; c++) {
        const chunk = chunks[c];
        const identifiersWithoutAmount = chunk.map(({ amount, name, ...identifiers }) => ({
            ...identifiers,
            name: name.split(/\/\/|\//)[0].trim(),
        }));
        const response = await SCRYFALL_API.post(
            "cards/collection",
            {
                identifiers: identifiersWithoutAmount
            }
        );
        const scryfallCards = (response.data.data as ScryfallCard[]) ?? [];
        const remainingChunk = [...chunk];

        const consumeMatch = (card: ScryfallCard): CardIdentifier | undefined => {
            const cardSetLower = card.set.toLowerCase();
            const cardCnLower = card.collector_number.toLowerCase();

            let idx = remainingChunk.findIndex(
                (item) =>
                    Boolean(item.set && item.collector_number) &&
                    item.set!.toLowerCase() === cardSetLower &&
                    item.collector_number!.toLowerCase() === cardCnLower
            );

            if (idx === -1) {
                idx = remainingChunk.findIndex(
                    (item) =>
                        Boolean(item.set && item.name) &&
                        item.set!.toLowerCase() === cardSetLower &&
                        namesMatch(item.name!, card)
                );
            }

            if (idx === -1) {
                idx = remainingChunk.findIndex(
                    (item) =>
                        Boolean(item.name) &&
                        namesMatch(item.name!, card)
                );
            }

            if (idx !== -1) {
                return remainingChunk.splice(idx, 1)[0];
            }
            return undefined;
        };

        for (const card of scryfallCards) {
            const matchedIdentifier = consumeMatch(card);
            totalResponse.push(mapToLocalModel(card, matchedIdentifier?.amount ?? 1));
        }

        notFound.push(...remainingChunk);

        if (c < chunks.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 500));
        }
    }

    return { cards: totalResponse, notFound };
};

export type CardSearchSort = "name" | "cmc" | "type" | "rarity" | "released" | "edhrec";
export type CardSearchDirection = "asc" | "desc";
export type ManaValueOperator = "lte" | "gte" | "eq";

export interface ManaValueFilter {
    operator: ManaValueOperator;
    value: number | null;
}

export interface CardSearchParams {
    query: string;
    colors: string[];
    type: string;
    manaValue: ManaValueFilter;
    sortBy: CardSearchSort;
    sortDir: CardSearchDirection;
    page?: number;
    signal?: AbortSignal;
}

export interface CardSearchResult {
    cards: MtgCard[];
    totalCards: number;
    hasMore: boolean;
}

export const buildScryfallQuery = (
    params: Pick<CardSearchParams, "query" | "colors" | "type" | "manaValue">
): string => {
    const parts: string[] = [];
    const trimmedQuery = params.query.trim();
    if (trimmedQuery) {
        parts.push(trimmedQuery);
    }

    if (params.type) {
        parts.push(`t:${params.type.toLowerCase()}`);
    }

    if (params.colors.length > 0) {
        if (params.colors.includes("C")) {
            parts.push("c:c");
        } else {
            parts.push(`c>=${params.colors.map((c) => c.toLowerCase()).join("")}`);
        }
    }

    if (params.manaValue.value !== null) {
        const opMap: Record<ManaValueOperator, string> = {
            lte: "<=",
            gte: ">=",
            eq: "=",
        };
        parts.push(`mv${opMap[params.manaValue.operator]}${params.manaValue.value}`);
    }

    return parts.join(" ");
};

export const sortSearchCards = (
    cards: MtgCard[],
    sortBy: CardSearchSort,
    sortDir: CardSearchDirection
): MtgCard[] => {
    const dir = sortDir === "asc" ? 1 : -1;
    const copy = [...cards];

    if (sortBy === "type") {
        return copy.sort((a, b) => {
            const typeCmp = (a.info?.typeLine ?? "").localeCompare(b.info?.typeLine ?? "");
            if (typeCmp !== 0) return typeCmp * dir;
            return a.name.localeCompare(b.name) * dir;
        });
    }

    if (sortBy === "name") {
        return copy.sort((a, b) => a.name.localeCompare(b.name) * dir);
    }

    if (sortBy === "cmc") {
        return copy.sort((a, b) => ((a.info?.manaValue ?? 0) - (b.info?.manaValue ?? 0)) * dir);
    }

    if (sortBy === "edhrec") {
        return copy.sort((a, b) => {
            const rankA = a.info?.edhrecRank;
            const rankB = b.info?.edhrecRank;
            if (rankA === undefined && rankB === undefined) return 0;
            if (rankA === undefined) return 1;
            if (rankB === undefined) return -1;
            return (rankA - rankB) * dir;
        });
    }

    return copy;
};

export const searchCards = async (params: CardSearchParams): Promise<CardSearchResult> => {
    const q = buildScryfallQuery(params);
    if (!q) {
        return { cards: [], totalCards: 0, hasMore: false };
    }

    const order = params.sortBy === "type" ? "name" : params.sortBy;
    const dir = params.sortBy === "type" ? "asc" : params.sortDir;

    try {
        const response = await SCRYFALL_API.get("cards/search", {
            params: {
                q,
                order,
                dir,
                page: params.page ?? 1,
            },
            signal: params.signal,
        });

        const scryfallCards = (response.data.data as ScryfallCard[]) ?? [];
        let cards = scryfallCards.map((card) => mapToLocalModel(card, 1));

        if (params.sortBy === "type") {
            cards = sortSearchCards(cards, "type", params.sortDir);
        }

        return {
            cards,
            totalCards: response.data.total_cards ?? cards.length,
            hasMore: Boolean(response.data.has_more),
        };
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
            return { cards: [], totalCards: 0, hasMore: false };
        }
        throw error;
    }
};

export type PrintingSort = "released" | "set" | "rarity" | "artist";

export interface PrintingSearchParams {
    cardName: string;
    setQuery?: string;
    rarity?: string;
    frame?: string;
    borderColor?: string;
    fullArtOnly?: boolean;
    sortBy: PrintingSort;
    sortDir: CardSearchDirection;
    page?: number;
    signal?: AbortSignal;
}

export const buildPrintingsQuery = (
    params: Pick<
        PrintingSearchParams,
        "cardName" | "setQuery" | "rarity" | "frame" | "borderColor" | "fullArtOnly"
    >
): string => {
    const trimmedName = params.cardName.trim();
    if (!trimmedName) return "";

    const escapedName = trimmedName.replace(/"/g, '\\"');
    const parts: string[] = [`!"${escapedName}"`];

    if (params.setQuery?.trim()) {
        parts.push(`s:${params.setQuery.trim().toLowerCase()}`);
    }

    if (params.rarity) {
        parts.push(`r:${params.rarity.toLowerCase()}`);
    }

    if (params.borderColor) {
        parts.push(`border:${params.borderColor.toLowerCase()}`);
    }

    if (params.frame) {
        parts.push(`frame:${params.frame.toLowerCase()}`);
    }

    if (params.fullArtOnly) {
        parts.push("is:fullart");
    }

    return parts.join(" ");
};

export const searchCardPrintings = async (
    params: PrintingSearchParams
): Promise<CardSearchResult> => {
    const q = buildPrintingsQuery(params);
    if (!q) {
        return { cards: [], totalCards: 0, hasMore: false };
    }

    try {
        const response = await SCRYFALL_API.get("cards/search", {
            params: {
                q,
                unique: "prints",
                order: params.sortBy,
                dir: params.sortDir,
                page: params.page ?? 1,
            },
            signal: params.signal,
        });

        const scryfallCards = (response.data.data as ScryfallCard[]) ?? [];
        const cards = scryfallCards.map((card) => mapToLocalModel(card, 1));

        return {
            cards,
            totalCards: response.data.total_cards ?? cards.length,
            hasMore: Boolean(response.data.has_more),
        };
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
            return { cards: [], totalCards: 0, hasMore: false };
        }
        throw error;
    }
};