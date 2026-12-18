# Flowery (`flowery`)

- **Mode:** `light` (paired dark slot: `magic`)
- **Audio Profile:** `flowery` (bright celesta/glockenspiel chime)
- **Celebration Motif:** `petals`

## Persona & Mood
Pressed-flower stationery, sunlit petal blush, and deep botanical mulberry ink. Warm, uplifting, and expressive without sacrificing long-form **ReadOver** legibility or pastel contrast discipline.

## Visual & Accessibility Constraints
- **Pastel Legibility Guardrail:** Surfaces stay delicately tinted (`C <= 0.018`, `H ≈ 18°`) rather than saturated pink, while `--text-primary` anchors in deep plum-mulberry (`L = 23.5%`, `H = 342°`) to clear AAA and APCA `|Lc| >= 96`.
- **Rose-Accent vs. Error Separation:** `--accent` uses cool berry-rose (`H = 350°`), while `--status-err` shifts warm toward crimson-brick (`H = 22°`). Always pair feedback fills with icons or text labels.
- **Typography:** Soft geometric/humanist sans for UI paired with classic serif for `--font-reading`, backed by native OS CJK stacks via `--font-cjk-sans`.
- **Geometry & Tactility:** Generous petal-curved radii (`0.625rem` / `1.125rem` / `1.5rem`), delicate `1px` rose-tinted borders, and buoyant easing (`240ms`).
- **Ambient Canvas:** Ultra-light inline SVG 4-petal blossom dot pattern (<1 KB) opted into by **Rally** and **Hub**.
