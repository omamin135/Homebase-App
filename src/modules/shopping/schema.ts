import { integer, text } from 'drizzle-orm/sqlite-core';
import { baseTable } from '../../core/db/base-columns';

// One thing to buy. Everything is free text: there is no catalog and no units.
// The list shows items in the order they were added.
export const shoppingItem = baseTable('Shopping_Item', {
  name: text('Name').notNull(),
  // How much, as typed ("2 lb", "1 dozen"). Empty when not given.
  quantity: text('Quantity').notNull().default(''),
  // Where to get it ("Costco, the big pack"). Empty when not given.
  note: text('Note').notNull().default(''),
  // Ticked off: the item is in the cart.
  isChecked: integer('IsChecked', { mode: 'boolean' }).notNull().default(false),
});
