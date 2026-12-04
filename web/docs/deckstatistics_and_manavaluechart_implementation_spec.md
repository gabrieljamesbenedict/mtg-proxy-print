# Implementation Spec: DeckStatistics and ManaValueChart Redesign

## Overview
Replace the placeholder, hardcoded Deck Statistics section inside `ControlBar.tsx` with a dedicated, stateless `DeckStatistics` component and a fixed, properly aggregated `ManaValueChart` component tailored for an MTG proxy and print layout web app.

## Constraints and Architecture Rules
* **Stateless evaluation:** Compute all metrics purely from the passed `cardList` and `printSettings` props. Do not persist state or track history.
* **No external UI libraries:** Use pure CSS Modules matching existing BEM-like naming (`block__element--modifier`) and the existing Recharts dependency.
* **Defend against partial `MtgCard` shapes:** Safely inspect `card.info` fields (`manaValue`, `typeLine`, `colors`, `colorIdentity`, `faces`, etc.) and card quantity (defaulting to `1` if missing).

---

## File Changes Summary
1. **Create** `web/src/utils/deckStats.ts` — Pure helper functions for deck aggregation, mana curve bucketing, type and color breakdown, and print page estimation.
2. **Replace** `web/src/components/ManaValueChart/ManaValueChart.tsx` and `ManaValueChart.module.css` — Fix the data-shape mismatch, bucket `7+`, exclude lands from the mana curve, add an interactive tooltip, and handle empty states.
3. **Create** `web/src/components/DeckStatistics/DeckStatistics.tsx` and `DeckStatistics.module.css` — New modular sidebar panel with KPI stat tiles, a print page estimate banner, a mana curve chart, a card type stacked bar, and a color distribution row.
4. **Update** `web/src/components/ControlBar/ControlBar.tsx` and clean up obsolete `.deck-statistics` / `.stats` rules in `ControlBar.module.css` — Render `DeckStatistics` with `cardList` and `printSettings`.

---

## Step 1: Create `web/src/utils/deckStats.ts`

Create a pure calculation module to derive all statistics from `cardList` and `printSettings`.

### Required Data Structures and Logic
1. **Card Quantity and Uniqueness:**
   * Resolve quantity per card entry (`card.quantity ?? card.count ?? 1`).
   * `totalCards`: sum of quantities across `cardList`.
   * `uniqueCards`: count of distinct card entries or unique card names/IDs in `cardList`.
   * `landCount`: sum of quantities where `typeLine` (or front face `typeLine`) includes `"Land"` (case-insensitive).
   * `nonLandCount`: `totalCards - landCount`.

2. **Average Mana Value (Non-Land):**
   * Compute weighted average of `manaValue` across non-land cards only (`sum(manaValue * qty) / nonLandCount`), rounded to 2 decimal places (`0.00` if `nonLandCount === 0`).

3. **Mana Curve Buckets (`ManaCurveBucket[]`):**
   * Shape: `{ label: string; manaValue: number; count: number }[]`.
   * Fixed 8 buckets: `0`, `1`, `2`, `3`, `4`, `5`, `6`, `7+`.
   * Exclude lands from the mana curve so 0-cost lands do not distort spell distribution.
   * Any non-land card with `manaValue >= 7` increments the `7+` bucket.

4. **Card Type Breakdown (`TypeBreakdownItem[]`):**
   * Shape: `{ key: string; label: string; count: number; color: string }[]`.
   * Categorize each card by primary card type in priority order:
     * `Creature` (`#2563eb`)
     * `Instant` (`#0ea5e9`)
     * `Sorcery` (`#6366f1`)
     * `Artifact` (`#64748b`)
     * `Enchantment` (`#8b5cf6`)
     * `Planeswalker` / `Battle` (`#ec4899`)
     * `Land` (`#10b981`)
     * `Other` (`#94a3b8`) — include categories with `count > 0` in the legend while keeping deterministic color mapping.

5. **Color Identity / Color Breakdown (`ColorBreakdownItem[]`):**
   * Shape: `{ code: 'W' | 'U' | 'B' | 'R' | 'G' | 'C'; label: string; count: number; bg: string; fg: string; border: string }[]`.
   * Count cards (weighted by quantity) containing each color in `colors` or `colorIdentity`, falling back to `'C'` when colorless.

6. **Print Sheet / Page Estimate (`calculatePrintSummary`):**
   * Inputs: `totalCards`, `cardList`, `printSettings`, and `paperSizeDimensions`.
   * Swap sheet width and height when `pageOrientation === "Landscape"`.
   * Compute single card footprint on sheet:
     * Base card size: `63mm x 88mm` scaled by `cardSizePercent / 100`.
     * Add `2 * bleedWidth` to width and height when `bleedEnabled === true`.
   * Compute grid capacity per page using `gapSpacing`:
     * `cols = Math.max(1, Math.floor((sheetWidthMm + gapSpacing) / (cardFootprintW + gapSpacing)))`
     * `rows = Math.max(1, Math.floor((sheetHeightMm + gapSpacing) / (cardFootprintH + gapSpacing)))`
     * `cardsPerPage = cols * rows`
   * If `mdfcHandling === "SideBySide"` and `!includeBackSheet`, double-faced cards occupy 2 slots instead of 1.
   * `frontPages = totalCards === 0 ? 0 : Math.ceil(printableCardSlots / cardsPerPage)`.
   * `totalPages = includeBackSheet ? frontPages * 2 : frontPages`.
   * Return `{ cardsPerPage, frontPages, totalPages, cols, rows }`.

---

## Step 2: Fix `ManaValueChart`

