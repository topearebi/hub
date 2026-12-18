import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  applyVisualTheme,
  categoryRibbonIndex,
  DEFAULT_VISUAL_THEME,
  nextVisualTheme,
  watchSystemColorMode,
} from '../theme';
import { DEFAULT_APP_CONFIG, SYNCABLE_COLLECTIONS } from '../../types/schemas';

describe('visual theme controller', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-mode');
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    meta.setAttribute('content', '#000000');
    document.head.replaceChildren(meta);
  });

  it('sets orthogonal data-theme and resolved data-mode attributes', () => {
    const res = applyVisualTheme('tabbed-manual', 'dark');
    expect(res).toEqual({ theme: 'tabbed-manual', mode: 'dark' });
    expect(document.documentElement.getAttribute('data-theme')).toBe('tabbed-manual');
    expect(document.documentElement.getAttribute('data-mode')).toBe('dark');
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
      '#09090b',
    );
  });

  it('falls back to DEFAULT_VISUAL_THEME for unknown theme ids', () => {
    const res = applyVisualTheme('nonexistent-theme', 'light');
    expect(res.theme).toBe(DEFAULT_VISUAL_THEME);
    expect(document.documentElement.getAttribute('data-theme')).toBe(DEFAULT_VISUAL_THEME);
    expect(document.documentElement.getAttribute('data-mode')).toBe('light');
  });

  it('re-resolves data-mode live when matchMedia changes in auto mode', () => {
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

    applyVisualTheme('monograph-index', 'auto');
    expect(document.documentElement.getAttribute('data-mode')).toBe('light');

    const unsub = watchSystemColorMode(() => {
      applyVisualTheme('monograph-index', 'auto');
    });

    matches = true;
    for (const fn of listeners) fn();
    expect(document.documentElement.getAttribute('data-mode')).toBe('dark');
    unsub();
    vi.unstubAllGlobals();
  });

  it('cycles through registered visual themes', () => {
    expect(nextVisualTheme('monograph-index')).toBe('tabbed-manual');
    expect(nextVisualTheme('tabbed-manual')).toBe('reading-lamp');
    expect(nextVisualTheme('reading-lamp')).toBe('monograph-index');
  });

  it('hashes category ids deterministically into [0, paletteSize)', () => {
    const a = categoryRibbonIndex('cat-daily-ops', 6);
    const b = categoryRibbonIndex('cat-daily-ops', 6);
    expect(a).toBe(b);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(6);
  });

  it('keeps visual_theme local-only in AppConfig and out of syncable collections', () => {
    expect(DEFAULT_APP_CONFIG.visual_theme).toBe('monograph-index');
    expect(SYNCABLE_COLLECTIONS).not.toContain('config');
    expect(SYNCABLE_COLLECTIONS).not.toContain('visual_theme');
  });
});
