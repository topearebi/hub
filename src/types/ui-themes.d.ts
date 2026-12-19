declare module '*/vendor/ui-themes/js/theme-engine.js' {
  export interface ThemeEngineOptions {
    basePath?: string;
    appGlyphSvg?: string | null;
  }

  export interface ThemeRecord {
    id: string;
    name: string;
    modes: readonly string[];
  }

  export interface ThemeEngineState {
    themeId: string;
    nightThemeId: string | null;
    colorMode: 'auto' | 'light' | 'dark';
    activeId: string;
    mode: 'light' | 'dark';
    theme: ThemeRecord;
  }

  export class ThemeEngine {
    constructor(options?: ThemeEngineOptions);
    init(manifestData?: unknown): Promise<ThemeEngineState>;
    setTheme(id: string): ThemeEngineState;
    setNightTheme(id: string | null): ThemeEngineState;
    setColorMode(mode: 'auto' | 'light' | 'dark'): ThemeEngineState;
    getThemes(): ThemeRecord[];
    getState(): ThemeEngineState;
    syncBrowserChrome(): void;
    destroy(): void;
  }
}

declare module '*/vendor/ui-themes/js/appearance.js' {
  export interface AppearanceTheme {
    id: string;
    name: string;
    modes: readonly string[];
  }

  export interface AppearanceEngine {
    getThemes(): AppearanceTheme[];
    getState(): {
      themeId: string;
      nightThemeId: string | null;
      colorMode: 'auto' | 'light' | 'dark';
      activeId: string;
      mode: 'light' | 'dark';
      theme: AppearanceTheme;
    };
    setTheme(id: string): unknown;
    setNightTheme(id: string | null): unknown;
    setColorMode(mode: 'auto' | 'light' | 'dark'): unknown;
  }

  export interface AppearanceLabels {
    theme?: string;
    mode?: string;
    modeAuto?: string;
    modeLight?: string;
    modeDark?: string;
    nightTheme?: string;
    nightNone?: string;
    cycle?: string;
    toggleMode?: string;
  }

  export interface AppearanceControls {
    themeSelect?: HTMLSelectElement | null;
    modeControl?: HTMLSelectElement | null;
    nightSelect?: HTMLSelectElement | null;
    cycleButton?: HTMLButtonElement | null;
    modeButton?: HTMLButtonElement | null;
    labels?: AppearanceLabels;
  }

  export const DEFAULT_LABELS: Required<AppearanceLabels>;
  export function themeOptions(
    themes: readonly AppearanceTheme[],
  ): Array<{ value: string; label: string }>;
  export function nightOptions(
    themes: readonly AppearanceTheme[],
    labels?: AppearanceLabels,
  ): Array<{ value: string; label: string }>;
  export function modeOptions(labels?: AppearanceLabels): Array<{ value: string; label: string }>;
  export function fillSelect(
    select: HTMLSelectElement,
    options: Array<{ value: string; label: string }>,
  ): void;
  export function mountAppearance(engine: AppearanceEngine, controls?: AppearanceControls): {
    destroy: () => void;
  };
}
