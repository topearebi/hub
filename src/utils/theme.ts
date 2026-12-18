/**
 * Hub visual-theme controller
 * ---------------------------
 * Powered by `ui-themes` v1.0.0 (`vendor/ui-themes/themes/manifest.json`).
 * Keeps Hub's `AppConfig` theme preference, `localStorage['ui-theme']` (for
 * pre-paint `public/theme-init.js`), `<meta name="theme-color">`, and
 * `document.documentElement` attributes in sync.
 */

import manifest from '../../vendor/ui-themes/themes/manifest.json';

export type ColorModePreference = 'auto' | 'light' | 'dark';
export type ResolvedColorMode = 'light' | 'dark';

export interface VisualThemeMeta {
  readonly id: string;
  readonly label: string;
  readonly name: string;
  readonly mode: ResolvedColorMode;
  readonly pair: string;
}

const LEGACY_ALIASES: Readonly<Record<string, string>> = {
  ...manifest.aliases,
  'monograph-index': 'monograph',
  'tabbed-manual': 'earthy-forest',
  'reading-lamp': 'flowery',
};

export const DEFAULT_VISUAL_THEME: string = manifest.defaultLight || 'earthy-forest';
export const DEFAULT_DARK_THEME: string = manifest.defaultDark || 'magic';

export const VISUAL_THEMES: readonly VisualThemeMeta[] = Object.freeze(
  manifest.themes.map((t) =>
    Object.freeze({
      id: t.id,
      label: t.name,
      name: t.name,
      mode: t.mode === 'dark' ? 'dark' : 'light',
      pair: t.pair,
    }),
  ),
);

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

function syncBrowserChrome(): void {
  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') return;
  const cs = getComputedStyle(document.documentElement);
  const themeColor = cs.getPropertyValue('--theme-color').trim();
  if (!themeColor) return;

  document.documentElement.style.backgroundColor = themeColor;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', themeColor);
  }
}

export function applyVisualTheme(
  visualTheme: unknown,
  modePref: ColorModePreference = 'auto',
): { theme: string; mode: ResolvedColorMode } {
  const normalized = normalizeVisualTheme(visualTheme);
  const meta = getVisualThemeMeta(normalized);
  const resolvedMode = resolveColorMode(modePref);

  // When the user explicitly requests dark mode on a light theme (or OS is dark
  // in auto mode), switch to its paired dark theme; otherwise use the selected theme.
  const activeId =
    resolvedMode === 'dark' && meta.mode === 'light'
      ? normalizeVisualTheme(meta.pair || DEFAULT_DARK_THEME)
      : resolvedMode === 'light' && meta.mode === 'dark' && modePref === 'light'
        ? normalizeVisualTheme(meta.pair || DEFAULT_VISUAL_THEME)
        : meta.id;

  const activeMeta = getVisualThemeMeta(activeId);

  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', activeMeta.id);
    document.documentElement.setAttribute('data-mode', activeMeta.mode);
    syncBrowserChrome();
  }

  try {
    localStorage.setItem(
      'ui-theme',
      modePref === 'auto' && activeMeta.id === DEFAULT_VISUAL_THEME ? 'auto' : activeMeta.id,
    );
  } catch {
    // Ignore storage errors in restricted contexts
  }

  return { theme: activeMeta.id, mode: activeMeta.mode };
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
