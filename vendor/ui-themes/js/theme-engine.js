// js/theme-engine.js — ui-themes v1.0.0 Runtime Engine (zero dependencies)

const STORAGE_KEYS = {
  mode: 'ui-theme',            // Theme ID or "auto"
  lightSlot: 'ui-theme-light', // User's preferred light theme for OS Auto
  darkSlot: 'ui-theme-dark',   // User's preferred dark theme for OS Auto
};

const CACHE_PREFIX = 'ui-themes-v';

export class ThemeEngine {
  #basePath;
  #manifest = null;
  #appGlyphSvg = null;
  #defaultTheme = null;
  #mql = null;
  #onOsChange = null;
  #activeId = null;

  /**
   * @param {object} [options]
   * @param {string} [options.basePath='./vendor/ui-themes'] Base URL to vendored ui-themes folder
   * @param {string} [options.defaultTheme] Fallback theme ID (overrides manifest default)
   * @param {string} [options.appGlyphSvg] Monochrome SVG markup using {{bg}} and {{accent}} tokens for dynamic favicon
   */
  constructor({ basePath = './vendor/ui-themes', defaultTheme = null, appGlyphSvg = null } = {}) {
    this.#basePath = basePath.replace(/\/+$/, '');
    this.#defaultTheme = defaultTheme;
    this.#appGlyphSvg = appGlyphSvg;
  }

  /** Load manifest, purge stale runtime caches, bind OS listener, and apply initial theme. */
  async init(manifestData = null) {
    this.#manifest = manifestData || await this.#fetchManifest();
    await this.#purgeOldCaches();

    if (typeof window !== 'undefined' && window.matchMedia) {
      this.#mql = window.matchMedia('(prefers-color-scheme: dark)');
      this.#onOsChange = () => {
        if (this.getPreference() === 'auto') {
          this.#applyResolved(this.#resolveAutoTheme());
        }
      };
      this.#mql.addEventListener('change', this.#onOsChange);
    }

