# ControlBar Feature Suggestions

This document lists feature suggestions for the ControlBar component, assessed from two perspectives: a professional UI/UX designer and an MTG fan with moderate tech literacy.

Each feature follows this format:
- **Why this is good**
- **How this is good**
- **An alternative I can explore**

---

## Professional UI/UX Designer

### 1. Deck Name Input & Save
- Why this is good: Users need to identify and store decks.
- How this is good: Add a name field and save button using localStorage.
- An alternative I can explore: Auto-save on every change.

### 2. Global Search & Filter
- Why this is good: Long decks are hard to navigate.
- How this is good: Filter cards by name, color, or set in real time.
- An alternative I can explore: Filter by card type or rarity.

### 3. Sort Controls
- Why this is good: Ordering helps users review the deck logically.
- How this is good: Toggle sort by mana cost, name, or set.
- An alternative I can explore: Manual drag-and-drop reordering.

### 4. Deck Statistics Display
- Why this is good: Users need totals and averages at a glance.
- How this is good: Show card count, land count, and average CMC.
- An alternative I can explore: A collapsible stats panel below the bar.

### 5. Clear & Reset
- Why this is good: Users need to start over without reloading.
- How this is good: Add a clear button with a confirmation dialog.
- An alternative I can explore: Undo last action instead of full reset.

---

## MTG Fan (Moderate Tech Literacy)

### 1. Paste Decklist Import
- Why this is good: Adding cards one by one is slow.
- How this is good: Paste text from a decklist into one import box.
- An alternative I can explore: Upload a .txt or .dek file.

### 2. Total Card Counter
- Why this is good: MTG decks have minimum size rules.
- How this is good: Show total cards and flag decks under 60 cards.
- An alternative I can explore: Separate counters for main deck and sideboard.

### 3. Quantity Stepper per Card
- Why this is good: Players run 1, 2, or 4 copies of a card.
- How this is good: Add plus and minus buttons beside each card row.
- An alternative I can explore: Let users type the amount directly.

### 4. Save Deck Locally
- Why this is good: Closing the tab should not delete work.
- How this is good: A save button writes the deck to browser storage.
- An alternative I can explore: Auto-save after every edit.

### 5. Print Proxies Button
- Why this is good: The goal is printing physical cards.
- How this is good: One button opens a clean print layout of all cards.
- An alternative I can explore: Export to PDF for later printing.