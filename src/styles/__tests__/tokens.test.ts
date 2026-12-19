import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, '..', '..', '..');
const VENDOR_DIR = join(REPO_ROOT, 'vendor', 'ui-themes');
const HUB_TOKENS_CSS = readFileSync(join(HERE, '..', 'tokens.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

describe('tokens.css ui-themes 2.0 contract', () => {
  it('vendors all 4 ui-themes packs with their mode blocks', () => {
    const expected: Array<[string, Array<'light' | 'dark'>]> = [
      ['earthy-forest', ['light', 'dark']],
      ['monograph', ['light', 'dark']],
      ['flowery', ['light', 'dark']],
      ['magic', ['dark']],
    ];

    for (const [id, schemes] of expected) {
      const css = readFileSync(join(VENDOR_DIR, 'themes', id, 'tokens.css'), 'utf8');
      expect(css).toContain(`[data-theme="${id}"]`);
      for (const scheme of schemes) {
        expect(css).toContain(`color-scheme: ${scheme};`);
      }
      expect(css).toContain('--theme-color:');
      expect(css).toContain('--bg-canvas:');
      expect(css).toContain('--accent-ink:');
    }
  });

  it('bridges required Hub semantic, header, section, and motion tokens in src/styles/tokens.css', () => {
    for (const key of [
      '--bg-app',
      '--bg-card',
      '--text-main',
      '--border-control',
      '--focus-color',
      '--surface-header',
      '--on-header',
      '--section-links',
      '--section-tasks',
      '--section-notes',
      '--accent-primary',
      '--accent-success',
      '--accent-danger',
      '--dur-state',
      '--ease-state',
    ]) {
      expect(HUB_TOKENS_CSS).toContain(`${key}:`);
    }
  });

  it('imports ui-themes contract and core without hardcoding theme packs', () => {
    expect(HUB_TOKENS_CSS).toContain('vendor/ui-themes/tokens/contract.css');
    expect(HUB_TOKENS_CSS).toContain('vendor/ui-themes/tokens/core.css');
    expect(HUB_TOKENS_CSS).not.toMatch(/vendor\/ui-themes\/themes\/.+\/tokens\.css/);
  });
});
