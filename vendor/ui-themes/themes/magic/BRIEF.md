# Magic (`magic`)

- **Mode:** `dark`. Paired light theme: `earthy-forest`
- **Audio Profile:** `magic` (ethereal singing-bowl bell with inharmonic partials)
- **Celebration Motif:** `stars`

## Summary
Midnight observatory, velvet indigo-plum sky, and candlelight gold. Atmospheric and calming. This is the only dark theme.

## Best For / Avoid
**Best for**
- Late-night **ReadOver** sessions.
- Focused **Rally** sprints.
- Low-glare **Hub** and **Reflex** use.

**Avoid**
- Bright daylight, where a light theme reads better.
- Error messages set as `--status-err` colored text.

## Color & Contrast Guardrails
- No pure `#000000` canvas or `#FFFFFF` ink, to limit halation.
- Surfaces step up from sunken `L = 15.5%` to canvas `19%`, surface `23%`, elevated `27%`. Primary ink is warm parchment (`L = 92%`, `H = 88°`).
- `--accent` is candlelight gold, so `--accent-ink` is deep midnight. Never put white text on it.
- `--status-ok` and `--status-warn` take dark ink; `--status-err` takes light ink.
- `--status-err` is a fill only: as text on the canvas it reaches just 2.5:1.
- **v1.0 has one dark theme.** In Auto, a dark OS setting always applies `magic`, whichever light theme the user picked. Its fonts, radii, motion, sound, and celebration change along with its colors. Back in light mode, the engine restores the user's light choice. The manifest `pair` field (`earthy-forest`) is descriptive; the engine does not read it.

WCAG 2.x contrast ratios, computed from `tokens.css`:

| Pair | Ratio |
| --- | --- |
| `--text-primary` on `--bg-canvas` | 14.6:1 |
| `--text-muted` on `--bg-canvas` | 9.2:1 |
| `--accent` on `--bg-canvas` | 10.2:1 |
| `--accent-ink` on `--accent` | 10.4:1 |
| `--status-warn` on `--bg-canvas` | 10.4:1 |
| `--border-strong` on `--bg-canvas` | 4.5:1 |

`--border-subtle` is decorative (under 1.5:1). Use `--border-strong` where a control's edge must be visible.

## Typography & Geometry
- **UI:** Outfit, bundled as `font.woff2`.
- **Reading:** Cormorant Garamond at line height `1.78`. **It is not bundled.** It shows only if the device or app already provides it; otherwise text falls back to a Garamond or Palatino, then to the device's serif through `--font-cjk-serif`. Design and test against the fallback.
- **CJK:** native OS fonts; set a BCP-47 `lang` attribute.
- **Geometry:** Rounded radii (`0.5rem` / `0.9rem` / `1.35rem`), `1px` borders, deep soft shadow.

## Sensory & Motion
- **Motion:** Unhurried `260ms`, `cubic-bezier(0.22, 1, 0.36, 1)`. Set `data-motion-profile` on `<body>` and time transitions with `--motion-time`.
- **Ambient canvas:** Faint four-point star pattern (under 1 KB) for **Rally** and **Hub**. Off in **ReadOver**.
- **Sound:** optional, through `audio-engine.js`. **ReadOver** never imports it.
- **Celebration:** `stars`, at most 5 seconds.

## Do / Don't
- **Do** use `--accent-ink` on every gold fill.
- **Do** pair accent and status fills with their `-ink` tokens.
- **Don't** use `--status-err` as a text color.
- **Don't** hardcode colors, fonts, radii, or easing curves in app CSS.
