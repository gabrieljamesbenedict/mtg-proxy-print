import axios from "axios"
import type { CardIdentifier } from "../model/ScryfallCard";

const SCRYFALL_ENDPOINT = "https://api.scryfall.com"

const SCRYFALL_API = axios.create({
    baseURL: SCRYFALL_ENDPOINT
});

export const getCardByName = async (cardName: string) => {
    const response = await SCRYFALL_API.get(
        "cards/named",
        {
            params: {
                exact: cardName
            }
        }
    );
    return response.data
}

export const getCardCollection = async (identifierList: CardIdentifier[]) => {
    const chunks: CardIdentifier[][] = [];
    for (let i = 0; i < identifierList.length; i += 75) {
        chunks.push(identifierList.slice(i, i + 75));
    }
    const totalResponse = []
    for (const chunk of chunks) {
        const response = await SCRYFALL_API.post(
            "cards/collection",
            {
                identifiers: chunk
            }
        );
        totalResponse.push(...response.data.data);
        await new Promise((resolve) => setTimeout(resolve, 500)); // IMPORTANT!!! Scryfall has an API rate limit of 500ms between each request
    }
    return totalResponse;
}