/**
 * Hub visual-theme wrapper.
 *
 * Re-exports the portable theme controller vendored from `ui-themes`
 * (`src/vendor/themes/theme-controller.js`) and adds Hub-specific helpers.
 */

export {
  DEFAULT_VISUAL_THEME,
  VISUAL_THEMES,
  applyVisualTheme,
  getVisualThemeMeta,
  isVisualThemeId,
  nextVisualTheme,
  normalizeVisualTheme,
  resolveColorMode,
  watchSystemColorMode,
} from '../vendor/themes/theme-controller.js';

export type {
  ColorModePreference,
  ResolvedColorMode,
  VisualThemeMeta,
} from '../vendor/themes/theme-controller.js';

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
