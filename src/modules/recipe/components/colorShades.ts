import { categoryPalette, type CategoryColor } from '../../../core/theme';
import { ColorId } from '../color-ids';

// Seeded Recipe_Color rows (folder colours) to their shades in the theme.
const SHADES: Record<string, CategoryColor> = {
  [ColorId.Blue]: categoryPalette.blue,
  [ColorId.Terracotta]: categoryPalette.terracotta,
  [ColorId.Teal]: categoryPalette.teal,
  [ColorId.Amber]: categoryPalette.amber,
  [ColorId.Lavender]: categoryPalette.lavender,
  [ColorId.Rose]: categoryPalette.rose,
  [ColorId.Sage]: categoryPalette.sage,
};

/** Shades for a folder's colour (picked by the user, so stored). An unknown Id falls back to blue. */
export const colorShades = (colorId: string): CategoryColor => SHADES[colorId] ?? categoryPalette.blue;
