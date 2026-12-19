import { categoryColorAt, colors, type CategoryColor } from '../../../core/theme';
import type { Category } from '../types';

// Subscriptions with no category are neutral grey.
const UNCATEGORISED: CategoryColor = {
  primary: colors.neutral.icon.muted,
  container: colors.neutral.background.tertiary,
};

export type ShadeOf = (categoryId: string | null) => CategoryColor;

/**
 * A lookup from category Id to its shades. Colours are not stored: each category
 * takes the palette colour at its place in `categories`, which must be in creation
 * order (as the repository lists them). No category, or one not in the list, is grey.
 */
export function categoryShader(categories: readonly Category[]): ShadeOf {
  const index = new Map(categories.map((c, i) => [c.id, i]));
  return (categoryId) => {
    const i = categoryId === null ? undefined : index.get(categoryId);
    return i === undefined ? UNCATEGORISED : categoryColorAt(i);
  };
}
