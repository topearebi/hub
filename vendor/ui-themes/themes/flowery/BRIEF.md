# Flowery (`flowery`)

- **Mode:** `light`. Auto dark slot: `magic`
- **Audio Profile:** `flowery` (bright celesta and glockenspiel chime)
- **Celebration Motif:** `petals`

## Summary
Pressed-flower stationery, sunlit petal blush, and deep mulberry ink. Warm and expressive while staying readable.

## Best For / Avoid
**Best for**
- Long-form **ReadOver** reading.
- **Rally** and **Hub** sessions that want a warmer, livelier feel.

**Avoid**
- Night-time use. Switch to `magic`.
- Screens that tell an action from an error by red-pink hue alone.

## Color & Contrast Guardrails
- Surfaces stay delicately tinted (`C ≤ 0.018`, `H ≈ 15–18°`), not saturated pink.
- `--text-primary` is deep plum-mulberry (`L = 23.5%`, `H = 342°`).
- `--accent` is cool berry-rose (`H = 350°`) and `--status-err` is warmer crimson-brick (`H = 22°`). Always pair feedback fills with an icon or text.
- **v1.0 has one dark theme.** `flowery` has no dark variant of its own. In Auto, a dark OS setting switches to `magic`, including its fonts, radii, motion, sound, and celebration. Don't promise users a dark Flowery.

WCAG 2.x contrast ratios, computed from `tokens.css`:

| Pair | Ratio |
| --- | --- |
| `--text-primary` on `--bg-canvas` | 15.1:1 |
| `--text-muted` on `--bg-canvas` | 6.2:1 |
| `--accent` on `--bg-canvas` | 7.2:1 |
| `--accent-ink` on `--accent` | 7.7:1 |
| `--status-warn` on `--bg-canvas` | 1.7:1 (fill only, never text or a lone indicator) |
| `--border-strong` on `--bg-canvas` | 4.1:1 |

`--border-subtle` is decorative (under 1.5:1). Use `--border-strong` where a control's edge must be visible.

## Typography & Geometry
- **UI:** DM Sans, bundled as `font.woff2`.
- **Reading:** Lora at line height `1.78`. **It is not bundled.** It shows only if the device or app already provides it; otherwise text falls back to Georgia, Gelasio, or DejaVu Serif, then to the device's serif through `--font-cjk-serif`. Design and test against the fallback.
- **CJK:** native OS fonts; set a BCP-47 `lang` attribute.
- **Geometry:** Generous petal radii (`0.625rem` / `1.125rem` / `1.5rem`), `1px` rose-tinted borders.

## Sensory & Motion
- **Motion:** Buoyant `240ms`, `cubic-bezier(0.22, 1, 0.36, 1)`. Set `data-motion-profile` on `<body>` and time transitions with `--motion-time`.
- **Ambient canvas:** Very light four-petal blossom pattern (under 1 KB) for **Rally** and **Hub**. Off in **ReadOver**.
- **Sound:** optional, through `audio-engine.js`. **ReadOver** never imports it.
- **Celebration:** `petals`, at most 5 seconds.

## Do / Don't
- **Do** label destructive actions in words.
- **Do** pair accent and status fills with their `-ink` tokens.
- **Don't** raise surface chroma to make the theme pinker.
- **Don't** hardcode colors, fonts, radii, or easing curves in app CSS.
