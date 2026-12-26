import { afterEach, describe, expect, it, vi } from 'vitest';

import manifest from '../../../vendor/ui-themes/themes/manifest.json';
import { ThemeEngine } from '../../../vendor/ui-themes/js/theme-engine.js';
import { mountAppearance } from '../../../vendor/ui-themes/js/appearance.js';
import { bindThemeEngine, categoryRibbonIndex, DEFAULT_VISUAL_THEME } from '../theme';
import { DEFAULT_APP_CONFIG, SYNCABLE_COLLECTIONS } from '../../types/schemas';

function stubDevice(initialDark = false) {
  let matches = initialDark;
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return matches;
    },
    media: query,
    onchange: null,
    addEventListener: (_event: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_event: string, listener: () => void) => listeners.delete(listener),
    addListener: (listener: () => void) => listeners.add(listener),
    removeListener: (listener: () => void) => listeners.delete(listener),
    dispatchEvent: () => false,
  }));
  return {
    set(next: boolean) {
      matches = next;
      for (const listener of listeners) listener();
    },
  };
}

async function makeEngine(): Promise<ThemeEngine> {
  const engine = new ThemeEngine({ basePath: './vendor/ui-themes' });
  await engine.init(manifest);
  return engine;
}

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-mode');
  vi.unstubAllGlobals();
});

describe('visual theme adapter', () => {
  it('seeds the engine from AppConfig and resolves legacy aliases', async () => {
    const engine = await makeEngine();
    const binding = bindThemeEngine(engine);

    binding.apply('monograph-index', 'dark');
    expect(engine.getState()).toMatchObject({
      themeId: 'monograph',
      activeId: 'monograph',
      mode: 'dark',
    });
    expect(document.documentElement.getAttribute('data-theme')).toBe('monograph');
    expect(document.documentElement.getAttribute('data-mode')).toBe('dark');

    // A night-only theme keeps its dark mode even when day is wanted.
    binding.apply('magic', 'light');
    expect(engine.getState()).toMatchObject({ themeId: 'magic', activeId: 'magic', mode: 'dark' });

    binding.destroy();
    engine.destroy();
  });

  it('mirrors control and other-tab changes but not its own seeding', async () => {
    const engine = await makeEngine();
    const onState = vi.fn();
    const onUserChange = vi.fn();
    const binding = bindThemeEngine(engine, { onState, onUserChange });

    binding.apply('earthy-forest', 'light');
    expect(onState).toHaveBeenCalled();
    expect(onUserChange).not.toHaveBeenCalled();

    engine.setTheme('flowery');
    expect(onUserChange).toHaveBeenCalledTimes(1);
    expect(onUserChange.mock.calls[0]?.[0]).toMatchObject({ themeId: 'flowery' });

    binding.destroy();
    engine.setTheme('magic');
    expect(onUserChange).toHaveBeenCalledTimes(1);
    engine.destroy();
  });

  it('follows the device in auto mode and re-applies when it changes', async () => {
    const device = stubDevice(false);
    const engine = await makeEngine();
    const binding = bindThemeEngine(engine);

    binding.apply('monograph', 'auto');
    expect(engine.getState()).toMatchObject({ colorMode: 'auto', mode: 'light' });

    device.set(true);
    expect(engine.getState()).toMatchObject({ colorMode: 'auto', mode: 'dark' });
    expect(document.documentElement.getAttribute('data-mode')).toBe('dark');

    binding.destroy();
    engine.destroy();
  });

  it('re-applies a saved choice written by another tab', async () => {
    const engine = await makeEngine();
    const onUserChange = vi.fn();
    const binding = bindThemeEngine(engine, { onUserChange });
    binding.apply('earthy-forest', 'light');

    localStorage.setItem('ui-theme', 'flowery');
    window.dispatchEvent(new StorageEvent('storage', { key: 'ui-theme', newValue: 'flowery' }));

    expect(engine.getState().themeId).toBe('flowery');
    expect(onUserChange).toHaveBeenLastCalledWith(expect.objectContaining({ themeId: 'flowery' }));

    binding.destroy();
    engine.destroy();
  });

  it('drives the standard controls through the shared appearance view', async () => {
    const engine = await makeEngine();
    const themeSelect = document.createElement('select');
    const modeControl = document.createElement('select');
    const cycleButton = document.createElement('button');
    const modeButton = document.createElement('button');
    const view = mountAppearance(engine, { themeSelect, modeControl, cycleButton, modeButton });

    expect(themeSelect.options).toHaveLength(5);
    expect([...modeControl.options].map((option) => option.value)).toEqual([
      'auto',
      'light',
      'dark',
    ]);

    cycleButton.click();
    expect(engine.getState().themeId).toBe('monograph');

    modeButton.click();
    expect(engine.getState().colorMode).toBe('dark');

    engine.setTheme('magic');
    expect(modeButton.hidden).toBe(true);

    themeSelect.value = 'flowery';
    themeSelect.dispatchEvent(new Event('change'));
    expect(engine.getState().themeId).toBe('flowery');

    view.destroy();
    engine.destroy();
  });

  it('hashes category ids deterministically into [0, paletteSize)', () => {
    const a = categoryRibbonIndex('cat-daily-ops', 6);
    const b = categoryRibbonIndex('cat-daily-ops', 6);
    expect(a).toBe(b);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(6);
  });

  it('keeps visual_theme local-only in AppConfig and out of syncable collections', () => {
    expect(DEFAULT_APP_CONFIG.visual_theme).toBe(DEFAULT_VISUAL_THEME);
    expect(SYNCABLE_COLLECTIONS).not.toContain('config');
    expect(SYNCABLE_COLLECTIONS).not.toContain('visual_theme');
  });
});
