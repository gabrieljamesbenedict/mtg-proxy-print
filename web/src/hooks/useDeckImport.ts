import { useCallback } from "react";
import { useToast } from "../components/Toast/useToast";
import { useCardList } from "./useCardList";
import { parseCardList, getCardCollection } from "../service";
import type { CardIdentifier, MtgCard } from "../model";

export const useDeckImport = () => {
    const { showToast, dismissToast } = useToast();
    const { addCardList } = useCardList();

    const importDecklist = useCallback(
        async (input: string): Promise<void> => {
            const t = showToast("Importing deck...", "info", true);
            try {
                const identifiers = parseCardList(input);
                const result = await getCardCollection(identifiers);
                const cards: MtgCard[] = result.cards ?? [];
                const notFound: CardIdentifier[] = result.notFound ?? [];
                addCardList(cards);
                dismissToast(t);

                const notFoundNames = notFound.map((c) => c.name).join(", ");
                let message = `Import completed: ${cards.length} card${cards.length !== 1 ? "s" : ""}`;
                if (notFound.length > 0) {
                    message += ` — ${notFound.length} card${notFound.length !== 1 ? "s" : ""} not found: ${notFoundNames}`;
                }
                showToast(notFound.length > 0 ? message : `Import completed: ${cards.length} cards`, notFound.length > 0 ? "warning" : "success");
            } catch (error) {
                dismissToast(t);
                showToast("Import failed", "error");
            }
        },
        [addCardList, showToast, dismissToast]
    );

    return { importDecklist };
};
