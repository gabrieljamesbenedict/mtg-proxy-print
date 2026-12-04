import type { ScryfallCard } from "./ScryfallCard";

export interface CardImageSet {
    thumb?: string;
    grid?: string;
    display?: string;
    png?: string;
}

export interface CardFace {
    name: string;
    mana_cost?: string;
    type_line?: string;
    oracle_text?: string;
    power?: string;
    toughness?: string;
    loyalty?: string;
    image_uris?: CardImageSet;
}

export interface CardInfo {
    manaValue: number;
    typeLine: string;
    oracleText?: string;
    colorIdentity: string[];
    colors: string[];
    manaCost?: string;
    power?: string;
    toughness?: string;
    loyalty?: string;
    artist?: string;
    rarity?: string;
    setName?: string;
}

export interface MtgCard {
    id: string;
    name: string;
    set: string;
    collector_number: string;
    amount: number;
    images: CardImageSet[];
    info?: CardInfo;
    faces?: CardFace[];
}

const buildCardInfo = (scryfallCard: ScryfallCard): CardInfo => {
    const face = scryfallCard.card_faces?.[0];

    return {
        manaValue: scryfallCard.cmc,
        typeLine: scryfallCard.type_line,
        oracleText: scryfallCard.oracle_text ?? face?.oracle_text,
        colorIdentity: scryfallCard.color_identity,
        colors: scryfallCard.colors,
        manaCost: scryfallCard.mana_cost ?? face?.mana_cost,
        power: scryfallCard.power ?? face?.power,
        toughness: scryfallCard.toughness ?? face?.toughness,
        loyalty: scryfallCard.loyalty ?? face?.loyalty,
        artist: scryfallCard.artist ?? face?.artist,
        rarity: scryfallCard.rarity,
        setName: scryfallCard.set_name,
    };
};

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
        info: buildCardInfo(scryfallCard),
        faces: (scryfallCard.card_faces ?? []).map((face) => ({
            name: face.name,
            mana_cost: face.mana_cost,
            type_line: face.type_line,
            oracle_text: face.oracle_text,
            power: face.power,
            toughness: face.toughness,
            loyalty: face.loyalty,
            image_uris: face.image_uris,
        })),
    };
};