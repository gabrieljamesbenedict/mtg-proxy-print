# Implementation Plans

The app already has real pieces — a decklist parser, a Scryfall service, a card mapper, and a card display. They just aren't wired together yet. ControlBar is a UI shell with no outputs.

Here is the plan to make it functional, in order.

---

## 1. Define the PrintSettings model

`PrintSettings.ts` is an empty interface right now. Fill it with every setting ControlBar already tracks as loose `useState` hooks: paper type, orientation, DPI, units, card size, gap, bleed, cut guides, back sheet, MDFC handling, etc. Add a `defaultPrintSettings()` export.

**Why:** Gives ControlBar a typed contract instead of 17 ad-hoc state variables.

**File:** `web/src/model/PrintSettings.ts`

---

## 2. Wire ControlBar outputs

Add callback props to ControlBar: `onImport`, `onExport`, and `onSettingsChange`. Wire the Import Deck, Add Card, and Export to PDF buttons so they actually call something. Replace `as unknown as` type casts with proper handling.

Update `App.tsx` to implement these callbacks and pass them down.

**Why:** ControlBar stops being a dead-end and becomes the command center.

**Files:** `web/src/components/ControlBar/ControlBar.tsx`, `web/src/App.tsx`

---

## 3. Connect the Import flow

Implement `onImport` end-to-end in App.tsx:
1. Take the raw textarea string
2. Run it through `parseCardList()` from `service/parser.ts`
3. Fetch cards via `getCardCollection()` from `service/scryfall.ts`
4. Set `cardList` so both ControlBar stats and CardDisplay images update
5. Show feedback: imported count, errors, empty state when nothing is imported

**Why:** Pasting a decklist and clicking Import should actually populate the app.

**File:** `web/src/App.tsx`

---

## 4. Fix statistics and CardDisplay

CardDisplay already renders `ScryfallCard[]` images — once cardList is populated from step 3, the grid works automatically.

Fix ControlBar's stats: "Unique cards" currently duplicates "Total cards." Make it dedupe. The charts are hard-coded gradients; drive them from real card data (color identity, types).

**Why:** The numbers and grid should reflect real imported data.

**Files:** `web/src/components/CardDisplay/CardDisplay.tsx`, `web/src/components/ControlBar/ControlBar.tsx`

---

## 5. Stub Export

Wire "Export to PDF" to `onExport`. Start with `console.log` of the settings and cardList to verify the payload. Real PDF generation can come later.

**Why:** Export needs a destination before it can produce anything.

**File:** `web/src/App.tsx`

---

## 6. Polish

- Fix gap-spacing hint to respect the selected unit (`mm`/`in`/`px`)
- Clean up dead state (`mdfcHandling`, `reverseBackOrder`)
- Add validation bounds and empty states

**Files:** `web/src/components/ControlBar/ControlBar.tsx`

---

## Suggested first commit

Start with steps 1 and 2: define `PrintSettings`, add the callback props to ControlBar, and implement them in App.tsx using the existing parser, scryfall, and mtg services.