    const pref = this.getPreference();
    const target = pref === 'auto' ? this.#resolveAutoTheme() : this.#resolveThemeId(pref);
    await this.#applyResolved(target);
    return this.getState();
  }

  /** Switch to a specific theme ID or "auto" (Follow OS). */
  async setTheme(idOrAuto) {
    if (!this.#manifest) throw new Error('ThemeEngine: call init() before setTheme().');

    if (idOrAuto === 'auto') {
      this.#writeStorage(STORAGE_KEYS.mode, 'auto');
      await this.#applyResolved(this.#resolveAutoTheme());
      return this.getState();
    }

    const resolvedId = this.#resolveThemeId(idOrAuto);
    const meta = this.#getThemeMeta(resolvedId);

    this.#writeStorage(STORAGE_KEYS.mode, resolvedId);
    if (meta?.mode === 'light') this.#writeStorage(STORAGE_KEYS.lightSlot, resolvedId);
    if (meta?.mode === 'dark') this.#writeStorage(STORAGE_KEYS.darkSlot, resolvedId);

    await this.#applyResolved(resolvedId);
    return this.getState();
  }

  /** Set the Light or Dark slot used when preference is "auto". */
  async setAutoSlot(mode, themeId) {
    if (mode !== 'light' && mode !== 'dark') return;
    const resolvedId = this.#resolveThemeId(themeId);
    const meta = this.#getThemeMeta(resolvedId);
    if (!meta || meta.mode !== mode) return;

    const key = mode === 'dark' ? STORAGE_KEYS.darkSlot : STORAGE_KEYS.lightSlot;
    this.#writeStorage(key, resolvedId);

    if (this.getPreference() === 'auto') {
      await this.#applyResolved(this.#resolveAutoTheme());
    }
  }

  getPreference() {
    return this.#readStorage(STORAGE_KEYS.mode) || 'auto';
  }

  getActiveTheme() {
    return this.#getThemeMeta(this.#activeId);
  }

  getThemes() {
    return this.#manifest?.themes ? [...this.#manifest.themes] : [];
  }

  getState() {
    return {
      preference: this.getPreference(),
      activeId: this.#activeId,
      active: this.getActiveTheme(),
      lightSlot: this.#resolveSlot('light'),
      darkSlot: this.#resolveSlot('dark'),
    };
  }

  destroy() {
    if (this.#mql && this.#onOsChange) {
      this.#mql.removeEventListener('change', this.#onOsChange);
    }
  }

  async #fetchManifest() {
    const res = await fetch(`${this.#basePath}/themes/manifest.json`);
    if (!res.ok) throw new Error(`ThemeEngine: failed to load manifest (${res.status})`);
    return res.json();
  }

  #resolveThemeId(rawId) {
    if (!rawId) return this.#fallbackId();
    const aliased = this.#manifest?.aliases?.[rawId] || rawId;
    if (this.#getThemeMeta(aliased)) {
      if (aliased !== rawId && this.#readStorage(STORAGE_KEYS.mode) === rawId) {
        this.#writeStorage(STORAGE_KEYS.mode, aliased);
      }
      return aliased;
    }
    return this.#fallbackId();
  }

  #resolveAutoTheme() {
    const isDark = Boolean(this.#mql?.matches);
    return this.#resolveSlot(isDark ? 'dark' : 'light');
  }

  #resolveSlot(mode) {
    const key = mode === 'dark' ? STORAGE_KEYS.darkSlot : STORAGE_KEYS.lightSlot;
    const saved = this.#readStorage(key);
    const resolved = saved ? this.#manifest?.aliases?.[saved] || saved : null;
    const meta = this.#getThemeMeta(resolved);
    if (meta && meta.mode === mode) return meta.id;

    const manifestDefault = mode === 'dark'
      ? this.#manifest?.defaultDark
      : this.#manifest?.defaultLight;

    if (this.#getThemeMeta(manifestDefault)) return manifestDefault;
    return this.#fallbackId();
  }

  #fallbackId() {
    if (this.#defaultTheme && this.#getThemeMeta(this.#defaultTheme)) {
      return this.#defaultTheme;
    }
    if (this.#manifest?.defaultLight && this.#getThemeMeta(this.#manifest.defaultLight)) {
      return this.#manifest.defaultLight;
    }
    return this.#manifest?.themes?.[0]?.id || 'earthy-forest';
  }

  #getThemeMeta(id) {
    return this.#manifest?.themes?.find((t) => t.id === id) || null;
  }

  async #applyResolved(themeId) {
    const meta = this.#getThemeMeta(themeId);
    if (!meta) return;

    await this.#ensureThemeStylesheet(meta);
    document.documentElement.setAttribute('data-theme', meta.id);
    this.#activeId = meta.id;

    requestAnimationFrame(() => {
      this.syncBrowserChrome();
    });

    this.#lazyCacheAssets(meta);

    window.dispatchEvent(new CustomEvent('ui-theme:change', {
      detail: this.getState(),
    }));
  }

  #ensureThemeStylesheet(meta) {
    const href = `${this.#basePath}/${meta.assets.tokens}`;
    const existing = document.querySelector(`link[data-ui-theme="${meta.id}"]`)
      || document.querySelector(`link[rel="stylesheet"][href$="${meta.assets.tokens}"]`);

    if (existing) return Promise.resolve();

    return new Promise((resolve) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.dataset.uiTheme = meta.id;
      link.onload = () => resolve();
      link.onerror = () => resolve();
      document.head.appendChild(link);
    });
  }

  async #lazyCacheAssets(meta) {
    if (typeof caches === 'undefined' || !this.#manifest?.version) return;
    const urls = [meta.assets?.font, meta.assets?.motifs]
      .filter(Boolean)
      .map((p) => `${this.#basePath}/${p}`);

    if (urls.length === 0) return;

    try {
      const cache = await caches.open(`${CACHE_PREFIX}${this.#manifest.version}`);
      await Promise.all(urls.map(async (url) => {
        const hit = await cache.match(url);
        if (hit) return;
        const res = await fetch(url, { credentials: 'same-origin' });
        if (res.ok && res.type === 'basic') {
          await cache.put(url, res.clone());
        }
      }));
    } catch {
      // Offline or storage restricted; keep system fallbacks active
    }
  }

  async #purgeOldCaches() {
    if (typeof caches === 'undefined' || !this.#manifest?.version) return;
    const current = `${CACHE_PREFIX}${this.#manifest.version}`;
    try {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== current)
          .map((k) => caches.delete(k))
      );
    } catch {
      // Ignore cache cleanup errors in restricted contexts
    }
  }

  syncBrowserChrome() {
    const cs = getComputedStyle(document.documentElement);
    const themeColor = cs.getPropertyValue('--theme-color').trim();
    const bgCanvas = cs.getPropertyValue('--bg-canvas').trim() || themeColor;
    const accent = cs.getPropertyValue('--accent').trim();

    if (themeColor) {
      document.documentElement.style.backgroundColor = themeColor;
      this.#updateThemeColorMeta(themeColor);
    }

    if (this.#appGlyphSvg) {
      const link = document.getElementById('ui-favicon');
      if (link) {
        const svg = this.#appGlyphSvg
          .replaceAll('{{bg}}', bgCanvas)
          .replaceAll('{{accent}}', accent);
        link.setAttribute('href', `data:image/svg+xml,${encodeURIComponent(svg)}`);
      }
    }
  }

  #updateThemeColorMeta(hex) {
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', hex);
    requestAnimationFrame(() => {
      meta.setAttribute('content', hex);
    });
  }

  #readStorage(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  #writeStorage(key, value) {
    try { localStorage.setItem(key, value); } catch { /* ignore */ }
  }
}
