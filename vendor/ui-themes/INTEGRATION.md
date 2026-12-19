# `ui-themes` Integration Playbook (2.0)

Agent-readable contract for wiring `ui-themes` into static, offline-first PWAs. Rules and reasons: `THEMING.md`
in the `ui-themes` repo. Apps on 1.0: follow its upgrade steps.

## 1. Prohibitions
- No raw colour values, font families, radii or easing curves in app CSS. Use `var(--...)`.
- Pair `--accent` with `--accent-ink`, and each `--status-*` with its `-ink`.
- No `oklch(from ...)`; tint with `color-mix(in oklab, ...)`.
- No unlayered theme CSS in Tailwind v4.
- No CDNs or submodules: vendor with `node scripts/sync.js <app-dir>`.
- No CJK web fonts; set `lang` on CJK text.
- No hardcoded theme ids and no app-written startup script.

Beyond the 1.0 tokens: `--status-info`(`-ink`), `--category-1` to `6` with `--category-ink`, `--state-hover`,
`--state-pressed`, `--bg-scrim`, `--shadow-1`, `--disabled-bg`, `--disabled-ink`, `--selection-bg`,
`--selection-ink`, `--link`, `--link-visited`, `--radius-xs`, `--radius-pill`, `--font-size-2xs` to `2xl`.
Each is described in the manifest's `tokens`. A themed section needs both `data-theme` and `data-mode`.

## 2. `<head>`

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f3f2e9">
<link id="ui-favicon" rel="icon" type="image/svg+xml" href="/favicon.svg">
<script src="./vendor/ui-themes/js/theme-init.js"></script>
<link rel="stylesheet" href="./vendor/ui-themes/themes/all.css">
```

Add `data-app-default="<id>"` to the script tag to change the theme used when nothing is saved.
Tailwind v4: `@import "./vendor/ui-themes/themes/all.css";` and map tokens with `@theme inline`.

## 3. Runtime

```js
import { ThemeEngine } from './vendor/ui-themes/js/theme-engine.js';
import { ThemeAudioEngine } from './vendor/ui-themes/js/audio-engine.js'; // omit in silent apps

const manifest = await (await fetch('./vendor/ui-themes/themes/manifest.json')).json();
const themes = new ThemeEngine({ appGlyphSvg }); // markup with {{bg}} and {{accent}}, or null
await themes.init(manifest);
const audio = new ThemeAudioEngine(manifest);
audio.play(themes.getState().activeId, 'success'); // call audio.unlock() in a user gesture first
```

Choices: `setTheme(id)`, `setNightTheme(id | null)`, `setColorMode('auto' | 'light' | 'dark')`.
`ui-theme:change` carries `themeId`, `nightThemeId`, `colorMode`, `activeId`, `mode`, `theme`.

## 4. App duties
- Follow the device by default.
- Offer the night theme as a setting that starts empty. List themes whose `modes` include `dark`.
- Show a light/dark button only if the chosen theme has both modes or a night theme is set. Offer "follow
  device" with it.
- Set `data-motion-profile` on `<body>` (`readover`, `rally`, `hub`, `reflex`).

## 5. Offline
Precache `theme-init.js`, `all.css`, `contract.css`, `core.css`, `manifest.json`, `resolve.js`,
`theme-engine.js`, `audio-engine.js` if used, and each theme's `assets.tokens` from the manifest. Fonts and motifs
are cached on first use. Bump the app's cache version after every sync.
