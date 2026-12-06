import type { ScryfallCard, ScryfallImageUris } from "./ScryfallCard";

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
    flavor_text?: string;
    power?: string;
    toughness?: string;
    loyalty?: string;
    image_uris?: CardImageSet;
}

export interface CardInfo {
    manaValue: number;
    typeLine: string;
    oracleText?: string;
    flavorText?: string;
    colorIdentity: string[];
    colors: string[];
    manaCost?: string;
    power?: string;
    toughness?: string;
    loyalty?: string;
    artist?: string;
    rarity?: string;
    setName?: string;
    releasedAt?: string;
    edhrecRank?: number;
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
        flavorText: scryfallCard.flavor_text ?? face?.flavor_text,
        colorIdentity: scryfallCard.color_identity,
        colors: scryfallCard.colors,
        manaCost: scryfallCard.mana_cost ?? face?.mana_cost,
        power: scryfallCard.power ?? face?.power,
        toughness: scryfallCard.toughness ?? face?.toughness,
        loyalty: scryfallCard.loyalty ?? face?.loyalty,
        artist: scryfallCard.artist ?? face?.artist,
        rarity: scryfallCard.rarity,
        setName: scryfallCard.set_name,
        releasedAt: scryfallCard.released_at,
        edhrecRank: scryfallCard.edhrec_rank,
    };
};

const normalizeImageSet = (img?: ScryfallImageUris): CardImageSet | undefined => {
    if (!img) return undefined;

    const thumb = img.small ?? img.thumb;
    const grid = img.normal ?? img.grid;
    const display = img.large ?? img.display;
    const png = img.png;

    if (!thumb && !grid && !display && !png) {
        return undefined;
    }

    return { thumb, grid, display, png };
};

export const mapToLocalModel = (scryfallCard: ScryfallCard, amount: number): MtgCard => {
    const images: CardImageSet[] = [];

    const mainImage = normalizeImageSet(scryfallCard.image_uris);
    if (mainImage) {
        images.push(mainImage);
    }

    for (const face of scryfallCard.card_faces ?? []) {
        const faceImage = normalizeImageSet(face.image_uris);
        if (faceImage) {
            images.push(faceImage);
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
            flavor_text: face.flavor_text,
            power: face.power,
            toughness: face.toughness,
            loyalty: face.loyalty,
            image_uris: normalizeImageSet(face.image_uris),
        })),
    };
};