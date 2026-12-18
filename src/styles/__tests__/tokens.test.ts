import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const HERE = dirname(fileURLToPath(import.meta.url));
const CSS = readFileSync(join(HERE, '..', '..', 'vendor', 'themes', 'themes.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);
const COMPONENTS_CSS = readFileSync(join(HERE, '..', 'components.css'), 'utf8');
const LAYOUT_CSS = readFileSync(join(HERE, '..', 'layout.css'), 'utf8');

interface Block {
  selector: string;
  body: string;
}

function ruleBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let i = 0;
  while (i < source.length) {
    const open = source.indexOf('{', i);
    if (open === -1) break;
    const selector = source.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < source.length && depth > 0) {
      if (source[j] === '{') depth += 1;
      else if (source[j] === '}') depth -= 1;
      j += 1;
    }
    blocks.push({ selector, body: source.slice(open + 1, j - 1) });
    i = j;
  }
  return blocks;
}

function findRule(source: string, predicate: (selector: string) => boolean): string | null {
  for (const block of ruleBlocks(source)) {
    if (block.selector.startsWith('@media')) {
      const inner = findRule(block.body, predicate);
      if (inner) return inner;
    } else if (predicate(block.selector)) {
      return block.body;
    }
  }
  return null;
}

function parseDecls(body: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const decl of body.split(';')) {
    const match = decl.match(/^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*$/);
    if (match && match[1] !== undefined && match[2] !== undefined) {
      map[match[1]] = match[2];
    }
  }
  return map;
}

describe('tokens.css multi-theme contract', () => {
  it('defines light and dark packs for monograph-index, tabbed-manual, and reading-lamp', () => {
    const monoLight = parseDecls(
      findRule(CSS, (s) => s.includes("[data-theme='monograph-index']") && !s.includes('dark')) ??
        '',
    );
    const monoDark = parseDecls(
      findRule(CSS, (s) => s.includes("[data-theme='monograph-index'][data-mode='dark']")) ?? '',
    );
    const manualLight = parseDecls(
      findRule(CSS, (s) => s === "[data-theme='tabbed-manual']") ?? '',
    );
    const manualDark = parseDecls(
      findRule(CSS, (s) => s === "[data-theme='tabbed-manual'][data-mode='dark']") ?? '',
    );
    const lampLight = parseDecls(findRule(CSS, (s) => s === "[data-theme='reading-lamp']") ?? '');
    const lampDark = parseDecls(
      findRule(CSS, (s) => s === "[data-theme='reading-lamp'][data-mode='dark']") ?? '',
    );

    expect(Object.keys(monoLight).length).toBeGreaterThan(20);
    expect(Object.keys(monoDark).length).toBeGreaterThan(20);
    expect(Object.keys(manualLight).length).toBeGreaterThan(20);
    expect(Object.keys(manualDark).length).toBeGreaterThan(20);
    expect(Object.keys(lampLight).length).toBeGreaterThan(20);
    expect(Object.keys(lampDark).length).toBeGreaterThan(20);
  });

  it('defines required semantic, shell-header, section-context, and focus tokens', () => {
    const base = parseDecls(findRule(CSS, (s) => s === ':root') ?? '');
    const mono = parseDecls(
      findRule(CSS, (s) => s.includes("[data-theme='monograph-index']") && !s.includes('dark')) ??
        '',
    );
    const merged = { ...base, ...mono };
    for (const key of [
      '--border-control',
      '--focus-color',
      '--surface-header',
      '--on-header',
      '--section-links',
      '--section-tasks',
      '--section-notes',
      '--accent-primary',
      '--accent-success',
      '--accent-warning',
      '--accent-danger',
      '--dur-state',
      '--ease-state',
    ]) {
      expect(merged[key]).toBeDefined();
    }
    expect(merged['--focus-ring']).toContain('--focus-color');
  });

  it('sets color-scheme across light and dark packs', () => {
    expect(findRule(CSS, (s) => s === ':root')).toContain('color-scheme: light');
    expect(
      findRule(CSS, (s) => s.includes("[data-theme='monograph-index'][data-mode='dark']")),
    ).toContain('color-scheme: dark');
    expect(findRule(CSS, (s) => s === "[data-theme='tabbed-manual']")).toContain(
      'color-scheme: light',
    );
    expect(findRule(CSS, (s) => s === "[data-theme='tabbed-manual'][data-mode='dark']")).toContain(
      'color-scheme: dark',
    );
  });

  it('contains zero legacy hue-named tokens in tokens.css, components.css, or layout.css', () => {
    const legacy = [
      '--accent-terracotta',
      '--accent-sage',
      '--accent-amber',
      '--bg-primary',
      '--bg-surface',
      '--text-primary',
      '--text-secondary',
      '--accent-warm',
    ];
    for (const token of legacy) {
      expect(CSS).not.toContain(token);
      expect(COMPONENTS_CSS).not.toContain(token);
      expect(LAYOUT_CSS).not.toContain(token);
    }
  });
});
