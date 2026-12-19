# Earthy Forest (`earthy-forest`)

- **Mode:** `light`. Auto dark slot: `magic`
- **Audio Profile:** `earthy` (warm woody marimba and soft mallet click)
- **Celebration Motif:** `leaves`

## Summary
Sun-dappled moss, warm unbleached paper, and quiet botanical fieldwork. Calm, grounded, and low-glare without clinical sterility. This is the default light theme.

## Best For / Avoid
**Best for**
- Long **ReadOver** sessions.
- Steady **Hub** and **Rally** focus.

**Avoid**
- Night-time use. Switch to `magic`.
- Screens that tell states apart by shades of green alone.

## Color & Contrast Guardrails
- Warm linen and parchment surfaces (`H ≈ 102°`), never pure `#FFFFFF`.
- `--accent` is deep forest moss (`H = 148°`). `--status-ok` shifts to cool pine-emerald (`H = 165°`), but the two are still close, so always pair `--status-ok` with a checkmark or text.
- **v1.0 has one dark theme.** `earthy-forest` has no dark variant of its own. In Auto, a dark OS setting switches to `magic`, including its fonts, radii, motion, sound, and celebration. Don't promise users a dark Earthy Forest.

WCAG 2.x contrast ratios, computed from `tokens.css`:

| Pair | Ratio |
| --- | --- |
| `--text-primary` on `--bg-canvas` | 14.6:1 |
| `--text-muted` on `--bg-canvas` | 6.0:1 |
| `--accent` on `--bg-canvas` | 7.2:1 |
| `--accent-ink` on `--accent` | 7.7:1 |
| `--status-warn` on `--bg-canvas` | 1.7:1 (fill only, never text or a lone indicator) |
| `--border-strong` on `--bg-canvas` | 3.9:1 |

`--border-subtle` is decorative (under 1.5:1). Use `--border-strong` where a control's edge must be visible.

## Typography & Geometry
- **UI:** Plus Jakarta Sans, bundled as `font.woff2`.
- **Reading:** Literata at line height `1.76`. **It is not bundled.** It shows only if the device or app already provides it; otherwise text falls back to Charter, Noto Serif, or Georgia, then to the device's serif through `--font-cjk-serif`. Design and test against the fallback.
- **CJK:** native OS fonts; set a BCP-47 `lang` attribute.
- **Geometry:** Soft organic radii (`0.5rem` / `0.875rem` / `1.375rem`), `1px` botanical borders, warm diffused shadow.

## Sensory & Motion
- **Motion:** `220ms`, `cubic-bezier(0.22, 0.85, 0.32, 1)`. Set `data-motion-profile` on `<body>` and time transitions with `--motion-time`.
- **Ambient canvas:** Very faint dot pattern (under 1 KB) for **Rally** and **Hub**. Off in **ReadOver**.
- **Sound:** optional, through `audio-engine.js`. **ReadOver** never imports it.
- **Celebration:** `leaves`, at most 5 seconds.

## Do / Don't
- **Do** pair every success state with a checkmark or label.
- **Do** pair accent and status fills with their `-ink` tokens.
- **Don't** use moss green on its own to mean "correct".
- **Don't** hardcode colors, fonts, radii, or easing curves in app CSS.
