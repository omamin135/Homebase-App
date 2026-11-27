// Plain TypeScript: no React, Expo or database imports.
// Quantities are stored as decimals and shown as fractions (½, 1¼) in the UI.

const VULGAR_FRACTIONS: Record<string, string> = {
  '½': '1/2',
  '⅓': '1/3',
  '⅔': '2/3',
  '¼': '1/4',
  '¾': '3/4',
  '⅛': '1/8',
  '⅜': '3/8',
  '⅝': '5/8',
  '⅞': '7/8',
};

// Fractions used when showing a quantity. A value within TOLERANCE of one of
// them (e.g. 0.333 for ⅓) is shown as the fraction.
const GLYPHS: [number, string][] = [
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [3 / 8, '⅜'],
  [1 / 2, '½'],
  [5 / 8, '⅝'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [7 / 8, '⅞'],
];
const TOLERANCE = 0.02;

export type QuantityParse = { ok: true; value: number | null } | { ok: false };

/**
 * Parses what the user typed: "2", "1.5", ".5", "1,5", "1/2", "1 1/2", "½", "1½".
 * Empty text means no amount (`value: null`). Zero, negatives and anything
 * else are invalid.
 */
export function parseQuantity(text: string): QuantityParse {
  let s = text.trim();
  if (s === '') return { ok: true, value: null };

  // "1½" and "1 ½" both become "1 1/2".
  s = s
    .replace(/[½⅓⅔¼¾⅛⅜⅝⅞]/g, (c) => ` ${VULGAR_FRACTIONS[c]}`)
    .replace(/\s+/g, ' ')
    .trim();

  let value: number;
  const fraction = s.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
  const decimal = s.match(/^(\d+(?:[.,]\d+)?|[.,]\d+)$/);
  if (fraction) {
    const denominator = Number(fraction[3]);
    if (denominator === 0) return { ok: false };
    value = Number(fraction[1] ?? 0) + Number(fraction[2]) / denominator;
  } else if (decimal) {
    value = Number(decimal[1].replace(',', '.'));
  } else {
    return { ok: false };
  }

  return Number.isFinite(value) && value > 0 ? { ok: true, value } : { ok: false };
}

/** Shows a stored quantity the way a cook writes it: 0.5 -> "½", 1.25 -> "1¼", 250 -> "250". */
export function formatQuantity(value: number | null): string {
  if (value === null) return '';

  const whole = Math.floor(value + TOLERANCE);
  const fraction = value - whole;

  if (Math.abs(fraction) < TOLERANCE && whole > 0) return String(whole);
  const glyph = GLYPHS.find(([f]) => Math.abs(fraction - f) < TOLERANCE);
  if (glyph) return (whole > 0 ? String(whole) : '') + glyph[1];

  // Not close to a common fraction: show at most two decimals.
  return String(Number(value.toFixed(2)));
}
