# Earthy Forest (`earthy-forest`)

- **Mode:** `light` (paired dark slot: `magic`)
- **Audio Profile:** `earthy` (warm woody marimba + soft mallet click)
- **Celebration Motif:** `leaves`

## Persona & Mood
Sun-dappled moss, warm unbleached paper, and quiet botanical fieldwork. Calm, grounded, and low-glare for long **ReadOver** sessions and steady **Hub** / **Rally** focus without clinical sterility.

## Visual & Accessibility Constraints
- **Warm Neutral Surfaces:** Built on warm linen/parchment hues (`H ≈ 102°`) rather than pure `#FFFFFF` to prevent glare.
- **Green-Theme Status Guardrail:** Because `--accent` is deep forest moss (`H = 148°`), `--status-ok` shifts toward cool pine-emerald (`H = 165°`)—and apps must always pair `--status-ok` with a checkmark icon or text label.
- **Typography:** Humanist sans-serif for UI, warm book serif for `--font-reading`, with native OS CJK fallbacks via `--font-cjk-sans`.
- **Geometry & Tactility:** Soft organic radii (`0.5rem` / `0.875rem` / `1.375rem`), subtle `1px` botanical borders, and warm diffused shadows.
- **Ambient Canvas:** Ultra-subtle dot inline SVG pattern (<1 KB) opted into by **Rally** and **Hub** (disabled in **ReadOver**).
