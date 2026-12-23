import { asc, eq } from 'drizzle-orm';
import { db } from '../../core/db/client';
import { newRowBase, nowIso } from '../../core/db/ids';
import { shoppingItem } from './schema';
import type { ShoppingItem, ShoppingItemInput } from './types';

// The swap point: services and hooks depend on this interface, never on SQLite.
export interface ShoppingRepository {
  /** Every item, oldest first. */
  listItems(): Promise<ShoppingItem[]>;

  /** Adds an unchecked item and returns its Id. */
  addItem(input: ShoppingItemInput): Promise<string>;

  /** Updates an item's text. Throws if it does not exist. */
  updateItem(id: string, input: ShoppingItemInput): Promise<void>;

  /** Ticks an item off or back on. Throws if it does not exist. */
  setChecked(id: string, isChecked: boolean): Promise<void>;

  /** Permanently deletes an item. Throws if it does not exist. */
  deleteItem(id: string): Promise<void>;

  /** Permanently deletes every checked item. Returns how many went. */
  deleteChecked(): Promise<number>;
}

const columns = {
  id: shoppingItem.id,
  name: shoppingItem.name,
  quantity: shoppingItem.quantity,
  note: shoppingItem.note,
  isChecked: shoppingItem.isChecked,
};

const GONE = 'This item is no longer on the list';

export const sqliteShoppingRepository: ShoppingRepository = {
  async listItems() {
    return db.select(columns).from(shoppingItem).orderBy(asc(shoppingItem.createDate), asc(shoppingItem.name));
  },

  async addItem(input) {
    const base = newRowBase();
    await db.insert(shoppingItem).values({ ...base, ...input, isChecked: false });
    return base.id;
  },

  async updateItem(id, input) {
    const updated = await db
      .update(shoppingItem)
      .set({ ...input, modifiedDate: nowIso() })
      .where(eq(shoppingItem.id, id))
      .returning({ id: shoppingItem.id });
    if (updated.length === 0) throw new Error(GONE);
  },

  async setChecked(id, isChecked) {
    const updated = await db
      .update(shoppingItem)
      .set({ isChecked, modifiedDate: nowIso() })
      .where(eq(shoppingItem.id, id))
      .returning({ id: shoppingItem.id });
    if (updated.length === 0) throw new Error(GONE);
  },

  async deleteItem(id) {
    const deleted = await db.delete(shoppingItem).where(eq(shoppingItem.id, id)).returning({ id: shoppingItem.id });
    if (deleted.length === 0) throw new Error(GONE);
  },

  async deleteChecked() {
    const deleted = await db
      .delete(shoppingItem)
      .where(eq(shoppingItem.isChecked, true))
      .returning({ id: shoppingItem.id });
    return deleted.length;
  },
};
