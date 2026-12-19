/**
 * Vitest global setup.
 *
 * `fake-indexeddb/auto` installs an in-memory IndexedDB implementation onto the
 * global scope so the data engine can be exercised in CI without a real browser.
 */
import 'fake-indexeddb/auto';

/**
 * jsdom does not implement `<canvas>`. axe-core probes `getContext` for its
 * icon-ligature detection (Phase 11 a11y gate); returning `null` makes the probe
 * a no-op instead of logging a "Not implemented" error on every run.
 */
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = (() =>
    null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
}

/**
 * jsdom does not implement `window.matchMedia`. The vendored `ui-themes` engine
 * calls it to follow the device colour scheme, so install a no-op default;
 * tests can still `vi.stubGlobal('matchMedia', ...)` to override it.
 */
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = ((query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as unknown) as typeof window.matchMedia;
}
