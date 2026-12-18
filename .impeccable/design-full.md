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

## Overview

**Creative North Star: "The Personal Monograph"**

Hub is an Operate-mode, mobile-first (`390×844` portrait primary) local-first launchpad unifying bookmarks, daily tasks, and a plain-text scratchpad. Its visual architecture separates **app layout & component anatomy** (owned by this document, `src/styles/tokens.css`, `src/styles/layout.css`, and `src/styles/components.css`) from the **portable skin layer** (owned by `../ui-themes` v1.0.0, vendored into `vendor/ui-themes/`, and wired by `src/utils/theme.ts`).

Every surface rejects generic rounded-card SaaS dashboards and dark neon hacker-terminal clichés in favor of crisp hierarchy, deterministic state communication, and zero-telemetry craft.

**Key Characteristics:**

- **Portable `ui-themes` contract:** `data-theme="<id>"` selects one of four validated skins (`earthy-forest` default light, `monograph`, `flowery`, `magic` default dark; legacy IDs `monograph-index`, `tabbed-manual`, and `reading-lamp` alias cleanly), while `data-mode="light|dark"` reflects the active theme's color scheme.
- **Single source of truth for skins:** Never hand-edit `vendor/ui-themes/`. Edit `../ui-themes`, validate contrast/gamut, and sync via `node ../ui-themes/scripts/sync.js .`.
- **Zero hardcoded hex values:** All component and layout CSS consumes semantic aliases mapped in `src/styles/tokens.css` onto the 32 mandatory Tier 1 `ui-themes` tokens, verified by `npm run check:contrast`.

## Colors

Default light skin is **Earthy Forest** (warm parchment canvas, sunken header bar, deep forest-green action accent, and 100% sRGB-gamut OKLCH tokens). Three sibling skins ship alongside it in `vendor/ui-themes/themes/`: **Monograph** (archival off-white + vermilion accent), **Flowery** (botanical light), and **Magic** (default dark).

### Primary

- **Forest Accent** (`oklch(42.0% 0.095 148)` / `--accent-primary` → `--accent`): Primary buttons, focus rings (`--focus-ring`), active tab indicators, and changed-field highlights.

### Secondary & Semantic

- **Spruce Success** (`oklch(45.0% 0.095 165)` / `--accent-success` → `--status-ok`): Completed task checks, confirmation toasts, and Tasks section accent.
- **Ochre Warning** (`oklch(79.0% 0.135 82)` / `--accent-warning-text` → `--status-warn`): Reminders, non-blocking warnings, and Notes section accent (always paired with dark `--status-warn-ink`).
- **Crimson Danger** (`oklch(46.0% 0.145 28)` / `--accent-danger` → `--status-err`): Destructive buttons (`.button--danger`), delete menu items, and sync error states.

### Neutral

- **Warm Sunken** (`oklch(92.0% 0.014 102)` / `--surface-header` → `--bg-sunken`): Recessed edge-to-edge system header and input wells.
- **Warm Canvas** (`oklch(96.0% 0.012 102)` / `--bg-app` → `--bg-canvas`): Primary page canvas.
- **Paper Surface** (`oklch(98.5% 0.008 102)` / `--bg-card` → `--bg-surface`): Bookmark tiles, task items, and notes.
- **Elevated Sheet** (`oklch(99.2% 0.005 102)` / `--bg-elevated`): Modals, popovers, dropdowns, and raised interactive overlays.
- **Ink Primary / Secondary / Muted** (`oklch(24.0% 0.024 145)` / `oklch(39.0% 0.026 140)` / `oklch(47.0% 0.022 130)`): Body copy, labels, and metadata (all WCAG 2.2 AA/AAA + APCA verified).

### Named Rules

- **The Zero-Hex Rule.** No raw hex or RGB literals in `src/styles/components.css` or `src/styles/layout.css`; every color routes through a semantic token or `color-mix(in oklab, ...)`.
- **The Paired Ink Rule.** Never pair `--accent` or `--status-*` fills with hardcoded white or black; always pair with `--accent-ink` or `--status-*-ink`.

## Typography

**Display / Body / Meta Fonts:** Driven by `--font-ui` (`Plus Jakarta Sans` / `Public Sans` / `IBM Plex Sans` per skin) and `--font-mono` (`ui-monospace` / `IBM Plex Mono`), with bundled `Public Sans` and `Literata` WOFF2 fonts in `src/styles/tokens.css` and native OS CJK fallbacks (`--font-cjk-sans`). Counts and badges use `font-variant-numeric: tabular-nums`.

### Hierarchy

- **Display / XL** (`1.375rem`, 700, 1.25): Primary headings and brand display (`--font-size-xl`, `--font-size-brand: 1.0625rem`).
- **Section / Modal Title** (`1.125rem`, 600, 1.25): Category headers, drawer headers, and modal titles (`--font-size-lg`).
- **Body & Inputs** (`0.9375rem` / `1rem` on inputs, 400, 1.5): Bookmarks, task text, notes, and form inputs (`--font-size-md`; `1rem` on inputs prevents iOS zoom).
- **Meta & Stamps** (`0.75rem`, 600, uppercase, `0.04em` tracking): Status chip, item counts, timestamps, and due dates (`--font-size-xs`, `--theme-meta-font`).

