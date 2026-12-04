MTG Proxy PDF Print Settings Specification

This document defines the print layout, sizing, bleed, cut guide, and double-sided imposition settings for a Magic: The Gathering proxy PDF generator. Each entry specifies the setting name, functional behavior, recommended UI control types, and accepted input values for implementation.

---

Paper Size
Sets the physical page dimensions for the generated PDF sheet so cards fit without clipping or scaling distortion.
Dropdown + Number Inputs (for custom dimensions)
A4 (210 × 297 mm), US Letter (8.5 × 11 in), Legal, or Custom Width & Height

Card Size
Controls the physical or pixel dimensions of each individual card placed on the sheet.
Dropdown + Number Inputs (for custom dimensions)
Standard MTG (63 × 88 mm / 2.5 × 3.5 in), Presets, or Custom Width & Height

Gap / Card Spacing
Adjusts empty spacing between adjacent cards on a sheet to ease hand-trimming or accommodate bleed margins.
Preset Buttons / Dropdown + Number Input (or Stepper)
0 mm (Tight), 0.2 mm, 2 mm, 3 mm, or Custom numeric spacing value (horizontal & vertical)

Bleed Edge
Extends card edge artwork outward past the trim line so minor cutting shifts do not leave white borders.
Toggle Switch + Number Input + Dropdown
On / Off, numeric bleed width (e.g., 0–3 mm), and Bleed Style (Black, Mirrored, or Pre-bleeded)

Cut Guides & Crop Marks
Draws corner crop marks or full grid cut lines around cards to guide straight trimming.
Toggle Switch + Dropdown / Color Picker + Number Input
On / Off, Guide Style (Corner crop marks vs. Full grid lines), Guide Width, and Guide Color

Export Resolution / DPI
Determines output sharpness and scaling fidelity in the generated PDF or image export.
Dropdown / Radio Buttons
300 DPI, 600 DPI, 800 DPI, 1200 DPI

Page Orientation & Grid Layout
Sets sheet orientation and how cards are arranged into rows, columns, and outer page margins.
Radio Buttons + Integer Steppers / Number Inputs
Portrait / Landscape orientation, Grid Rows × Columns (default 3 × 3), and Outer Page Margins

Black Corners
Overlays squared black corners over rounded card corners so standard bordered prints trim cleanly.
Toggle Switch
On / Off

Include Card Backs
Generates mirrored back pages for double-sided proxy printing on duplex or single-sided printers.
Toggle Switch + Dropdown / File Upload
On / Off; Back Source (Default proxy back, Custom uploaded image, or True DFC backs only)

Back Sheet Page Order
Controls how front and back pages are sequenced in the PDF for automatic duplexers versus manual re-feeding.
Radio Buttons / Segmented Control (visible when Card Backs are enabled)
Interleaved / Duplex (Front, Back, Front, Back) or Grouped / Collated (All Fronts, then All Backs)

Reverse Back Page Order
Reverses the sequence of back pages in Grouped mode so pages align properly when re-feeding from reverse-stacking trays.
Checkbox / Toggle Switch (visible when Back Sheet Page Order is set to Grouped)
On / Off

MDFC / Double-Faced Card Handling
Determines how Modal and Transform Double-Faced Cards are laid out when printing single-sided without card backs.
Radio Buttons / Dropdown (visible when Card Backs are disabled)
Side-by-Side (adjacent on front sheets), Front Face Only, or Append Backs at End (separate pages)

---

## Implementation Notes

### Deferred Features

The following settings from this spec are documented but **not yet implemented** in the ControlBar UI:

- **Black Corners** — Toggle Switch implemented
- **Export Resolution / DPI** — Dropdown implemented (300, 600, 800, 1200 DPI)
- **Include Card Backs / Back Sheet** — Back Sheet toggle, Back Sheet Order, and Reverse Back Page Order implemented. Back Source dropdown (Default proxy back, Custom uploaded image, True DFC backs only) deferred — no card back artwork available yet.
- **Measurement Units** — Segmented Control / Radio Buttons (mm, in, px) — skipped for now; defaulting to mm
- **Page Orientation & Grid Layout** — Portrait/Landscape orientation toggle implemented; Grid Rows × Columns and Outer Page Margin deferred
- **MDFC / Double-Faced Card Handling** — Segmented control implemented (Side by Side / Front Face Only). Visible when Include Back Sheet is disabled.

These can be added later as additional `.print-settings__settings-field` blocks following the existing pattern (label + controls wrapper + optional hint text).