### `web/src/components/ManaValueChart/ManaValueChart.tsx`
* **Props Interface:** `ManaCurveDatum` (`{ label: string; count: number }`) and `ManaValueChartProps` (`{ data: ManaCurveDatum[]; height?: number; barColor?: string }`).
* **Chart Configuration:**
  * Replace hardcoded `0..20` X/Y domains and ticks with dynamic, clean defaults:
    * `XAxis` using `dataKey="label"`, `axisLine={false}`, `tickLine={false}`, `tick={{ fontSize: 12, fill: "#64748b" }}`, `height={22}`.
    * `YAxis` with `allowDecimals={false}`, `axisLine={false}`, `tickLine={false}`, `width={24}`, `tick={{ fontSize: 11, fill: "#94a3b8" }}`, `domain={[0, (dataMax: number) => Math.max(4, Math.ceil(dataMax * 1.15))]}`.
    * `CartesianGrid` with `vertical={false}`, `strokeDasharray="3 3"`, `stroke="#e2e8f0"`.
    * `Tooltip` with `cursor={{ fill: "rgba(37, 99, 235, 0.06)" }}` styled as a compact white popover (`border: 1px solid #e2e8f0`, `border-radius: 6px`, `font-size: 12px`) showing `<label> MV: <count> cards`.
    * `Bar` with `dataKey="count"`, `radius={[4, 4, 0, 0]}`, `fill={barColor ?? "#2563eb"}`, `maxBarSize={32}`.
* **Empty State:** If `data.every(d => d.count === 0)`, render a centered empty container at `height` showing `"Import non-land cards to view mana curve"`.

### `web/src/components/ManaValueChart/ManaValueChart.module.css`
* Remove the commented debug border and excess vertical padding so `.chart-container` only sets `width: 100%` and `min-height: 0`.

---

## Step 3: Create `DeckStatistics` Component

### `web/src/components/DeckStatistics/DeckStatistics.tsx`
Render an `aside` element with class `deck-statistics` and `aria-label="Deck statistics"` containing five sections:

1. **Header:** Title `"Deck Statistics"` and subtitle `"Live composition & print layout summary."`.
2. **Primary KPI Grid (2x2 Grid of Stat Tiles):** Replace the single blue pill box with four separate tiles using `font-variant-numeric: tabular-nums`:
   * **Total Cards:** `totalCards`
   * **Unique:** `uniqueCards`
   * **Lands / Spells:** `${landCount} / ${nonLandCount}`
   * **Avg. MV:** `avgManaValue.toFixed(2)`
3. **Print Output Banner:** A callout strip linking deck stats to the adjacent print settings:
   * Shows total pages (`1 Page` or `N Pages`), paper size and orientation, grid dimensions (`cols x rows`), cards per page, and `"Incl. Backs"` when `includeBackSheet` is enabled.
4. **Mana Curve Section:** Sub-header with `"Mana Curve (Non-Land)"` on the left and `{nonLandCount} spells` on the right, rendering `ManaValueChart` with `height={175}` and `barColor="#2563eb"`.
5. **Card Types and Colors Breakdown:**
   * **Card Types:** An `8px` tall horizontal segmented bar (`border-radius: 999px`, `overflow: hidden`) showing proportional widths for each card type present, followed by a compact 2-column legend with colored dots, type names, and counts.
   * **Color Distribution:** A horizontal row of six compact badges (`W`, `U`, `B`, `R`, `G`, `C`) with each color's card count underneath (dimmed to `opacity: 0.4` when `count === 0`).

### `web/src/components/DeckStatistics/DeckStatistics.module.css`
* **Container Card:** `1px solid #e2e8f0` border, `#ffffff` background, `12px` border radius, `1.25rem` padding, and subtle shadow (`0 1px 3px rgba(15, 23, 42, 0.05)`) without heavy outer blue glow.
* **Stat Tiles (`.stat-tile`):** `#f8fafc` background, `1px solid #e2e8f0` border, `8px` border radius, `0.625rem 0.75rem` padding, with `1.25rem` bold tabular value and `0.75rem` muted label.
* **Print Banner (`.print-summary`):** `#eff6ff` background, `1px solid #bfdbfe` border, `#1e3a8a` text, `8px` border radius, `0.5rem 0.75rem` padding, `0.8125rem` font size.
* **Mana Pip Palette (`W`, `U`, `B`, `R`, `G`, `C`):**
  * `W`: background `#fef9c3`, text `#854d0e`, border `#fde047`
  * `U`: background `#dbeafe`, text `#1e40af`, border `#93c5fd`
  * `B`: background `#e2e8f0`, text `#1e293b`, border `#94a3b8`
  * `R`: background `#fee2e2`, text `#991b1b`, border `#fca5a5`
  * `G`: background `#dcfce7`, text `#166534`, border `#86efac`
  * `C`: background `#f1f5f9`, text `#475569`, border `#cbd5e1`

---

## Step 4: Wire Into `ControlBar.tsx`
* Remove the `ManaValueChart` import in `ControlBar.tsx` and import `DeckStatistics` from `../DeckStatistics/DeckStatistics`.
* Replace the old `aside` (`deck-statistics`) block in `ControlBar.tsx` with `DeckStatistics` passing `cardList` and `printSettings`.
* Clean up unused `.deck-statistics` and `.stats` rules in `ControlBar.module.css` while keeping layout placement intact.

---

## Verification Checklist
* TypeScript compiles cleanly (`tsc --noEmit`) with zero `any` or mismatched prop types across `ControlBar`, `DeckStatistics`, and `ManaValueChart`.
* Empty deck (`cardList = []`) renders `0` values, `0 Pages`, the empty mana curve message, and dimmed `0` color pips without `NaN` or division-by-zero errors.
* Importing a 100-card Commander deck with 40 lands shows `100` Total, `40 / 60` Lands/Spells, excludes the 40 lands from the `0` MV bar on the chart, and updates page count when changing print settings.