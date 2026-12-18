---
name: Hub
description: Local-first, zero-telemetry personal launchpad PWA with portable multi-theme skins from ui-themes.
colors:
  slate-navy-shell: '#162032'
  archival-ground: '#f4f5f7'
  paper-card: '#ffffff'
  cool-subtle: '#e9ecf1'
  ink-primary: '#0f172a'
  ink-secondary: '#334155'
  ink-muted: '#475569'
  cobalt-active: '#1d4ed8'
  spruce-success: '#15803d'
  amber-warning: '#92400e'
  crimson-danger: '#b91c1c'
  hairline-border: '#d0d5dd'
  control-border: '#64748b'
typography:
  display:
    fontFamily: "'Public Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: '2.5rem'
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "'Public Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: '1.25rem'
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "'Public Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5
  reading:
    fontFamily: "'Literata', Georgia, 'Iowan Old Style', 'Palatino Linotype', serif"
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.65
  meta:
    fontFamily: "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: '0.75rem'
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: '0.01em'
rounded:
  sm: '2px'
  md: '4px'
  lg: '6px'
  pill: '999px'
spacing:
  xs: '4px'
  sm: '8px'
  md: '16px'
  lg: '24px'
  xl: '32px'
components:
  system-header:
    backgroundColor: '{colors.slate-navy-shell}'
    textColor: '{colors.paper-card}'
    height: '56px'
  button-primary:
    backgroundColor: '{colors.cobalt-active}'
    textColor: '{colors.paper-card}'
    rounded: '{rounded.sm}'
    padding: '8px 16px'
  button-danger:
    backgroundColor: '{colors.crimson-danger}'
    textColor: '{colors.paper-card}'
    rounded: '{rounded.sm}'
    padding: '8px 16px'
  card-tile:
    backgroundColor: '{colors.paper-card}'
    textColor: '{colors.ink-primary}'
    rounded: '{rounded.sm}'
    padding: '16px'
---

# Design System: Hub

## Overview

**Creative North Star: "The Personal Monograph"**

Hub is an Operate-mode, mobile-first (`390×844` portrait primary) local-first launchpad unifying bookmarks, daily tasks, and a plain-text scratchpad. Its visual architecture separates **app layout & component anatomy** (owned by this document and `src/styles/layout.css` + `src/styles/components.css`) from the **portable skin layer** (owned by `../ui-themes` and vendored into `src/vendor/themes/themes.css` + `src/vendor/themes/theme-controller.js`).

Every surface rejects generic rounded-card SaaS dashboards and dark neon hacker-terminal clichés in favor of crisp hierarchy, deterministic state communication, and zero-telemetry craft.

**Key Characteristics:**

- **Orthogonal theming:** `data-theme="<id>"` selects the visual skin (`monograph-index`, `tabbed-manual`, `reading-lamp`); `data-mode="light|dark"` selects the resolved color scheme (updated live via `matchMedia` when `theme === 'auto'`).
- **Single source of truth for skins:** Never hand-edit `src/vendor/themes/themes.css`. Edit `ui-themes`, run `npm run check`, and sync via `node scripts/sync.mjs`.
- **Zero hardcoded hex values:** All component and layout CSS consumes semantic tokens verified by `npm run check:contrast` (480 pairs across 12 `theme × mode × prefers-contrast` variants).

## Colors

Default theme pack is **Monograph Index** (cool archival ground with an inverted slate-navy shell header and cobalt strictly reserved for active focus/selection). Two sibling packs ship alongside it from `ui-themes`: **Tabbed Manual** (warm paper + oxide-orange/teal/ultramarine section boards) and **Reading Lamp** (calm sage-linen + spruce actions + yellow `--marker-bg` highlighter).

### Primary

- **Cobalt Active** (`#1d4ed8` / `--accent-primary`): Primary buttons, focus rings, active tab indicators, and changed-field highlights.

### Secondary & Semantic

- **Spruce Success** (`#15803d` / `--accent-success`): Completed task checks and confirmation toasts.
- **Amber Warning** (`#92400e` / `--accent-warning-text`): Reminders and non-blocking warnings.
- **Crimson Danger** (`#b91c1c` / `--accent-danger`): Destructive buttons (`.button--danger`), delete menu items, and sync error states.

### Neutral

- **Slate-Navy Shell** (`#162032` / `--surface-header`): Inverted edge-to-edge system header in Monograph light mode.
- **Archival Ground** (`#f4f5f7` / `--bg-app`): Page canvas.
- **Paper Card** (`#ffffff` / `--bg-card`): Bookmark tiles, modals, drawers, and popovers.
- **Ink Primary / Secondary / Muted** (`#0f172a` / `#334155` / `#475569`): Body copy, metadata, and hints (all ≥ 4.5:1 WCAG AA).

### Named Rules

- **The Zero-Hex Rule.** No raw hex or RGB literals in `src/styles/components.css` or `src/styles/layout.css`; every color routes through a semantic token.
- **The Orthogonal Mode Rule.** Never conflate visual theme (`data-theme`) with color scheme (`data-mode`); both attributes are set independently on `<html>`.

## Typography

**Display / Body / Meta Fonts:** Driven by `--theme-heading-font`, `--theme-body-font`, and `--theme-meta-font` from `ui-themes` (system sans + monospace in `monograph-index` and `tabbed-manual`; `--font-reading` serif + sans metadata in `reading-lamp`), with `font-variant-numeric: tabular-nums` on counts and badges.

