# Monograph (`monograph`)

- **Mode:** `light`. Auto dark slot: `magic`
- **Audio Profile:** `monograph` (crisp mechanical keystrike and carriage bell)
- **Celebration Motif:** `stamp`

## Summary
Archival cotton-rag paper, carbon typewriter ribbon, and a single vermilion proof-mark. High-precision print clarity with no distractions.

## Best For / Avoid
**Best for**
- **ReadOver** essays.
- **Hub** dense lists.
- Rapid **Reflex** drills.

**Avoid**
- Night-time use. Switch to `magic`.
- Surfaces that rely on ambient texture or soft, rounded shapes.

## Color & Contrast Guardrails
- Surfaces carry a trace of warm paper chroma (`C ≤ 0.005`, `H = 85°`), never pure `#FFFFFF` or `#000000`.
- `--accent` is editorial vermilion (`H = 25°`) and `--status-err` is a deeper oxblood (`H = 18°`). The two are close, so always pair error states with an icon or text.
- **v1.0 has one dark theme.** `monograph` has no dark variant of its own. In Auto, a dark OS setting switches to `magic`, including its fonts, radii, motion, sound, and celebration. Don't promise users a dark Monograph.

WCAG 2.x contrast ratios, computed from `tokens.css`:

| Pair | Ratio |
| --- | --- |
| `--text-primary` on `--bg-canvas` | 16.8:1 |
| `--text-muted` on `--bg-canvas` | 6.2:1 |
| `--accent` on `--bg-canvas` | 7.1:1 |
| `--accent-ink` on `--accent` | 7.4:1 |
| `--status-warn` on `--bg-canvas` | 1.8:1 (fill only, never text or a lone indicator) |
| `--border-strong` on `--bg-canvas` | 5.0:1 |

`--border-subtle` is decorative (under 1.5:1). Use `--border-strong` where a control's edge must be visible.

## Typography & Geometry
- **UI:** IBM Plex Sans, bundled as `font.woff2`.
- **Reading:** Newsreader at line height `1.72`. **It is not bundled.** It shows only if the device or app already provides it; otherwise text falls back to Iowan Old Style, Times New Roman, or Liberation Serif, then to the device's serif through `--font-cjk-serif`. Design and test against the fallback.
- **CJK:** native OS fonts; set a BCP-47 `lang` attribute.
- **Geometry:** Sharp editorial radii (`0.125rem` / `0.25rem` / `0.375rem`), crisp `1px` borders, tight shadow. `--font-mono` asks for IBM Plex Mono, which is not bundled.

## Sensory & Motion
- **Motion:** Brisk `140ms`, `cubic-bezier(0.2, 0, 0, 1)`. Set `data-motion-profile` on `<body>` and time transitions with `--motion-time`.
- **Ambient canvas:** None (`--bg-pattern: none`), to keep the page still.
- **Sound:** optional, through `audio-engine.js`. **ReadOver** never imports it.
- **Celebration:** `stamp`, at most 5 seconds.

## Do / Don't
- **Do** keep vermilion for actions and marks, used sparingly.
- **Do** pair accent and status fills with their `-ink` tokens.
- **Don't** add texture, large radii, or decorative motion.
- **Don't** hardcode colors, fonts, radii, or easing curves in app CSS.
