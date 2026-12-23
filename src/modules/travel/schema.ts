import { index, integer, text } from 'drizzle-orm/sqlite-core';
import { baseTable } from '../../core/db/base-columns';

// One trip. Upcoming or past is worked out from the dates, never stored.
export const travelTrip = baseTable('Travel_Trip', {
  name: text('Name').notNull(),
  // First and last day, YYYY-MM-DD (local).
  startDate: text('StartDate').notNull(),
  endDate: text('EndDate').notNull(),
});

// Seeded reference table: what kind of thing a packing item is (Clothes,
// Toiletries, ...). Listed in creation order, which also gives each its colour.
export const travelCategory = baseTable('Travel_Category', {
  name: text('Name').notNull(),
});

// One thing to pack for a trip. Goes with the trip when it is deleted.
export const travelPackingItem = baseTable(
  'Travel_PackingItem',
  {
    tripId: text('TripId')
      .notNull()
      .references(() => travelTrip.id, { onDelete: 'cascade' }),
    categoryId: text('CategoryId')
      .notNull()
      .references(() => travelCategory.id),
    name: text('Name').notNull(),
    // How much, as typed ("5", "9 pairs"). Empty when not given.
    quantity: text('Quantity').notNull().default(''),
    isPacked: integer('IsPacked', { mode: 'boolean' }).notNull().default(false),
  },
  (t) => [index('Travel_PackingItem_TripId_idx').on(t.tripId)],
);

// One thing to do before a trip. Goes with the trip when it is deleted.
export const travelTodo = baseTable(
  'Travel_Todo',
  {
    tripId: text('TripId')
      .notNull()
      .references(() => travelTrip.id, { onDelete: 'cascade' }),
    name: text('Name').notNull(),
    isDone: integer('IsDone', { mode: 'boolean' }).notNull().default(false),
  },
  (t) => [index('Travel_Todo_TripId_idx').on(t.tripId)],
);