### Hierarchy

- **Brand / Display** (`clamp(1.5rem, 4.5vw, 2.5rem)`, 700, 1.25): Centered Hub title.
- **Section / Modal Title** (`1.25rem`, 600, 1.25): Category headers, drawer headers, and modal titles.
- **Body & Inputs** (`1rem`, 400, `--theme-body-lh`): Bookmarks, task text, notes, and all form inputs (prevents iOS zoom).
- **Meta & Stamps** (`0.75rem`, 600, `--theme-meta-font`, `--theme-meta-transform`, `--theme-meta-tracking`): Status chip, item counts, timestamps, and due dates.

## Layout

- **Six Responsive Tiers (`src/styles/layout.css`):** Phone portrait (`<768px`, bottom `.mobile-tabs`), landscape-short (`--side-rail-w: 56px`), tablet (`≥768px`, centered `--content-max-width: 760px` + overlay drawers), wide desktop (`≥1280px`, `--content-max-width-wide: 1200px` + pinnable side panes), foldable dual-segment, and Window Controls Overlay (WCO) narrowing.
- **Stage & Card Density:** Controlled per theme via `--theme-stage-pad` (`.launchpad__center`), `--theme-card-pad` (`.note`, `.task`), and `--theme-card-gap` (`.tile-grid`, `.note-list`, `.task-list`).
- **Viewport & Keyboard Safety:** Uses `100dvh` with `100vh` fallback, `env(safe-area-inset-*)`, and `--keyboard-inset` so bottom sheets and toasts reflow above the virtual keyboard.

## Elevation & Depth

- **Monograph Index:** Flat hairline architecture (`--shadow-1: none`, `1px solid var(--border-control)` on cards, modals, menus, popovers, toasts, and lock screen).
- **Tabbed Manual:** Crisp low-elevation sheets (`--shadow-1` / `--shadow-2`) with `4px` color-coded top accent borders (`--theme-card-accent-top`) and `90ms steps(2, end)` transitions.
- **Reading Lamp:** Soft ambient depth (`--shadow-1` / `--shadow-2`) with calm `180ms` transitions and `--marker-bg` highlighter emphasis on omnibar matches.

## Shapes

- **Monograph Index:** Crisp archival corners (`--radius-sm: 2px`, `--radius-md: 4px`, `--radius-lg: 6px`), square category headers (`border-radius: 0`) with deterministic 4px left-edge color ribbons (`--ribbon-0..5` via FNV-1a hash of `category.id`).
- **Tabbed Manual:** `3px / 5px / 8px` radii with full-strength color-coded drawer headers and active mobile tabs (`--section-links`, `--section-tasks`, `--section-notes`).
- **Reading Lamp:** Softer `4px / 8px / 12px` radii.

## Components

- **System Header (`src/components/header.ts`):** Edge-to-edge `--surface-header` bar (`56px`) with transparent/bordered icon buttons (`--on-header`, `--border-header`), stamped `StatusChip` (native `<button>` with inner `role="status" aria-live="polite"`), Theme & Light/Dark toggles (`aria-pressed`), drawer toggles, and Profile button.
- **Bookmark Grid & Editor (`src/components/bookmarks.ts`, `bookmark-editor.ts`):** Responsive `--tile-min` container-query grid with `small`/`wide`/`large` footprints, deterministic category ribbons, and a progressive-disclosure editor (`Title`, `URL`, `Category` up front; appearance/color pickers/mirrors/hotkeys inside `"Customize appearance & options"`).
- **Tasks & Notes Drawers (`src/components/tasks.ts`, `notes.ts`, `drawer.ts`):** Collapsible/pinnable side panes on desktop, full views on mobile; resting `opacity: 0.55` desktop toolbars (`1` on hover/focus-within), `44px` coarse-pointer hit areas, quick-capture auto-save on Close, and `110px` swipe-left delete threshold.
- **Modals, Popovers & Menus (`src/utils/dialog.ts`, `menu.ts`, `settings.ts`, `sync-conflicts.ts`, `profile-popover.ts`):** Standardized `.modal__header` (title + `ICON_CLOSE`), `.modal__body`, and sticky `.modal__actions`. Settings auto-saves simple preferences with `showToast` and reserves explicit Save for GitHub Sync and VAPID. Sync Conflicts renders readable Local vs. Remote field-diff cards with collapsible raw JSON. All overlays inherit the active `ui-themes` world.

## Do's and Don'ts

- **Do** route every new UI string through `src/utils/i18n.ts` (`i18n-coverage.test.ts` enforces zero hardcoded strings).
- **Do** run `npm run check` in `../ui-themes` and `node scripts/sync.mjs` before changing any token or theme pack.
- **Do** keep every destructive action (`button--danger`) gated by `confirmDialog({ danger: true, nested: true })` or an Undo toast.
- **Don't** add raw hex colors or legacy hue-named tokens (`--accent-terracotta`, `--accent-sage`, `--accent-amber`) to `components.css` or `layout.css`.
- **Don't** put `padding-inline` on `.launchpad` (it indents `.system-header`); apply stage padding to `.launchpad__center`.
- **Don't** put `role="status"` directly on an interactive `<button>`.
