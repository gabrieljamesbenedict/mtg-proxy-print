export interface CardIdentifier {
    name: string;
    set?: string;
    collector_number?: string;
    amount: number;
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

    set_name: string;
    set: string;
    collector_number: string;

    mana_cost?: string;
    oracle_text?: string;
    flavor_text?: string;
    
    power?: string;
    toughness?: string;
    loyalty?: string;


    image_uris?: {
        thumb: string;
        grid: string;
        display: string;
        png: string;
    };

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
        image_uris?: {
            thumb: string;
            grid: string;
            display: string;
            png: string;
        };
    }[];
}