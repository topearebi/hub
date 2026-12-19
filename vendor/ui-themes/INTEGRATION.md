# `ui-themes` Integration Playbook (`v1.0.0`)

Agent-readable contract for wiring `ui-themes` into static, offline-first PWAs (**Hub**, **ReadOver**, **Rally**, **Reflex**, **Relay**).

## 1. Hard Prohibitions
- **Zero hardcoded visuals:** Never write raw hex/RGB/HSL values, font families, border radii, or easing curves in app CSS. Consume `var(--...)` exclusively.
- **Never assume white button text:** Pair `--accent` with `--accent-ink`, and `--status-*` with `--status-*-ink`.
- **No `oklch(from ...)`:** For app-specific tints, use gamut-safe `color-mix(in oklab, var(--accent) 16%, var(--bg-elevated))`.
- **No unlayered theme CSS in Tailwind v4:** Always rely on the built-in `@layer ui-themes.*` blocks in `contract.css`, `core.css`, and `tokens.css`.
- **No external CDNs or Git submodules:** Vendor `ui-themes` into `vendor/ui-themes/` via `scripts/sync.js` + `themes.lock.json` for same-origin Service Worker caching.
- **No CJK web fonts:** Rely on `--font-cjk-sans` and set explicit BCP-47 `lang` attributes (`lang="ja"`, `lang="zh-Hans"`, `lang="zh-Hant"`, `lang="ko"`) on CJK text blocks.

## 2. Required `<head>` Wiring (Order Matters)
Put `sizes="32x32"` on the `.ico` fallback so Chrome selects the dynamic SVG favicon, include `viewport-fit=cover` for iOS Safari 26+, and run the anti-FOUC script before first paint:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f3f2e9">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link id="ui-favicon" rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<script>
  (() => {
    const saved = localStorage.getItem('ui-theme') || 'earthy-forest';
    document.documentElement.setAttribute('data-theme', saved === 'auto'
      ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'magic' : 'earthy-forest')
      : saved);
  })();
</script>
```

*Static launcher icons (`192x192`, `512x512`, and opaque-background `180x180` `apple-touch-icon.png`) must use a theme-neutral emblem.*

## 3. Stylesheet Wiring

### Vanilla CSS Apps
```html
<link rel="stylesheet" href="./vendor/ui-themes/tokens/contract.css">
<link rel="stylesheet" href="./vendor/ui-themes/tokens/core.css">
<link rel="stylesheet" href="./vendor/ui-themes/themes/earthy-forest/tokens.css">
```

### React + Tailwind CSS v4 Apps
```css
@import "tailwindcss";
@import "./vendor/ui-themes/tokens/contract.css";
@import "./vendor/ui-themes/tokens/core.css";
@import "./vendor/ui-themes/themes/earthy-forest/tokens.css";

@theme inline {
  --color-sunken: var(--bg-sunken);
  --color-canvas: var(--bg-canvas);
  --color-surface: var(--bg-surface);
  --color-elevated: var(--bg-elevated);
  --color-ink: var(--text-primary);
  --color-ink-muted: var(--text-muted);
  --color-accent: var(--accent);
  --color-accent-ink: var(--accent-ink);
  --radius-card: var(--radius-md);
  --font-sans: var(--font-ui);
  --font-mono: var(--font-mono);
}
```

## 4. Per-App Config & Motion Budget
Add a `theme.config.json` in the app root and set `data-motion-profile` on `<body>` (`readover`, `rally`, `hub`, or `reflex`):

```json
{
  "app": "reflex",
  "defaultTheme": "earthy-forest",
  "motionProfile": "reflex",
  "modules": {
    "reading": false,
    "ambientPattern": false,
    "audio": true,
    "motifs": false
  }
}
```

- **Zero-Audio Apps (`ReadOver`):** Never import `audio-engine.js`.
- **Dynamic Chrome Sync:** On every theme change, `theme-engine.js` updates `<meta name="theme-color">`, `document.documentElement.style.backgroundColor` (for iOS Safari 26+), and `#ui-favicon` using `encodeURIComponent()`.

## 5. Offline Caching & Agent Validation Loop
- **Pre-cache at SW install:** `contract.css`, `core.css`, `manifest.json`, `theme-engine.js`, and all `themes/*/tokens.css`.
- **Lazy-cache on first use:** Optional `font.woff2` and `motifs.svg` into `ui-themes-v<version>` using Cache-First.
- **Before committing any theme edit, run:**
```bash
node scripts/validate.js
```
Fix every reported `MISSING_TOKEN`, `OUT_OF_GAMUT`, `INVALID_THEME_COLOR`, or `CONTRAST_FAIL` error until `"passed": true`.

## 6. Dynamic Theme Updates (Zero-Code Additions in Consuming Apps)
When a new theme is added to `ui-themes`, running `node scripts/sync.js <app-dir>` updates `vendor/ui-themes/` and `themes.lock.json`. To avoid manual code edits in consuming apps on every sync:
- **Dynamic Switcher UI:** Populate theme `<select>` options and Light/Dark `Auto` slot pickers from `themeEngine.getThemes()` (backed by `vendor/ui-themes/themes/manifest.json`) instead of hardcoding theme IDs in HTML.
- **Dynamic SW Precaching:** In `sw.js` `install`, read `vendor/ui-themes/themes/manifest.json` from cache and precache every `theme.assets.tokens` entry automatically (bump `CACHE_VERSION` on deploy).
- **Custom Favicons & Audio:** For apps with custom canvas favicons (e.g., Rally's progress ring), pass `appGlyphSvg: null` to `ThemeEngine`, read live CSS tokens via `getComputedStyle(document.documentElement)`, and repaint on `ui-theme:change`. For audio, pass `detail.active.audioProfile` from `ui-theme:change` into `ThemeAudioEngine`.
- **Phase/State Tints:** Map app-specific states (e.g., Sprint / Short Rest / Long Rest) to semantic tokens (`--accent`, `--status-ok`, `--accent-soft`) with gamut-safe `color-mix(in oklab, ...)` rather than `in srgb` or hardcoded hex maps.
