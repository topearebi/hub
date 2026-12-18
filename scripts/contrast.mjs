#!/usr/bin/env node
/**
 * Hub — multi-theme token contrast verifier.
 *
 * Parses `src/styles/tokens.css`, resolves every `theme × mode × prefers-contrast`
 * combination (`monograph-index`, `tabbed-manual` × `light`, `dark` × default,
 * `prefers-contrast: more`), and verifies:
 *   - text pairs >= 4.5:1 (WCAG 1.4.3)
 *   - control boundaries and focus indicators >= 3:1 (WCAG 1.4.11 / 2.4.13)
 *   - shell header, section-context headers, and all 5 NoteItem.color_tag pairs >= 4.5:1
 *
 * Exits non-zero if any pair fails. No dependencies.
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS_PATH = join(ROOT, 'src', 'vendor', 'themes', 'themes.css');

const TEXT_MIN = 4.5;
const CONTROL_MIN = 3;

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function ruleBlocks(css) {
  const blocks = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open === -1) break;
    const selector = css.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < css.length && depth > 0) {
      if (css[j] === '{') depth += 1;
      else if (css[j] === '}') depth -= 1;
      j += 1;
    }
    blocks.push({ selector, body: css.slice(open + 1, j - 1) });
    i = j;
  }
  return blocks;
}

function mediaBody(css, needle) {
  for (const block of ruleBlocks(css)) {
    if (block.selector.startsWith('@media') && block.selector.includes(needle)) {
      return block.body;
    }
  }
  return null;
}

function findRule(css, predicate) {
  for (const block of ruleBlocks(css)) {
    if (block.selector.startsWith('@media')) {
      const inner = findRule(block.body, predicate);
      if (inner) return inner;
    } else if (predicate(block.selector)) {
      return block.body;
    }
  }
  return null;
}

function parseDecls(body) {
  const map = {};
  for (const decl of (body ?? '').split(';')) {
    const match = decl.match(/^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*$/);
    if (match) map[match[1]] = match[2];
  }
  return map;
}

function parseColour(value) {
  const v = value.trim().toLowerCase();
  const hex = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return [0, 2, 4].map((o) => parseInt(h.slice(o, o + 2), 16));
  }
  const rgb = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (rgb) return [rgb[1], rgb[2], rgb[3]].map(Number);
  return null;
}

function luminance([r, g, b]) {
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(fg, bg) {
  const [l1, l2] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

function resolve(map, value) {
  let out = value;
  for (let guard = 0; guard < 20 && out.includes('var('); guard += 1) {
    out = out.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]*))?\)/g, (_, ref, fallback) => {
      if (map[ref] !== undefined) return map[ref];
      if (fallback !== undefined) return fallback.trim();
      throw new Error(`Unresolved token ${ref}`);
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Multi-theme assembly                                                */
/* ------------------------------------------------------------------ */

const css = stripComments(readFileSync(TOKENS_PATH, 'utf8'));

const baseRoot = parseDecls(findRule(css, (s) => s === ':root'));
const monographLight = {
  ...baseRoot,
  ...parseDecls(findRule(css, (s) => s === ":root,\n[data-theme='monograph-index']" || s.includes("[data-theme='monograph-index']") && !s.includes('dark'))),
};
const monographDark = {
  ...monographLight,
  ...parseDecls(findRule(css, (s) => s.includes("[data-theme='monograph-index'][data-mode='dark']"))),
};
const manualLight = {
  ...baseRoot,
  ...parseDecls(findRule(css, (s) => s === "[data-theme='tabbed-manual']")),
};
const manualDark = {
  ...manualLight,
  ...parseDecls(findRule(css, (s) => s === "[data-theme='tabbed-manual'][data-mode='dark']")),
};
const lampLight = {
  ...baseRoot,
  ...parseDecls(findRule(css, (s) => s === "[data-theme='reading-lamp']")),
};
const lampDark = {
  ...lampLight,
  ...parseDecls(findRule(css, (s) => s === "[data-theme='reading-lamp'][data-mode='dark']")),
};

