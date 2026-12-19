/**
 * Hub visual-theme controller
 * ---------------------------
 * Delegates theme resolution, chrome sync (`theme-color`, `#ui-favicon`) and the
 * saved-choice rules to `vendor/ui-themes/js/theme-engine.js` (ui-themes 2.0).
 *
 * Hub keeps its own source of truth in `AppConfig` (`visual_theme` + `theme`);
 * this module mirrors those onto the engine and onto the `ui-theme` /
 * `ui-color-mode` localStorage keys the pre-paint `theme-init.js` reads.
 */

import manifest from '../../vendor/ui-themes/themes/manifest.json';
import { ThemeEngine } from '../../vendor/ui-themes/js/theme-engine.js';

export type ColorModePreference = 'auto' | 'light' | 'dark';
export type ResolvedColorMode = 'light' | 'dark';

export interface VisualThemeMeta {
  readonly id: string;
  readonly label: string;
  readonly name: string;
  readonly modes: readonly ResolvedColorMode[];
  readonly supportsModeToggle: boolean;
}

const LEGACY_ALIASES: Readonly<Record<string, string>> = {
  ...manifest.aliases,
  'monograph-index': 'monograph',
  'tabbed-manual': 'earthy-forest',
  'reading-lamp': 'flowery',
};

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

export const VISUAL_THEMES: readonly VisualThemeMeta[] = Object.freeze(
  manifest.themes.map((t) => {
    const modes = (t.modes ?? ['light']) as readonly ResolvedColorMode[];
    return Object.freeze({
      id: t.id,
      label: t.name,
      name: t.name,
      modes,
      supportsModeToggle: modes.length > 1,
    });
  }),
);

let enginePromise: Promise<ThemeEngine> | null = null;

function getThemeEngine(): Promise<ThemeEngine> {
  if (enginePromise) return enginePromise;
  const engine = new ThemeEngine({
    basePath: './vendor/ui-themes',
    appGlyphSvg: HUB_GLYPH_SVG,
  });
  const pending = engine.init(manifest).then(() => engine);
  enginePromise = pending;
  return pending;
}

export function isVisualThemeId(value: unknown): value is string {
  return typeof value === 'string' && VISUAL_THEMES.some((t) => t.id === value);
}

export function normalizeVisualTheme(value: unknown): string {
  if (typeof value !== 'string') return DEFAULT_VISUAL_THEME;
  const aliased = LEGACY_ALIASES[value] ?? value;
  return isVisualThemeId(aliased) ? aliased : DEFAULT_VISUAL_THEME;
}

export function getVisualThemeMeta(id: unknown): VisualThemeMeta {
  const normalized = normalizeVisualTheme(id);
  return VISUAL_THEMES.find((t) => t.id === normalized) ?? VISUAL_THEMES[0]!;
}

export function nextVisualTheme(current: unknown): string {
  const normalized = normalizeVisualTheme(current);
  const idx = VISUAL_THEMES.findIndex((t) => t.id === normalized);
  return (VISUAL_THEMES[(idx + 1) % VISUAL_THEMES.length] ?? VISUAL_THEMES[0]!).id;
}

export function resolveColorMode(pref: ColorModePreference = 'auto'): ResolvedColorMode {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

/** The mode a theme shows for a wanted mode: its own when it has one, else its first. */
function modeForTheme(meta: VisualThemeMeta, wanted: ResolvedColorMode): ResolvedColorMode {
  return meta.modes.includes(wanted) ? wanted : (meta.modes[0] ?? 'light');
}

export function applyVisualTheme(
  visualTheme: unknown,
  modePref: ColorModePreference = 'auto',
): { theme: string; mode: ResolvedColorMode } {
  const normalized = normalizeVisualTheme(visualTheme);
  const activeMeta = getVisualThemeMeta(normalized);
  const mode = modeForTheme(activeMeta, resolveColorMode(modePref));

  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', activeMeta.id);
    document.documentElement.setAttribute('data-mode', mode);
    void getThemeEngine().then((engine) => {
      engine.setTheme(activeMeta.id);
      engine.setColorMode(modePref);
    });
  }

  try {
    localStorage.setItem('ui-theme', activeMeta.id);
    localStorage.setItem('ui-color-mode', modePref);
  } catch {
    // Ignore storage errors in restricted contexts
  }

  return { theme: activeMeta.id, mode };
}

export function watchSystemColorMode(onChange: (mode: ResolvedColorMode) => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  const listener = (e?: MediaQueryListEvent) => {
    onChange((e?.matches ?? mql.matches) ? 'dark' : 'light');
  };
  mql.addEventListener('change', listener);
  return () => mql.removeEventListener('change', listener);
}

/**
 * Deterministic FNV-1a hash of a category id into `[0, paletteSize)`.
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
