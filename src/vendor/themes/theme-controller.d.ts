export type ColorModePreference = 'auto' | 'light' | 'dark';
export type ResolvedColorMode = 'light' | 'dark';

export interface VisualThemeMeta {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly themeColor: {
    readonly light: string;
    readonly dark: string;
  };
}

export declare const DEFAULT_VISUAL_THEME: string;
export declare const VISUAL_THEMES: readonly VisualThemeMeta[];

export declare function isVisualThemeId(value: unknown): value is string;
export declare function normalizeVisualTheme(value: unknown): string;
export declare function getVisualThemeMeta(id: unknown): VisualThemeMeta;
export declare function nextVisualTheme(current: unknown): string;
export declare function resolveColorMode(pref: ColorModePreference): ResolvedColorMode;
export declare function applyVisualTheme(
  visualTheme: unknown,
  modePref?: ColorModePreference,
): { theme: string; mode: ResolvedColorMode };
export declare function watchSystemColorMode(onChange: () => void): () => void;
