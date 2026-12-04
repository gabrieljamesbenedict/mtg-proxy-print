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