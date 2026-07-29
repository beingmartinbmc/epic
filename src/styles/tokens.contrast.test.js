// Contrast check for the derived colour system.
//
// tokens.css claims every tradition clears WCAG AA in both colour schemes
// because the shades are derived at fixed lightness steps rather than picked
// by hand. That claim is only worth something if something checks it, so this
// parses the real stylesheet — not a copy of its numbers — and fails if any
// hue, saturation or lightness step is nudged into an unreadable combination.
//
// It is what the old palette lacked: the Sikh theme shipped #FFD700 on white,
// about 1.4:1 against a 4.5:1 requirement.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// Vitest runs with the repo root as its working directory. The jsdom
// environment does not expose a file: URL on import.meta, so resolve from
// there rather than relative to this module.
const css = readFileSync('src/styles/tokens.css', 'utf8');

/* --- Minimal evaluator for the subset of CSS colour syntax tokens.css uses -- */

const hslToRgb = (h, s, l) => {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
};

const luminance = ([r, g, b]) =>
  [r, g, b]
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Resolves `#fff` or `hsl(var(--accent-h) <sat> <light>%)`, where <sat> is
// `var(--accent-s)`, `calc(var(--accent-s) * K)` or a literal percentage.
const resolve = (value, { h, s }) => {
  if (value.trim() === '#fff') return [1, 1, 1];

  const hsl = value.match(/hsl\(\s*var\(--accent-h\)\s+(.+?)\s+([\d.]+)%\s*\)/);
  if (!hsl) return null;

  const [, satExpr, lightness] = hsl;
  let sat;
  if (satExpr.includes('calc')) {
    sat = s * Number(satExpr.match(/\*\s*([\d.]+)/)[1]);
  } else if (satExpr.includes('var(--accent-s)')) {
    sat = s;
  } else {
    sat = Number(satExpr.replace('%', ''));
  }

  return hslToRgb(h, sat, Number(lightness));
};

/* --- Pull the real values out of tokens.css ------------------------------- */

const themes = [...css.matchAll(/\.theme-(\w+)\s*\{\s*--accent-h:\s*(\d+);\s*--accent-s:\s*(\d+)%;/g)]
  .map(([, name, h, s]) => ({ name, h: Number(h), s: Number(s) }));

const blockAfter = (marker) => {
  const start = css.indexOf(marker);
  return css.slice(start, css.indexOf('}', start));
};

const declarations = (block) =>
  Object.fromEntries(
    [...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()])
  );

// `:root` appears once at the top; the dark overrides are the `:root` inside
// the prefers-color-scheme block.
const light = declarations(blockAfter(':root {'));
const dark = declarations(blockAfter('prefers-color-scheme: dark'));

const schemes = [
  { label: 'light', vars: { ...light } },
  { label: 'dark', vars: { ...light, ...dark } }
];

/* --- The checks ------------------------------------------------------------ */

// AA: 4.5:1 for body text, 3:1 for large text and UI boundaries.
const REQUIRED = [
  ['--ink', '--surface', 7],
  ['--ink-muted', '--surface', 4.5],
  ['--ink-faint', '--surface', 4.5],
  ['--accent', '--surface', 4.5],
  ['--accent', '--page', 4.5],
  ['--accent-strong', '--surface', 4.5],
  ['--ink', '--sunken', 7],
  ['--ink-faint', '--sunken', 4.5]
];

describe('token contrast', () => {
  it('parses every theme and both colour schemes out of tokens.css', () => {
    expect(themes.length).toBe(10);
    expect(dark['--surface']).toBeDefined();
    expect(dark['--surface']).not.toBe(light['--surface']);
  });

  describe.each(schemes)('$label scheme', ({ vars }) => {
    it.each(themes)('$name meets AA on every text pairing', (theme) => {
      for (const [fg, bg, min] of REQUIRED) {
        const ratio = contrast(resolve(vars[fg], theme), resolve(vars[bg], theme));
        expect(
          ratio,
          `${theme.name}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ${min}:1`
        ).toBeGreaterThanOrEqual(min);
      }
    });

    // Button labels sit on the accent fill, so that pairing has to hold too.
    it.each(themes)('$name keeps button text legible on the accent fill', (theme) => {
      const ratio = contrast(resolve(vars['--accent-on'], theme), resolve(vars['--accent'], theme));
      expect(ratio, `${theme.name}: accent-on over accent is ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
    });

    // Hairlines and focus rings only need to be perceivable, not readable.
    it.each(themes)('$name keeps borders visible against the surface', (theme) => {
      const ratio = contrast(resolve(vars['--border'], theme), resolve(vars['--surface'], theme));
      expect(ratio, `${theme.name}: border on surface is ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(1.2);
    });
  });
});
