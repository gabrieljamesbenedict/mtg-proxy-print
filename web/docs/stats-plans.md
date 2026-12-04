### Total Card Count
- **Description:** Sums the quantities of all cards in the main list while skipping sideboard entries.
- **How it looks:** A bold count with a label.
- **Plan to implement:** Loop through parsed main-list card entries and sum their quantity fields.

### Mana Curve Breakdown
- **Description:** Groups non-land cards into mana value buckets from 0 to 5 and 6 or more.
- **How it looks:** Tiny bar columns with counts.
- **Plan to implement:** Filter out land cards and increment bucket counters based on each card's mana value.

### Average Mana Value
- **Description:** Computes the average mana value of all non-land cards in the list.
- **How it looks:** A compact decimal stat readout.
- **Plan to implement:** Divide the sum of non-land mana values by the total non-land card count.

### Card Type Distribution
- **Description:** Counts cards grouped by their primary card type such as creature, spell, or land.
- **How it looks:** A slim horizontal bar or list.
- **Plan to implement:** Match each card's primary type line against type buckets and increment its count by card quantity.

### Color Identity & Mana Pip Breakdown
- **Description:** Counts colored mana symbols across card costs and shows which colors appear in the list.
- **How it looks:** Small colored icons with numbers.
- **Plan to implement:** Parse mana cost symbols per card, multiply by quantity, and aggregate counts by color.

### Color Production vs. Pip Demand
- **Description:** Compares mana colors produced against colored mana symbols required.
- **How it looks:** Compact per-color count pairs.
- **Plan to implement:** Tally produced land colors alongside non-land pip counts per color and render them side by side.