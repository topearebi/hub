# Magic (`magic`)

- **Mode:** `dark` (paired light slot: `earthy-forest`)
- **Audio Profile:** `magic` (ethereal singing-bowl bell with inharmonic partials)
- **Celebration Motif:** `stars`

## Persona & Mood
Midnight observatory, velvet indigo-plum sky, and gilded candlelight gold. Atmospheric and calming for late-night **ReadOver** sessions, focused **Rally** sprints, and low-glare **Hub** / **Reflex** use.

## Visual & Accessibility Constraints
- **Astigmatism & OLED Halation Guardrails:** Avoids pure `#000000` canvas and pure `#FFFFFF` ink. Surfaces step monotonically from deep indigo (`L = 15.5%` sunken → `19.0%` canvas → `23.0%` surface → `27.0%` elevated), paired with warm starlight-parchment primary ink (`L = 92.0%`, `H = 88°`).
- **Perceptual Dark-Mode Contrast (APCA):** Secondary (`L = 84.0%`), muted (`L = 78.0%`), and strong borders (`L = 59.0%`) are calibrated against APCA negative polarity so labels stay effortlessly readable without washing out.
- **Inverted Action Ink:** Because `--accent` is luminous candlelight gold (`oklch(81.0% 0.135 85)`), `--accent-ink` is deep midnight (`L = 18.0%`)—never hardcode white text on accent buttons.
- **Feedback Polarity:** `--status-ok` (mint-jade) and `--status-warn` (amber-gold) pair with dark inks, while `--status-err` (velvet crimson) pairs with warm starlight ink (`L = 97.5%`) to keep error states vivid without neon glare.
- **Ambient Canvas:** Faint constellation four-point star inline SVG pattern (<1 KB) opted into by **Rally** and **Hub** (disabled in **ReadOver**).
