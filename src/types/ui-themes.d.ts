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
