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
    images: CardImageSet[];
}