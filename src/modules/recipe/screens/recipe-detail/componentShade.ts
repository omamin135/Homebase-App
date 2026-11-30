import { categoryPalette, type CategoryColor } from '../../../../core/theme';

// Components are coloured by position, in palette order, so neighbours differ.
// Nothing is stored: reordering components recolours them.
const ORDER: CategoryColor[] = [
  categoryPalette.blue,
  categoryPalette.terracotta,
  categoryPalette.teal,
  categoryPalette.amber,
  categoryPalette.lavender,
  categoryPalette.rose,
  categoryPalette.sage,
];

export const componentShade = (index: number): CategoryColor => ORDER[index % ORDER.length];
