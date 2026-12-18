# Monograph (`monograph`)

- **Mode:** `light` (paired dark slot: `magic`)
- **Audio Profile:** `monograph` (crisp mechanical keystrike + carriage bell)
- **Celebration Motif:** `stamp`

## Persona & Mood
Archival cotton-rag paper, carbon typewriter ribbon, and a single vermilion editorial proof-mark. High-precision, zero-distraction print clarity tailored for **ReadOver** essays, **Hub** dense lists, and rapid **Reflex** drills.

## Visual & Accessibility Constraints
- **Archival Neutrals (No Pure `#FFF`/`#000`):** Surfaces carry a whisper of warm paper chroma (`C = 0.004`, `H = 85°`) rather than pure achromatic `C = 0` to avoid glare and powerless-hue quirks in CSS color mixing.
- **Red-Accent vs. Error Separation:** `--accent` uses warm editorial vermilion (`H = 25°`), while `--status-err` shifts deeper and cooler toward crimson-oxblood (`H = 18°`). Apps must still pair error states with an icon or text label.
- **Typography:** Clean neo-grotesque UI sans paired with classic editorial serif (`--font-reading`) and crisp monospace for timers and metadata, ending with `--font-cjk-sans`.
- **Geometry & Tactility:** Razor-sharp editorial radii (`0.125rem` / `0.25rem` / `0.375rem`), crisp `1px` borders, tight shadows, and brisk mechanical easing (`140ms`).
- **Ambient Canvas:** Explicitly disabled (`--bg-pattern: none`) to preserve uninterrupted print stillness.
