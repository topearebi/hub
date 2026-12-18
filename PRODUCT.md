# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A single-user, multi-device / multi-browser individual (personal use and privacy-minded self-hosters) who needs quick, one-handed, offline-capable access to saved links, daily tasks, and scratchpad notes on the go without vendor ecosystem lock-in.

- **Primary scenario:** On a phone (mobile-first, portrait), often one-handed and sometimes offline, opening a saved link, checking what is due today, or retrieving a pasted snippet within seconds.
- **Secondary scenario:** Desktop browser usage as a daily home base / launchpad with higher density, keyboard shortcuts, and persistent panes — owning no function that touch lacks.

## Product Purpose

Provide a local-first, zero-telemetry browser launchpad and installable PWA that unifies three daily contexts in one fast home base:

1. Quick-launch bookmarks (with categories, recents, and multi-URL/mirror fallback)
2. Transient daily tasks (with subtasks and completed history)
3. Plain-text scratchpad notes

Success means instant glanceability and access with zero sign-in or setup friction, full offline operation after first visit, durable local storage, and seamless cross-device continuity via user-owned storage.

## Positioning

A **zero-telemetry, local-first, Bring-Your-Own-Storage (BYOS)** personal launchpad:

- **Zero-telemetry with one explicit exception:** Makes no network requests other than same-origin assets and, only when configured by the user, `api.github.com` for GitHub REST API sync. Bookmark icons (user-supplied icon URLs and direct `/favicon.ico` fetches from bookmarked origins) are a deliberate, documented exception: direct `<img>` fetches with `referrerpolicy="no-referrer"` and no third-party favicon proxy.
- No proprietary cloud backend, no accounts/OAuth lock-in, no analytics, no third-party fonts/scripts/trackers.
- Supports air-gapped JSON import/export and multi-URL bookmark mirror fallback.

## Operating Context

- **Environments:** Installed mobile PWA (standalone display, safe areas, app shortcuts, share target, app badge) and desktop web browser (optionally configured as homepage / new tab).
- **Storage & Sync:** Browser `IndexedDB` (`hub_local_db`) for instant local-first state; optional debounced BYOS sync to a user's GitHub repository (`/.hub/data.json`) using a locally encrypted Personal Access Token, with deterministic Last-Write-Wins merging and conflict resolution UI. Device-local preferences (`AppConfig`, including `visual_theme`) stay local-only and are never included in the synced v2 payload.
- **Profiles:** Multi-profile partitioning (`profile_id`) with per-profile bookmarks, tasks, notes, search engine, and settings.
- **Safety & Recovery:** Soft-delete with Recently Deleted recovery, undo toasts, unsaved-changes guards, optional WebAuthn app lock.

## Capabilities and Constraints

- **Core capabilities (in scope):** Unified omnibar (local fuzzy bookmark match, direct URL, external search engines), categorized bookmarks with recents and mirror fallback, tasks pane/drawer, plain-text scratchpad notes, instant visual-theme switching (device-local, non-synced, no v2 payload bump), profile switching, settings, BYOS GitHub sync + conflict resolution, JSON import/export, onboarding/empty states, offline/sync status indicator, PWA install/update lifecycle, i18n/RTL readiness.
- **Out of scope:** Telemetry/IP/weather widgets, multi-user tenancy, proprietary OAuth accounts, bi-directional sync with external task suites (Todoist/CalDAV/Google Tasks), rich WYSIWYG Markdown editing, real-time WebSocket/WebRTC sync.
- **Binding constraints:**
  - **Zero telemetry:** No analytics, no third-party fonts, scripts, or tracking requests; strict CSP (`default-src 'self'`, `connect-src 'self' https://api.github.com`).
  - **Touch parity:** Every action reachable without hover, right-click, or drag.
  - **Offline-first & durable:** Full functionality offline via `IndexedDB` and service worker.
- **Relaxed constraints (updated for redesign):** The original PRD's zero-runtime-dependency rule and `< 60 KB` gzipped bundle cap are relaxed and no longer binding.

## Brand Commitments

- **Open decision:** Both the product name (currently working name **Hub**) and logo (`public/icon.svg`) are open to change during the redesign. No existing visual identity is binding.

## Evidence on Hand

- Product specification: `PRD.md` (v1.1.0)
- Data contracts: `SCHEMAS.md` (v2 payload, profiles, `AppConfig`)
- Accessibility conformance spec: `docs/accessibility.md`
- Production-readiness roadmap & evidence: `plans/production-readiness.md`, `docs/evidence/`
- Legacy visual spec (treated as anti-reference for redesign): `DESIGN.md`

## Product Principles

1. **Mobile-first, one-handed speed:** Primary flows work effortlessly on a phone in seconds; desktop adds density and shortcuts without gating features behind hover or pointer-only interactions.
2. **Zero-telemetry data sovereignty:** User data stays local by default and syncs only to storage the user controls; no third-party network dependencies.
3. **Glanceable, zero-friction entry:** No sign-in wall; recent links, open tasks, and quick capture are immediately reachable.
4. **Safe and recoverable:** Destructive actions support undo or recovery; sync conflicts surface clearly without silent data loss.

## Accessibility & Inclusion

- **Required standard:** WCAG 2.2 AA conformance (`docs/accessibility.md`).
- Every function must be reachable by touch, keyboard, and assistive technology, with proper focus management, contrast, `prefers-reduced-motion` support, and i18n/RTL readiness.
