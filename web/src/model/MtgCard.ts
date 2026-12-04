import type { ScryfallCard } from "./ScryfallCard";

export interface CardImageSet {
    thumb?: string;
    grid?: string;
    display?: string;
    png?: string;
}

export interface MtgCard {
    id: string;
    name: string;
    set: string;
    collector_number: string;
    amount: number;
    images: CardImageSet[];
}

export const mapToLocalModel = (scryfallCard: ScryfallCard, amount: number): MtgCard => {
    const hasAnyImage = (img?: CardImageSet): boolean =>
        Boolean(img?.thumb || img?.grid || img?.display || img?.png);

    const images: CardImageSet[] = [];

    if (hasAnyImage(scryfallCard.image_uris)) {
        images.push({
            thumb: scryfallCard.image_uris?.thumb,
            grid: scryfallCard.image_uris?.grid,
            display: scryfallCard.image_uris?.display,
            png: scryfallCard.image_uris?.png,
        });
    }

    for (const face of scryfallCard.card_faces ?? []) {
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
        id: scryfallCard.id,
        name: scryfallCard.name,
        set: scryfallCard.set,
        collector_number: scryfallCard.collector_number,
        amount,
        images,
    };
};