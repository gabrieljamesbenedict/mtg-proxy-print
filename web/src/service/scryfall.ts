import axios from "axios"
import type { CardIdentifier } from "../model/ScryfallCard";
import type { MtgCard } from "../model/MtgCard";
import { mapToLocalModel } from "../model/MtgCard";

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

export const getCardCollection = async (identifierList: CardIdentifier[]): Promise<MtgCard[]> => {
    const chunks: CardIdentifier[][] = [];
    for (let i = 0; i < identifierList.length; i += 75) {
        chunks.push(identifierList.slice(i, i + 75));
    }
    const totalResponse: MtgCard[] = []
    for (const chunk of chunks) {
        const response = await SCRYFALL_API.post(
            "cards/collection",
            {
                identifiers: chunk.map(({ amount, ...identifiers }) => identifiers)
            }
        );
        const scryfallCards = response.data.data as any[];
        for (let i = 0; i < scryfallCards.length; i++) {
            totalResponse.push(mapToLocalModel(scryfallCards[i], chunk[i].amount));
        }
        await new Promise((resolve) => setTimeout(resolve, 500)); // IMPORTANT!!! Scryfall has an API rate limit of 500ms between each request
    }
    return totalResponse;
}