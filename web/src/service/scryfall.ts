import axios from "axios"
import type { CardIdentifier } from "../model";
import type { MtgCard } from "../model";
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

    for (const chunk of chunks) {
        const identifiersWithoutAmount = chunk.map(({ amount, ...identifiers }) => identifiers);
        const response = await SCRYFALL_API.post(
            "cards/collection",
            {
                identifiers: identifiersWithoutAmount
            }
        );
        const scryfallCards = response.data.data as any[];
        // Scryfall returns a `not_found` list for identifiers it couldn't match.
        const notFoundIdentifiers = response.data.not_found as any[] ?? [];

        // Build a lookup of found identifiers (name + set + collector_number) to
        // preserve the original `amount` for each successfully read card.
        const foundKeys = new Set(
            scryfallCards.map((c) => `${c.name}|${c.set ?? ""}|${c.collector_number ?? ""}`)
        );

        for (let i = 0; i < scryfallCards.length; i++) {
            const chunkIdentifier = chunk[i];
            totalResponse.push(mapToLocalModel(scryfallCards[i], chunkIdentifier.amount));
        }

        for (const missing of notFoundIdentifiers) {
            const key = `${missing.name}|${missing.set ?? ""}|${missing.collector_number ?? ""}`;
            if (!foundKeys.has(key)) {
                const original = chunk.find(
                    (c) => c.name === missing.name
                        && (c.set ?? "") === (missing.set ?? "")
                        && (c.collector_number ?? "") === (missing.collector_number ?? "")
                );
                if (original) {
                    notFound.push(original);
                } else {
                    notFound.push({ ...missing, amount: 1 });
                }
            }
        }

        await new Promise((resolve) => setTimeout(resolve, 500)); // IMPORTANT!!! Scryfall has an API rate limit of 500ms between each request
    }

    return { cards: totalResponse, notFound };
}