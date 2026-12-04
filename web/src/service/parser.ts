import type { CardIdentifier } from "../model/ScryfallCard";
import { setCodes } from "./setCodes";

const AMOUNT_PREFIX = /^(?:\d+x?|\d+)\s+/i;
const COLLECTOR_NUM = /(?:^|\s)#?(\d+)\s*$/;
const SET_BRACKETS = /\s*\[([^\]]+)\]\s*$/;
const SET_PARENS = /\s*\(([^)]+)\)\s*/;
const SET_PLAIN = /\s+([A-Za-z0-9]{2,4})\s*$/;

export const parseCardList = (cardList: string): CardIdentifier[] => {
    const cardIdentifierList: CardIdentifier[] = [];
    const rawCardInputs: string[] = cardList.trim().split("\n");

    for (const rawInput of rawCardInputs) {
        const line = rawInput.trim();
        if (!line) continue;

        let rest = line;
        let amount = 1;
        let setCode: string | undefined;
        let collectorNumber: string | undefined;

        // Parse leading amount (e.g. "4x " or "4 ")
        const amountMatch = rest.match(AMOUNT_PREFIX);
        if (amountMatch) {
            amount = parseInt(amountMatch[0].replace(/x$/i, "").trim(), 10);
            rest = rest.slice(amountMatch[0].length);
        }

        // Strip trailing set codes and collector numbers from the end.
        // Loop because stripping one may reveal another (e.g. "Card [SET] 123"
        // or "Card 123 [SET]").
        let changed = true;
        while (changed && rest.trim()) {
            changed = false;
            const trimmed = rest.trimEnd();

            // Trailing collector number: "#123" or " 123"
            const cnMatch = trimmed.match(COLLECTOR_NUM);
            if (cnMatch) {
                const before = trimmed.slice(0, cnMatch.index).trimEnd();
                if (before) {
                    collectorNumber = cnMatch[1];
                    rest = before;
                    changed = true;
                    continue;
                }
            }

            // Trailing bracketed set code: "[M21]"
            const bracketMatch = trimmed.match(SET_BRACKETS);
            if (bracketMatch) {
                const candidate = bracketMatch[1].toLowerCase();
                if (setCodes.has(candidate)) {
                    setCode = candidate;
                    rest = trimmed.slice(0, bracketMatch.index).trimEnd();
                    changed = true;
                    continue;
                }
            }

            // Parenthesized set code: "(M21)" — can appear anywhere, e.g.
            // "Trazyn the Infinite (40K) 65"
            const parenMatch = trimmed.match(SET_PARENS);
            if (parenMatch && parenMatch.index !== undefined) {
                const candidate = parenMatch[1].toLowerCase();
                if (setCodes.has(candidate)) {
                    setCode = candidate;
                    rest = trimmed
                        .slice(0, parenMatch.index)
                        .concat(trimmed.slice(parenMatch.index + parenMatch[0].length))
                        .trimEnd();
                    changed = true;
                    continue;
                }
            }

            // Trailing plain set code: " M21" (validated against known set codes)
            const plainMatch = trimmed.match(SET_PLAIN);
            if (plainMatch) {
                const candidate = plainMatch[1].toLowerCase();
                if (setCodes.has(candidate)) {
                    setCode = candidate;
                    rest = trimmed.slice(0, plainMatch.index).trimEnd();
                    changed = true;
                    continue;
                }
            }
        }

        const name = rest.trim();
        if (!name) continue;

        cardIdentifierList.push({
            amount,
            name,
            ...(setCode ? { set: setCode } : {}),
            ...(collectorNumber ? { collector_number: collectorNumber } : {}),
        });
    }

    return cardIdentifierList;
};
