// Plain TypeScript: no React, Expo or database imports.
import { ColorId } from './color-ids';

const ORDER: readonly string[] = Object.values(ColorId);

/**
 * The colour a new folder starts on (the user can change it): the least used of the seeded
 * colours, earliest in ColorId order on a tie. `used` is the colour Id of every
 * existing folder; unknown Ids are ignored.
 */
export function nextColorId(used: readonly string[]): string {
  let best = ORDER[0];
  let bestCount = Infinity;
  for (const id of ORDER) {
    const count = used.filter((u) => u === id).length;
    if (count < bestCount) {
      best = id;
      bestCount = count;
    }
  }
  return best;
}

/** Colours in the order a picker shows them (ColorId order); unknown Ids last. */
export const sortColors = <T extends { id: string }>(colors: T[]): T[] =>
  [...colors].sort((a, b) => rank(a.id) - rank(b.id));

const rank = (id: string) => {
  const i = ORDER.indexOf(id);
  return i === -1 ? ORDER.length : i;
};
