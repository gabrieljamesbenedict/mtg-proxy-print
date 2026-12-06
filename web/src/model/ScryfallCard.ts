export interface CardIdentifier {
    name: string;
    set?: string;
    collector_number?: string;
    amount: number;
}

export interface ScryfallImageUris {
    small?: string;
    normal?: string;
    large?: string;
    png?: string;
    art_crop?: string;
    border_crop?: string;
    thumb?: string;
    grid?: string;
    display?: string;
}

export interface ScryfallCard {
    id: string;
    name: string;
    cmc: number;
    type_line: string;
    rarity: string;
    color_identity: string[];
    colors: string[];
    artist?: string;
    edhrec_rank?: number;
    released_at?: string;
    frame?: string;
    border_color?: string;

    set_name: string;
    set: string;
    collector_number: string;

    mana_cost?: string;
    oracle_text?: string;
    flavor_text?: string;
    
    power?: string;
    toughness?: string;
    loyalty?: string;


    image_uris?: ScryfallImageUris;

    card_faces?: {
        name: string;
        mana_cost: string;
        type_line: string;
        oracle_text?: string;
        flavor_text?: string;
        power?: string;
        toughness?: string;
        loyalty?: string;
        artist?: string;
        image_uris?: ScryfallImageUris;
    }[];
}