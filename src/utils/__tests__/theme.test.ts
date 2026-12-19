import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  applyVisualTheme,
  categoryRibbonIndex,
  DEFAULT_VISUAL_THEME,
  nextVisualTheme,
  normalizeVisualTheme,
  watchSystemColorMode,
} from '../theme';
import { DEFAULT_APP_CONFIG, SYNCABLE_COLLECTIONS } from '../../types/schemas';

describe('visual theme controller', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-mode');
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    meta.setAttribute('content', '#f3f2e9');
    document.head.replaceChildren(meta);
  });

  it('resolves the mode from the chosen theme and the wanted mode', () => {
    const darkEarthy = applyVisualTheme('earthy-forest', 'dark');
    expect(darkEarthy).toEqual({ theme: 'earthy-forest', mode: 'dark' });
    expect(document.documentElement.getAttribute('data-theme')).toBe('earthy-forest');
    expect(document.documentElement.getAttribute('data-mode')).toBe('dark');

    // magic is night-only, so a wanted light mode still shows dark.
    const lightMagic = applyVisualTheme('magic', 'light');
    expect(lightMagic).toEqual({ theme: 'magic', mode: 'dark' });
    expect(document.documentElement.getAttribute('data-theme')).toBe('magic');
    expect(document.documentElement.getAttribute('data-mode')).toBe('dark');
  });

  it('maps legacy and manifest theme aliases cleanly', () => {
    expect(normalizeVisualTheme('monograph-index')).toBe('monograph');
    expect(normalizeVisualTheme('tabbed-manual')).toBe('earthy-forest');
    expect(normalizeVisualTheme('reading-lamp')).toBe('flowery');
    expect(normalizeVisualTheme('magic-midnight')).toBe('magic');
  });

  it('falls back to DEFAULT_VISUAL_THEME for unknown theme ids', () => {
    const res = applyVisualTheme('nonexistent-theme', 'light');
    expect(res.theme).toBe(DEFAULT_VISUAL_THEME);
    expect(document.documentElement.getAttribute('data-theme')).toBe(DEFAULT_VISUAL_THEME);
    expect(document.documentElement.getAttribute('data-mode')).toBe('light');
  });

  it('follows the device in auto mode for a theme that has both modes', () => {
    let matches = false;
    const listeners: Array<() => void> = [];
    vi.stubGlobal('matchMedia', () => ({
      get matches() {
        return matches;
      },
      addEventListener: (_event: string, fn: () => void) => {
        listeners.push(fn);
      },
      removeEventListener: () => {
        listeners.length = 0;
      },
    }));

    applyVisualTheme('monograph', 'auto');
    expect(document.documentElement.getAttribute('data-theme')).toBe('monograph');
    expect(document.documentElement.getAttribute('data-mode')).toBe('light');

    const unsub = watchSystemColorMode(() => {
      applyVisualTheme('monograph', 'auto');
    });

    matches = true;
    for (const fn of listeners) fn();
    expect(document.documentElement.getAttribute('data-theme')).toBe('monograph');
    expect(document.documentElement.getAttribute('data-mode')).toBe('dark');
    unsub();
    vi.unstubAllGlobals();
  });

  it('cycles through registered ui-themes v1.0.0 themes', () => {
    expect(nextVisualTheme('earthy-forest')).toBe('monograph');
    expect(nextVisualTheme('monograph')).toBe('flowery');
    expect(nextVisualTheme('flowery')).toBe('magic');
    expect(nextVisualTheme('magic')).toBe('earthy-forest');
  });

  it('hashes category ids deterministically into [0, paletteSize)', () => {
    const a = categoryRibbonIndex('cat-daily-ops', 6);
    const b = categoryRibbonIndex('cat-daily-ops', 6);
    expect(a).toBe(b);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(6);
  });

  it('keeps visual_theme local-only in AppConfig and out of syncable collections', () => {
    expect(DEFAULT_APP_CONFIG.visual_theme).toBe('earthy-forest');
    expect(SYNCABLE_COLLECTIONS).not.toContain('config');
    expect(SYNCABLE_COLLECTIONS).not.toContain('visual_theme');
  });
});
