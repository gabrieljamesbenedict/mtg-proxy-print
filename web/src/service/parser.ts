import type { CardIdentifier } from "../model";
import { setCodes } from "./setCodes";

const AMOUNT_PREFIX = /^(?:\d+x?|\d+)\s+/i;
const COLLECTOR_NUM = /(?:^|\s)#?(\d+[A-Za-z★]*)\s*$/;
const PLST_COLLECTOR_NUM = /(?:^|\s)#?([A-Za-z0-9]{2,5}-\d+[A-Za-z0-9★]*)\s*$/;
const FINISH_MARKER = /\s*\*([A-Za-z0-9]+)\*\s*/;
const SET_BRACKETS = /\s*\[([^\]]+)\]\s*$/;
const SET_PARENS = /\s*\(([^)]+)\)\s*/;
const SET_PLAIN = /\s+([A-Za-z0-9]{2,5})\s*$/;
const SECTION_HEADERS = new Set([
    "commander",
    "deck",
    "mainboard",
    "maindeck",
    "sideboard",
    "maybeboard",
    "companion",
    "about",
]);

export const parseCardList = (cardList: string): CardIdentifier[] => {
    const cardIdentifierList: CardIdentifier[] = [];
    const rawCardInputs: string[] = cardList.trim().split("\n");

    for (const rawInput of rawCardInputs) {
        const line = rawInput.trim();
        if (!line || line.startsWith("//") || line.startsWith("#")) continue;
        if (SECTION_HEADERS.has(line.replace(/:$/, "").toLowerCase())) continue;

        let rest = line;
        let amount = 1;
        let setCode: string | undefined;
        let collectorNumber: string | undefined;

        const amountMatch = rest.match(AMOUNT_PREFIX);
        if (amountMatch) {
            amount = parseInt(amountMatch[0].replace(/x$/i, "").trim(), 10);
            rest = rest.slice(amountMatch[0].length);
        }

        let changed = true;
        while (changed && rest.trim()) {
            changed = false;
            const trimmed = rest.trimEnd();

            const finishMatch = trimmed.match(FINISH_MARKER);
            if (finishMatch && finishMatch.index !== undefined) {
                const before = trimmed.slice(0, finishMatch.index).trimEnd();
                if (before) {
                    rest = before
                        .concat(" ")
                        .concat(trimmed.slice(finishMatch.index + finishMatch[0].length).trimStart())
                        .trimEnd();
                    changed = true;
                    continue;
                }
            }

            if (setCode === "plst" && !collectorNumber) {
                const plstCnMatch = trimmed.match(PLST_COLLECTOR_NUM);
                if (plstCnMatch) {
                    const before = trimmed.slice(0, plstCnMatch.index).trimEnd();
                    if (before) {
                        collectorNumber = plstCnMatch[1];
                        rest = before;
                        changed = true;
                        continue;
                    }
                }
            }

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

            const parenMatch = trimmed.match(SET_PARENS);
            if (parenMatch && parenMatch.index !== undefined) {
                const candidate = parenMatch[1].toLowerCase();
                if (setCodes.has(candidate)) {
                    setCode = candidate;
                    const before = trimmed.slice(0, parenMatch.index).trimEnd();
                    const after = trimmed.slice(parenMatch.index + parenMatch[0].length).trimStart();
                    rest = before && after ? `${before} ${after}` : (before || after);
                    changed = true;
                    continue;
                }
            }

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