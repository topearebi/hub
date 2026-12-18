---
name: Hub
description: Local-first, zero-telemetry personal launchpad PWA with portable multi-theme skins from ui-themes v1.0.0.
colors:
  forest-accent: 'oklch(42.0% 0.095 148)'
  forest-accent-hover: 'oklch(36.0% 0.092 148)'
  forest-accent-soft: 'oklch(90.5% 0.032 145)'
  spruce-success: 'oklch(45.0% 0.095 165)'
  ochre-warning: 'oklch(79.0% 0.135 82)'
  crimson-danger: 'oklch(46.0% 0.145 28)'
  warm-sunken: 'oklch(92.0% 0.014 102)'
  warm-canvas: 'oklch(96.0% 0.012 102)'
  paper-surface: 'oklch(98.5% 0.008 102)'
  elevated-sheet: 'oklch(99.2% 0.005 102)'
  ink-primary: 'oklch(24.0% 0.024 145)'
  ink-secondary: 'oklch(39.0% 0.026 140)'
  ink-muted: 'oklch(47.0% 0.022 130)'
  border-subtle: 'oklch(85.0% 0.018 105)'
  border-strong: 'oklch(57.0% 0.028 125)'
typography:
  display:
    fontFamily: "'Plus Jakarta Sans', 'Public Sans', system-ui, -apple-system, sans-serif"
    fontSize: '1.375rem'
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "'Plus Jakarta Sans', 'Public Sans', system-ui, -apple-system, sans-serif"
    fontSize: '1.125rem'
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "'Plus Jakarta Sans', 'Public Sans', system-ui, -apple-system, sans-serif"
    fontSize: '0.9375rem'
    fontWeight: 400
    lineHeight: 1.5
  reading:
    fontFamily: "'Literata', Charter, Georgia, serif"
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.76
  meta:
    fontFamily: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"
    fontSize: '0.75rem'
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: '0.04em'
rounded:
  sm: '0.5rem'
  md: '0.875rem'
  lg: '1.375rem'
  pill: '9999px'
spacing:
  2xs: '4px'
  xs: '6px'
  sm: '10px'
  md: '16px'
  lg: '24px'
  xl: '32px'
  2xl: '48px'
components:
  system-header:
    backgroundColor: '{colors.warm-sunken}'
    textColor: '{colors.ink-primary}'
    height: '56px'
  button-primary:
    backgroundColor: '{colors.forest-accent}'
    textColor: '{colors.paper-surface}'
    rounded: '{rounded.sm}'
    padding: '8px 16px'
  button-primary-hover:
    backgroundColor: '{colors.forest-accent-hover}'
    textColor: '{colors.paper-surface}'
  button-danger:
    backgroundColor: '{colors.crimson-danger}'
    textColor: '{colors.paper-surface}'
    rounded: '{rounded.sm}'
    padding: '8px 16px'
  card-tile:
    backgroundColor: '{colors.paper-surface}'
    textColor: '{colors.ink-primary}'
    rounded: '{rounded.sm}'
    padding: '16px'
---

# Design System: Hub

<!-- impeccable:design-map -->

Name: Hub
Colors: primary: forest-accent oklch(42.0% 0.095 148); secondary: spruce-success oklch(45.0% 0.095 165); neutral: warm-canvas oklch(96.0% 0.012 102); secondary: ochre-warning oklch(79.0% 0.135 82) (+1 more in the sidecar)
Fonts: Plus Jakarta Sans (display, title, body); Literata (reading); ui-monospace (meta)
Type sizes: display 1.375rem, title 1.125rem, body 0.9375rem, reading 1rem, meta 0.75rem
Spacing: 2xs 4px, xs 6px, sm 10px, md 16px, lg 24px, xl 32px, 2xl 48px
Radius: sm 0.5rem, md 0.875rem, lg 1.375rem, pill 9999px
North Star: "The Personal Monograph"
Elevation:

- Shadow Vocabulary:
- Cognitive Motion Budget: data-motion-profile="hub"
  Don't:
- Don't add raw hex colors or legacy hue-named tokens (`--accent-terracotta`, `--accent-sage`, `--accent-amber`) to `src/styles/components.css` or `src/styles/layout.css`.
- Don't put `padding-inline` on `.launchpad` (it indents `.system-header`); apply stage padding to `.launchpad__center`.
- Don't put `role="status"` directly on an interactive `<button>`.
  Do:
- Do route every new UI string through `src/utils/i18n.ts` (`i18n-coverage.test.ts` enforces zero hardcoded strings).
- Do edit themes in `../ui-themes` and sync into `vendor/ui-themes/` via `node ../ui-themes/scripts/sync.js .` rather than editing vendored files.
- Do keep every destructive action (`button--danger`) gated by `confirmDialog({ danger: true, nested: true })` or an Undo toast.
  Components (5): Primary Button, Danger Button, System Header, Bookmark Tile, Omnibar Input
  Map: src/styles/tokens.css
  Map: src/styles/layout.css
  Map: src/styles/components.css
  Map: vendor/ui-themes/
  Map: src/utils/theme.ts
  Map: vendor/ui-themes/themes/
  Map: src/components/header.ts
  Map: src/components/bookmarks.ts
  Full: .impeccable/design-full.md (read a section when you need its detail)
