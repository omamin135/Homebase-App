import { asc, eq, sql } from 'drizzle-orm';
import { db } from '../../core/db/client';
import { newId, newRowBase, nowIso } from '../../core/db/ids';
import { travelCategory, travelPackingItem, travelTodo, travelTrip } from './schema';
import type { Category, PackingItem, PackingItemInput, Todo, Trip, TripInput, TripSummary } from './types';

// The swap point: services and hooks depend on this interface, never on SQLite.
// Updates and deletes throw if the row does not exist.
export interface TravelRepository {
  /** Every trip with the size and progress of its lists, in no particular order. */
  listTrips(): Promise<TripSummary[]>;

  /** One trip, or null. */
  getTrip(id: string): Promise<Trip | null>;

  /**
   * Adds a trip and returns its Id. With `copyFromId`, its packing list and
   * to-dos start as copies of that trip's, none of them ticked. All or nothing.
   */
  addTrip(input: TripInput, copyFromId: string | null): Promise<string>;

  updateTrip(id: string, input: TripInput): Promise<void>;

  /** Permanently deletes a trip with its packing list and to-dos. */
  deleteTrip(id: string): Promise<void>;

  /**
   * Every category in the order it was added (ties by name). The UI colours
   * categories by this order, so it must stay stable.
   */
  listCategories(): Promise<Category[]>;

  /** A trip's packing items, oldest first. */
  listPackingItems(tripId: string): Promise<PackingItem[]>;
  /** Adds an item that is not packed yet and returns its Id. */
  addPackingItem(tripId: string, input: PackingItemInput): Promise<string>;
  updatePackingItem(id: string, input: PackingItemInput): Promise<void>;
  setPacked(id: string, isPacked: boolean): Promise<void>;
  deletePackingItem(id: string): Promise<void>;

  /** A trip's to-dos, oldest first. */
  listTodos(tripId: string): Promise<Todo[]>;
  /** Adds a to-do that is not done yet and returns its Id. */
  addTodo(tripId: string, name: string): Promise<string>;
  updateTodo(id: string, name: string): Promise<void>;
  setDone(id: string, isDone: boolean): Promise<void>;
  deleteTodo(id: string): Promise<void>;
}

const tripColumns = {
  id: travelTrip.id,
  name: travelTrip.name,
  startDate: travelTrip.startDate,
  endDate: travelTrip.endDate,
};

const itemColumns = {
  id: travelPackingItem.id,
  categoryId: travelPackingItem.categoryId,
  name: travelPackingItem.name,
  quantity: travelPackingItem.quantity,
  isPacked: travelPackingItem.isPacked,
};

const todoColumns = { id: travelTodo.id, name: travelTodo.name, isDone: travelTodo.isDone };

function mustExist(rows: unknown[], what: string) {
  if (rows.length === 0) throw new Error(`This ${what} no longer exists`);
}

async function updateItem(id: string, values: Partial<typeof travelPackingItem.$inferInsert>) {
  const updated = await db
    .update(travelPackingItem)
    .set({ ...values, modifiedDate: nowIso() })
    .where(eq(travelPackingItem.id, id))
    .returning({ id: travelPackingItem.id });
  mustExist(updated, 'item');
}

async function updateTodo(id: string, values: Partial<typeof travelTodo.$inferInsert>) {
  const updated = await db
    .update(travelTodo)
    .set({ ...values, modifiedDate: nowIso() })
    .where(eq(travelTodo.id, id))
    .returning({ id: travelTodo.id });
  mustExist(updated, 'to-do');
}

