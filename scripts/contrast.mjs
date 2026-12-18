#!/usr/bin/env node
/**
 * Hub — multi-theme token contrast verifier (`ui-themes` v1.0.0).
 *
 * Parses every theme registered in `vendor/ui-themes/themes/manifest.json`,
 * converts OKLCH tokens to sRGB, and verifies WCAG 2.2 contrast floors:
 *   - text and ink pairs >= 4.5:1 (WCAG 1.4.3)
 *   - control boundaries and focus indicators >= 3.0:1 (WCAG 1.4.11 / 2.4.13)
 *
 * Exits non-zero if any pair fails. Zero dependencies.
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VENDOR_DIR = join(ROOT, 'vendor', 'ui-themes');
const MANIFEST_PATH = join(VENDOR_DIR, 'themes', 'manifest.json');

const TEXT_MIN = 4.5;
const CONTROL_MIN = 3.0;

function parseTokens(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const tokens = {};
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let match;
  while ((match = re.exec(clean)) !== null) {
    tokens[match[1]] = match[2].trim();
  }
  return tokens;
}

function oklchToLinearSrgb(value) {
  const m = value.match(
    /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?(?:\s*\/\s*[\d.]+%?)?\s*\)$/i,
  );
  if (!m) return null;
  const L = m[2] === '%' ? parseFloat(m[1]) / 100 : parseFloat(m[1]);
  const C = parseFloat(m[3]);
  const hRad = (parseFloat(m[4]) * Math.PI) / 180;

  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const mm = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const r = Math.min(1, Math.max(0, +4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s));
  const g = Math.min(1, Math.max(0, -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s));
  const bl = Math.min(1, Math.max(0, -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s));

  return [r, g, bl];
}

function relativeLuminance(rgb) {
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(fgVal, bgVal) {
  const fg = oklchToLinearSrgb(fgVal);
  const bg = oklchToLinearSrgb(bgVal);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const PAIRS = [
  ['--text-primary', '--bg-canvas', TEXT_MIN],
  ['--text-primary', '--bg-surface', TEXT_MIN],
  ['--text-primary', '--bg-sunken', TEXT_MIN],
  ['--text-primary', '--bg-elevated', TEXT_MIN],
  ['--text-secondary', '--bg-canvas', TEXT_MIN],
  ['--text-secondary', '--bg-surface', TEXT_MIN],
  ['--text-muted', '--bg-canvas', TEXT_MIN],
  ['--accent-ink', '--accent', TEXT_MIN],
  ['--status-ok-ink', '--status-ok', TEXT_MIN],
  ['--status-err-ink', '--status-err', TEXT_MIN],
  ['--status-warn-ink', '--status-warn', TEXT_MIN],
  ['--border-strong', '--bg-canvas', CONTROL_MIN],
  ['--focus-ring', '--bg-canvas', CONTROL_MIN],
];

const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
let failures = 0;

for (const theme of manifest.themes) {
  const cssPath = join(VENDOR_DIR, theme.assets.tokens);
  const tokens = parseTokens(readFileSync(cssPath, 'utf8'));

  for (const [fg, bg, min] of PAIRS) {
    const ratio = contrastRatio(tokens[fg] ?? '', tokens[bg] ?? '');
    if (ratio === null || ratio < min) {
      failures += 1;
      console.error(
        `FAIL [${theme.id}] ${fg} on ${bg}: ${ratio === null ? 'unparseable' : ratio.toFixed(2)}:1 (min ${min}:1)`,
      );
    }
  }
}

if (failures > 0) {
  console.error(`\nContrast check failed with ${failures} violation(s).`);
  process.exit(1);
}

console.log(
  `✓ Contrast check passed (${manifest.themes.length} themes × ${PAIRS.length} pairs).`,
);
