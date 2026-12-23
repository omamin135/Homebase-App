// Plain TypeScript: no React, Expo or database imports.
import type { ShoppingRepository } from './repository';
import type {
  SaveItemResult,
  ShoppingItem,
  ShoppingItemFormValues,
  ShoppingItemInput,
  ShoppingListView,
} from './types';

/** Collapses runs of whitespace and trims, so "  2   lb " is saved as "2 lb". */
const tidy = (text: string) => text.replace(/\s+/g, ' ').trim();

type BuildResult = { ok: true; input: ShoppingItemInput } | { ok: false; errors: { name: string } };

/** Validates and tidies the form. Only the name is required. */
export function buildItemInput(form: ShoppingItemFormValues): BuildResult {
  const name = tidy(form.name);
  if (!name) return { ok: false, errors: { name: 'Enter what to buy' } };
  return { ok: true, input: { name, quantity: tidy(form.quantity), note: tidy(form.note) } };
}

/** Form values for an item, or an empty form for a new one. */
export const itemFormValues = (item: ShoppingItem | null): ShoppingItemFormValues => ({
  name: item?.name ?? '',
  quantity: item?.quantity ?? '',
  note: item?.note ?? '',
});

/** Splits the list into what is left to buy and what is in the cart, keeping the order. */
export function splitList(items: ShoppingItem[]): ShoppingListView {
  return {
    toBuy: items.filter((i) => !i.isChecked),
    inCart: items.filter((i) => i.isChecked),
  };
}

export function createShoppingService(repo: ShoppingRepository) {
  return {
    listItems: () => repo.listItems(),
    setChecked: (id: string, isChecked: boolean) => repo.setChecked(id, isChecked),
    deleteItem: (id: string) => repo.deleteItem(id),
    clearCart: () => repo.deleteChecked(),

    /** Validates the form and adds (no `id`) or updates the item. */
    async saveItem(form: ShoppingItemFormValues, id?: string): Promise<SaveItemResult> {
      const built = buildItemInput(form);
      if (!built.ok) return { status: 'invalid', errors: built.errors };
      if (id === undefined) return { status: 'saved', id: await repo.addItem(built.input) };
      await repo.updateItem(id, built.input);
      return { status: 'saved', id };
    },
  };
}
