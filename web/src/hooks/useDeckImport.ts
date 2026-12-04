import { useCallback } from "react";
import type { CardIdentifier, MtgCard, ToastOptions } from "../model";
import { parseCardList, getCardCollection } from "../service";

interface UseDeckImportDeps {
    addCardList: (cards: MtgCard[]) => void;
    showToast: (message: string, options?: ToastOptions) => string;
    dismissToast: (id: string) => void;
}

export const useDeckImport = (deps: UseDeckImportDeps) => {
    const { addCardList, showToast, dismissToast } = deps;

    const importDecklist = useCallback(
        async (input: string): Promise<void> => {
            const t = showToast("Importing deck...", { type: "info", persistent: true });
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
                showToast(message, { type: notFound.length > 0 ? "warning" : "success" });
            } catch (error) {
                dismissToast(t);
                showToast("Import failed", { type: "error" });
            }
        },
        [addCardList, showToast, dismissToast]
    );

    return { importDecklist };
};