export const sqliteTravelRepository: TravelRepository = {
  async listTrips() {
    const [trips, packing, todos] = await Promise.all([
      db.select(tripColumns).from(travelTrip),
      db
        .select({
          tripId: travelPackingItem.tripId,
          count: sql<number>`count(*)`,
          ticked: sql<number>`sum(${travelPackingItem.isPacked})`,
        })
        .from(travelPackingItem)
        .groupBy(travelPackingItem.tripId),
      db
        .select({
          tripId: travelTodo.tripId,
          count: sql<number>`count(*)`,
          ticked: sql<number>`sum(${travelTodo.isDone})`,
        })
        .from(travelTodo)
        .groupBy(travelTodo.tripId),
    ]);
    const packingOf = new Map(packing.map((p) => [p.tripId, p]));
    const todosOf = new Map(todos.map((t) => [t.tripId, t]));
    return trips.map((trip) => ({
      ...trip,
      packingCount: packingOf.get(trip.id)?.count ?? 0,
      packedCount: packingOf.get(trip.id)?.ticked ?? 0,
      todoCount: todosOf.get(trip.id)?.count ?? 0,
      doneCount: todosOf.get(trip.id)?.ticked ?? 0,
    }));
  },

  async getTrip(id) {
    const [row] = await db.select(tripColumns).from(travelTrip).where(eq(travelTrip.id, id));
    return row ?? null;
  },

  async addTrip(input, copyFromId) {
    // The callback must stay synchronous: the driver commits as soon as it
    // returns, so anything after an `await` would run outside the transaction.
    return db.transaction((tx) => {
      const base = newRowBase();
      tx.insert(travelTrip).values({ ...base, ...input }).run();
      if (copyFromId === null) return base.id;

      // Lists show in creation order, so each copy is a millisecond after the
      // one before it to keep the original order.
      const start = Date.parse(base.createDate);
      const rowBase = (index: number) => {
        const date = new Date(start + index).toISOString();
        return { id: newId(), createDate: date, modifiedDate: date, tripId: base.id };
      };

      const items = tx
        .select(itemColumns)
        .from(travelPackingItem)
        .where(eq(travelPackingItem.tripId, copyFromId))
        .orderBy(asc(travelPackingItem.createDate), asc(travelPackingItem.name))
        .all();
      items.forEach(({ categoryId, name, quantity }, i) => {
        tx.insert(travelPackingItem).values({ ...rowBase(i), categoryId, name, quantity }).run();
      });

      const todos = tx
        .select(todoColumns)
        .from(travelTodo)
        .where(eq(travelTodo.tripId, copyFromId))
        .orderBy(asc(travelTodo.createDate), asc(travelTodo.name))
        .all();
      todos.forEach(({ name }, i) => {
        tx.insert(travelTodo).values({ ...rowBase(i), name }).run();
      });
      return base.id;
    });
  },

  async updateTrip(id, input) {
    const updated = await db
      .update(travelTrip)
      .set({ ...input, modifiedDate: nowIso() })
      .where(eq(travelTrip.id, id))
      .returning({ id: travelTrip.id });
    mustExist(updated, 'trip');
  },

  async deleteTrip(id) {
    mustExist(await db.delete(travelTrip).where(eq(travelTrip.id, id)).returning({ id: travelTrip.id }), 'trip');
  },

  async listCategories() {
    return db
      .select({ id: travelCategory.id, name: travelCategory.name })
      .from(travelCategory)
      .orderBy(asc(travelCategory.createDate), asc(travelCategory.name));
  },

  async listPackingItems(tripId) {
    return db
      .select(itemColumns)
      .from(travelPackingItem)
      .where(eq(travelPackingItem.tripId, tripId))
      .orderBy(asc(travelPackingItem.createDate), asc(travelPackingItem.name));
  },

  async addPackingItem(tripId, input) {
    const base = newRowBase();
    await db.insert(travelPackingItem).values({ ...base, tripId, ...input });
    return base.id;
  },

  updatePackingItem: (id, input) => updateItem(id, input),
  setPacked: (id, isPacked) => updateItem(id, { isPacked }),

  async deletePackingItem(id) {
    const deleted = await db
      .delete(travelPackingItem)
      .where(eq(travelPackingItem.id, id))
      .returning({ id: travelPackingItem.id });
    mustExist(deleted, 'item');
  },

  async listTodos(tripId) {
    return db
      .select(todoColumns)
      .from(travelTodo)
      .where(eq(travelTodo.tripId, tripId))
      .orderBy(asc(travelTodo.createDate), asc(travelTodo.name));
  },

  async addTodo(tripId, name) {
    const base = newRowBase();
    await db.insert(travelTodo).values({ ...base, tripId, name });
    return base.id;
  },

  updateTodo: (id, name) => updateTodo(id, { name }),
  setDone: (id, isDone) => updateTodo(id, { isDone }),

  async deleteTodo(id) {
    mustExist(await db.delete(travelTodo).where(eq(travelTodo.id, id)).returning({ id: travelTodo.id }), 'to-do');
  },
};