const pcBody = mediaBody(css, 'prefers-contrast: more') ?? '';
const pcOverrides = parseDecls(findRule(pcBody, (s) => s.includes(':root')));

const themes = {
  'monograph-index / light': monographLight,
  'monograph-index / dark': monographDark,
  'monograph-index / light-contrast': { ...monographLight, ...pcOverrides },
  'monograph-index / dark-contrast': { ...monographDark, ...pcOverrides },
  'tabbed-manual / light': manualLight,
  'tabbed-manual / dark': manualDark,
  'tabbed-manual / light-contrast': { ...manualLight, ...pcOverrides },
  'tabbed-manual / dark-contrast': { ...manualDark, ...pcOverrides },
  'reading-lamp / light': lampLight,
  'reading-lamp / dark': lampDark,
  'reading-lamp / light-contrast': { ...lampLight, ...pcOverrides },
  'reading-lamp / dark-contrast': { ...lampDark, ...pcOverrides },
};

/* ------------------------------------------------------------------ */
/* Pair definitions                                                    */
/* ------------------------------------------------------------------ */

const SURFACES = ['--bg-app', '--bg-card', '--bg-subtle'];
const TEXT_TOKENS = [
  '--text-main',
  '--text-sub',
  '--text-faint',
  '--accent-primary-text',
  '--accent-success-text',
  '--accent-warning-text',
  '--accent-danger-text',
];
const NOTE_TAGS = ['burgundy', 'amber', 'terracotta', 'sage', 'slate'];

function pairsFor() {
  const checks = [];
  for (const fg of TEXT_TOKENS) {
    for (const bg of SURFACES) checks.push({ fg, bg, min: TEXT_MIN });
  }
  checks.push({ fg: '--on-accent', bg: '--accent-primary', min: TEXT_MIN });
  checks.push({ fg: '--on-success', bg: '--accent-success', min: TEXT_MIN });
  checks.push({ fg: '--on-danger', bg: '--accent-danger', min: TEXT_MIN });

  checks.push({ fg: '--on-header', bg: '--surface-header', min: TEXT_MIN });
  checks.push({ fg: '--on-header-muted', bg: '--surface-header', min: TEXT_MIN });

  checks.push({ fg: '--on-section-links', bg: '--section-links', min: TEXT_MIN });
  checks.push({ fg: '--on-section-tasks', bg: '--section-tasks', min: TEXT_MIN });
  checks.push({ fg: '--on-section-notes', bg: '--section-notes', min: TEXT_MIN });

  for (const tag of NOTE_TAGS) {
    checks.push({ fg: `--note-${tag}-fg`, bg: `--note-${tag}-bg`, min: TEXT_MIN });
  }

  for (const bg of SURFACES) {
    checks.push({ fg: '--border-control', bg, min: CONTROL_MIN });
    checks.push({ fg: '--focus-color', bg, min: CONTROL_MIN });
  }
  return checks;
}

/* ------------------------------------------------------------------ */
/* Run                                                                 */
/* ------------------------------------------------------------------ */

let failures = 0;
let checked = 0;

for (const [name, theme] of Object.entries(themes)) {
  console.log(`\n${name}`);
  for (const { fg, bg, min } of pairsFor()) {
    const fgColour = parseColour(resolve(theme, theme[fg] ?? ''));
    const bgColour = parseColour(resolve(theme, theme[bg] ?? ''));
    checked += 1;
    if (!fgColour || !bgColour) {
      failures += 1;
      console.error(`  ✗ ${fg} on ${bg}: unparseable colour`);
      continue;
    }
    const ratio = contrast(fgColour, bgColour);
    if (ratio < min) {
      failures += 1;
      console.error(`  ✗ ${fg} on ${bg}: ${ratio.toFixed(2)}:1 (min ${min}:1)`);
    }
  }
}

console.log(`\nChecked ${checked} pairs across ${Object.keys(themes).length} theme variants; ${failures} failures.`);
if (failures > 0) process.exit(1);