## Layout

- **Responsive Tiers (`src/styles/layout.css`):** Phone portrait (`<768px`, bottom `.mobile-tabs` at `56px`), landscape-short (`max-height: 500px`, side rail), tablet (`≥768px` & `min-height: 501px`, overlay drawers), desktop (`≥1024px`, pinnable side panes up to `--content-max-width: 1120px`), wide desktop (`≥1440px`, `--content-max-width-wide: 1400px`), foldable dual-segment (`horizontal-viewport-segments: 2`), and Window Controls Overlay (`display-mode: window-controls-overlay`).
- **Stage & Card Density:** Controlled via `--theme-stage-pad` (`24px` on `.launchpad__center`), `--theme-card-pad` (`16px`), and `--theme-card-gap` (`16px`), with `--tile-min: 148px` and `--omnibar-max-width: 640px`.
- **Viewport & Keyboard Safety:** Uses `100dvh` with `100vh` fallback, `env(safe-area-inset-*)`, and `--keyboard-inset` so bottom sheets and toasts reflow above the virtual keyboard.

## Elevation & Depth

Hub uses subtle hairline borders (`1px solid var(--border-subtle)`) and tiered surface fills (`--bg-sunken` → `--bg-canvas` → `--bg-surface` → `--bg-elevated`) rather than heavy drop shadows.

- **Shadow Vocabulary:**
  - `--shadow-1`: `0 1px 2px color-mix(in oklab, var(--text-primary) 8%, transparent)` — resting cards and tiles.
  - `--shadow-2` / `--shadow-3` (`--shadow-elevated`): `0 8px 24px oklch(28% 0.025 140 / 0.10)` in Earthy Forest (`0 2px 10px oklch(19% 0.006 260 / 0.08)` in Monograph) — modals, popovers, and drawers.
- **Cognitive Motion Budget:** `data-motion-profile="hub"` scales skin motion (`--motion-scalar: 0.6`, `--motion-distance: 0.5`), degrading cleanly under `prefers-reduced-motion: reduce`.

## Shapes

- **Earthy Forest (default):** Soft organic corners (`--radius-sm: 0.5rem`, `--radius-md: 0.875rem`, `--radius-lg: 1.375rem`, `--radius-pill: 9999px`).
- **Monograph:** Crisp archival corners (`0.125rem / 0.25rem / 0.375rem`) with hairline borders and zero ambient background pattern.
- **Category Ribbons:** Deterministic 4px left-edge color ribbons (`--ribbon-0..5` via FNV-1a hash of `category.id` in `src/utils/theme.ts`).

## Components

- **System Header (`src/components/header.ts`, `status-chip.ts`):** Edge-to-edge `--surface-header` bar (`56px`) with bordered icon buttons, stamped `StatusChip` (native `<button>` with inner `role="status" aria-live="polite"`), Theme switcher, drawer toggles, and Profile button.
- **Bookmark Grid & Editor (`src/components/bookmarks.ts`, `bookmark-editor.ts`):** Responsive `--tile-min` container-query grid with `small`/`wide`/`large` footprints, deterministic category ribbons, and progressive-disclosure editor.
- **Tasks & Notes Drawers (`src/components/tasks.ts`, `notes.ts`, `note-editor.ts`, `drawer.ts`):** Collapsible/pinnable side panes on desktop, full views on mobile; `44px` (`--hit-min`) coarse-pointer hit areas, quick-capture auto-save on Close, and swipe-left delete.
- **Modals, Popovers & Menus (`src/utils/dialog.ts`, `src/utils/menu.ts`, `src/components/settings.ts`, `sync-conflicts.ts`, `profile-popover.ts`):** Standardized `.modal__header`, `.modal__body`, and sticky `.modal__actions` consuming `--bg-elevated` and `--shadow-elevated`.

## Do's and Don'ts

### Do:

- **Do** route every new UI string through `src/utils/i18n.ts` (`i18n-coverage.test.ts` enforces zero hardcoded strings).
- **Do** edit themes in `../ui-themes` and sync into `vendor/ui-themes/` via `node ../ui-themes/scripts/sync.js .` rather than editing vendored files.
- **Do** keep every destructive action (`button--danger`) gated by `confirmDialog({ danger: true, nested: true })` or an Undo toast.

### Don't:

- **Don't** add raw hex colors or legacy hue-named tokens (`--accent-terracotta`, `--accent-sage`, `--accent-amber`) to `src/styles/components.css` or `src/styles/layout.css`.
- **Don't** put `padding-inline` on `.launchpad` (it indents `.system-header`); apply stage padding to `.launchpad__center`.
- **Don't** put `role="status"` directly on an interactive `<button>`.
