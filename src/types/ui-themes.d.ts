declare module '*/vendor/ui-themes/js/theme-engine.js' {
  export interface ThemeEngineOptions {
    basePath?: string;
    defaultTheme?: string | null;
    appGlyphSvg?: string | null;
  }

  export interface ThemeEngineState {
    preference: string;
    activeId: string | null;
    active: { id: string; name: string; mode: string; pair: string } | null;
    lightSlot: string;
    darkSlot: string;
  }

  export class ThemeEngine {
    constructor(options?: ThemeEngineOptions);
    init(manifestData?: unknown): Promise<ThemeEngineState>;
    setTheme(idOrAuto: string): Promise<ThemeEngineState>;
    setAutoSlot(mode: 'light' | 'dark', themeId: string): Promise<void>;
    getPreference(): string;
    getActiveTheme(): ThemeEngineState['active'];
    getThemes(): Array<{ id: string; name: string; mode: string; pair: string }>;
    getState(): ThemeEngineState;
    syncBrowserChrome(): void;
    destroy(): void;
  }
}
