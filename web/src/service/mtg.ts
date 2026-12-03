import type { CardImageSet, MtgCard } from "../model/MtgCard";
import type { ScryfallCard } from "../model/ScryfallCard";

const hasAnyImage = (img?: CardImageSet): boolean =>
    Boolean(img?.thumb || img?.grid || img?.display || img?.png);

export const mapToLocalModel = (...scryfallCards: ScryfallCard[]): MtgCard[] =>
    scryfallCards.map((sfCard) => {
        const images: CardImageSet[] = [];

        if (hasAnyImage(sfCard.image_uris)) {
            images.push({
                thumb: sfCard.image_uris?.thumb,
                grid: sfCard.image_uris?.grid,
                display: sfCard.image_uris?.display,
                png: sfCard.image_uris?.png,
            });
        }

        for (const face of sfCard.card_faces ?? []) {
            if (hasAnyImage(face.image_uris)) {
                images.push({
                    thumb: face.image_uris?.thumb,
                    grid: face.image_uris?.grid,
                    display: face.image_uris?.display,
                    png: face.image_uris?.png,
                });
            }
        }

        return {
            amount: 0,
            id: sfCard.id,
            name: sfCard.name,
            set: sfCard.set,
            collector_number: sfCard.collector_number,
            images,
        };
    });