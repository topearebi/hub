/**
 * Hub visual-theme adapter
 * ------------------------
 * `ThemeEngine` (ui-themes 2.1) is the only switchboard: it resolves the theme
 * and colour mode, follows the device, writes `data-theme` / `data-mode`, owns
 * the `ui-theme` / `ui-theme-night` / `ui-color-mode` keys, and keeps tabs in
 * sync. This module only seeds it from Hub's `AppConfig` and mirrors the
 * engine's state back when the person changes a control.
 */

import manifest from '../../vendor/ui-themes/themes/manifest.json';
import { ThemeEngine } from '../../vendor/ui-themes/js/theme-engine.js';
import type { ThemeEngineState } from '../../vendor/ui-themes/js/theme-engine.js';

export type ColorModePreference = 'auto' | 'light' | 'dark';
export type ThemeState = ThemeEngineState;

const HUB_GLYPH_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">' +
  '<rect width="512" height="512" rx="96" fill="{{bg}}"/>' +
  '<g fill="{{accent}}">' +
  '<rect x="124" y="124" width="64" height="264" rx="12"/>' +
  '<rect x="324" y="124" width="64" height="264" rx="12"/>' +
  '<rect x="188" y="228" width="136" height="56" rx="8"/>' +
  '<rect x="228" y="124" width="56" height="56" rx="12"/>' +
  '</g></svg>';

export const DEFAULT_VISUAL_THEME: string = manifest.defaultTheme || 'earthy-forest';

let enginePromise: Promise<ThemeEngine> | null = null;

export function getThemeEngine(): Promise<ThemeEngine> {
  if (enginePromise) return enginePromise;
  const engine = new ThemeEngine({
    basePath: './vendor/ui-themes',
    appGlyphSvg: HUB_GLYPH_SVG,
  });
  const pending = engine.init(manifest).then(() => engine);
  enginePromise = pending;
  return pending;
}

export interface ThemeBindingOptions {
  /** Called for every engine state, including the app seeding it. */
  onState?: (state: ThemeState) => void;
  /** Called only when the change came from a control or another tab. */
  onUserChange?: (state: ThemeState) => void;
}

export interface ThemeBinding {
  /** Seed the engine from AppConfig without mirroring the result back. */
  apply(visualTheme: unknown, colorMode: ColorModePreference): void;
  destroy(): void;
}

/**
 * Connect AppConfig to the engine. Hub is the durable local store, so it wins
 * on boot and profile switch (via apply); during a session the engine is
 * authoritative, and onUserChange mirrors its state back to AppConfig. The
 * applying guard stops that mirror from re-entering the engine.
 */
export function bindThemeEngine(
  engine: ThemeEngine,
  { onState, onUserChange }: ThemeBindingOptions = {},
): ThemeBinding {
  let applying = false;
  const onChange = (event: Event): void => {
    const state = (event as CustomEvent<ThemeState>).detail ?? engine.getState();
    onState?.(state);
    if (!applying) onUserChange?.(state);
  };
  window.addEventListener('ui-theme:change', onChange);
  return {
    apply(visualTheme, colorMode) {
      applying = true;
      try {
        const theme =
          typeof visualTheme === 'string' && visualTheme ? visualTheme : DEFAULT_VISUAL_THEME;
        engine.setTheme(theme);
        engine.setColorMode(colorMode);
      } finally {
        applying = false;
      }
    },
    destroy() {
      window.removeEventListener('ui-theme:change', onChange);
    },
  };
}

/**
 * Deterministic FNV-1a hash of a category id into [0, paletteSize).
 * Keeps category color ribbons stable across reorders and deletions.
 */
export function categoryRibbonIndex(categoryId: string, paletteSize = 6): number {
  let hash = 2166136261;
  for (let i = 0; i < categoryId.length; i += 1) {
    hash ^= categoryId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % paletteSize;
}
