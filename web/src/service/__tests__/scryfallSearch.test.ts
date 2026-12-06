import { describe, expect, it } from "vitest";
import { mapToLocalModel, type MtgCard, type ScryfallCard } from "../../model";
import { buildPrintingsQuery, buildScryfallQuery, sortSearchCards } from "../scryfall";

describe("buildScryfallQuery", () => {
    it("returns empty string when all criteria are empty", () => {
        expect(
            buildScryfallQuery({
                query: "   ",
                colors: [],
                type: "",
                manaValue: { operator: "eq", value: null },
            })
        ).toBe("");
    });

    it("builds query with card name only", () => {
        expect(
            buildScryfallQuery({
                query: "  Lightning Bolt ",
                colors: [],
                type: "",
                manaValue: { operator: "eq", value: null },
            })
        ).toBe("Lightning Bolt");
    });

    it("builds query with type, colors, and exact mana value", () => {
        expect(
            buildScryfallQuery({
                query: "dragon",
                colors: ["R", "G"],
                type: "Creature",
                manaValue: { operator: "eq", value: 5 },
            })
        ).toBe("dragon t:creature c>=rg mv=5");
    });

    it("handles colorless and at-least / at-most mana value", () => {
        expect(
            buildScryfallQuery({
                query: "",
                colors: ["C"],
                type: "Artifact",
                manaValue: { operator: "gte", value: 6 },
            })
        ).toBe("t:artifact c:c mv>=6");

        expect(
            buildScryfallQuery({
                query: "",
                colors: [],
                type: "",
                manaValue: { operator: "lte", value: 2 },
            })
        ).toBe("mv<=2");
    });
});

describe("sortSearchCards", () => {
    const makeCard = (name: string, typeLine: string, manaValue = 1): MtgCard => ({
        id: name.toLowerCase(),
        name,
        set: "lea",
        collector_number: "1",
        amount: 1,
        images: [],
        info: {
            manaValue,
            typeLine,
            colorIdentity: [],
            colors: [],
        },
    });

    it("sorts by type ascending and tie-breaks by name", () => {
        const cards = [
            makeCard("Wrath of God", "Sorcery"),
            makeCard("Counterspell", "Instant"),
            makeCard("Brainstorm", "Instant"),
            makeCard("Llanowar Elves", "Creature — Elf Druid"),
        ];

        const sorted = sortSearchCards(cards, "type", "asc").map((c) => c.name);
        expect(sorted).toEqual([
            "Llanowar Elves",
            "Brainstorm",
            "Counterspell",
            "Wrath of God",
        ]);
    });

    it("sorts by type descending", () => {
        const cards = [
            makeCard("Llanowar Elves", "Creature — Elf Druid"),
            makeCard("Wrath of God", "Sorcery"),
        ];

        const sorted = sortSearchCards(cards, "type", "desc").map((c) => c.name);
        expect(sorted).toEqual(["Wrath of God", "Llanowar Elves"]);
    });

    it("sorts by edhrec rank asc/desc with undefined ranks last", () => {
        const withRank = (name: string, edhrecRank?: number): MtgCard => ({
            ...makeCard(name, "Artifact"),
            info: {
                manaValue: 1,
                typeLine: "Artifact",
                colorIdentity: [],
                colors: [],
                edhrecRank,
            },
        });

        const cards = [
            withRank("Unranked Card", undefined),
            withRank("Arcane Signet", 2),
            withRank("Sol Ring", 1),
        ];

        expect(sortSearchCards(cards, "edhrec", "asc").map((c) => c.name)).toEqual([
            "Sol Ring",
            "Arcane Signet",
            "Unranked Card",
        ]);
        expect(sortSearchCards(cards, "edhrec", "desc").map((c) => c.name)).toEqual([
            "Arcane Signet",
            "Sol Ring",
            "Unranked Card",
        ]);
    });
});

describe("mapToLocalModel image_uris mapping", () => {
    it("maps Scryfall small/normal/large/png URIs to thumb/grid/display/png", () => {
        const scryfallCard: ScryfallCard = {
            id: "abc-123",
            name: "Lightning Bolt",
            cmc: 1,
            type_line: "Instant",
            rarity: "common",
            color_identity: ["R"],
            colors: ["R"],
            set_name: "Alpha",
            set: "lea",
            collector_number: "161",
            edhrec_rank: 42,
            released_at: "1993-08-05",
            flavor_text: "The sparkmages shrieked...",
            image_uris: {
                small: "https://example.com/small.jpg",
                normal: "https://example.com/normal.jpg",
                large: "https://example.com/large.jpg",
                png: "https://example.com/card.png",
            },
        };

        const mapped = mapToLocalModel(scryfallCard, 1);
        expect(mapped.info?.edhrecRank).toBe(42);
        expect(mapped.info?.releasedAt).toBe("1993-08-05");
        expect(mapped.info?.flavorText).toBe("The sparkmages shrieked...");
        expect(mapped.images).toEqual([
            {
                thumb: "https://example.com/small.jpg",
                grid: "https://example.com/normal.jpg",
                display: "https://example.com/large.jpg",
                png: "https://example.com/card.png",
            },
        ]);
    });
});

describe("buildPrintingsQuery", () => {
    it("returns empty string when cardName is empty", () => {
        expect(buildPrintingsQuery({ cardName: "  " })).toBe("");
    });

    it("builds exact card name query with printing filters", () => {
        expect(
            buildPrintingsQuery({
                cardName: "Lightning Bolt",
                setQuery: "STA",
                rarity: "rare",
                borderColor: "borderless",
                frame: "2015",
                fullArtOnly: true,
            })
        ).toBe('!"Lightning Bolt" s:sta r:rare border:borderless frame:2015 is:fullart');
    });
});
