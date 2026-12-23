import { asc, eq } from 'drizzle-orm';
import type { Day } from '../../core/days';
import { db } from '../../core/db/client';
import { newRowBase, nowIso } from '../../core/db/ids';
import { StatusId } from './reference-ids';
import { subscriptionCategory, subscriptionSubscription } from './schema';
import type { Category, Subscription, SubscriptionInput } from './types';

// The swap point: services and hooks depend on this interface, never on SQLite.
export interface SubscriptionRepository {
  /** Every subscription, any status, with its category. */
  listSubscriptions(): Promise<Subscription[]>;

  /** One subscription with its category, or null. */
  getSubscription(id: string): Promise<Subscription | null>;

  /**
   * Creates (no `id`, starting active) or updates (`id`, status unchanged) a
   * subscription. Returns its Id. Throws if `id` does not exist.
   */
  saveSubscription(input: SubscriptionInput, id?: string): Promise<string>;

  /** Changes the status, and the billing date when one is given. Throws if it does not exist. */
  setStatus(id: string, statusId: string, billingDate?: Day): Promise<void>;

  /** Permanently deletes a subscription. Throws if it does not exist. */
  deleteSubscription(id: string): Promise<void>;

  /**
   * Every category in the order it was added (ties by name). The UI colours
   * categories by this order, so it must stay stable.
   */
  listCategories(): Promise<Category[]>;

  /** Adds a category and returns it. */
  addCategory(name: string): Promise<Category>;
}

// Every subscription column plus its category's name and colour.
const columns = {
  id: subscriptionSubscription.id,
  name: subscriptionSubscription.name,
  priceCents: subscriptionSubscription.priceCents,
  intervalCount: subscriptionSubscription.intervalCount,
  intervalUnitId: subscriptionSubscription.intervalUnitId,
  billingDate: subscriptionSubscription.billingDate,
  hasTrial: subscriptionSubscription.hasTrial,
  statusId: subscriptionSubscription.statusId,
  categoryId: subscriptionSubscription.categoryId,
  categoryName: subscriptionCategory.name,
  paymentMethod: subscriptionSubscription.paymentMethod,
  notes: subscriptionSubscription.notes,
};

const selectSubscriptions = () =>
  db
    .select(columns)
    .from(subscriptionSubscription)
    .leftJoin(subscriptionCategory, eq(subscriptionSubscription.categoryId, subscriptionCategory.id));

export const sqliteSubscriptionRepository: SubscriptionRepository = {
  async listSubscriptions() {
    return selectSubscriptions();
  },

  async getSubscription(id) {
    const [row] = await selectSubscriptions().where(eq(subscriptionSubscription.id, id));
    return row ?? null;
  },

  async saveSubscription(input, id) {
    const name = input.name.trim();
    if (!name) throw new Error('A subscription needs a name');
    const fields = { ...input, name };

    if (id === undefined) {
      const base = newRowBase();
      await db.insert(subscriptionSubscription).values({ ...base, ...fields, statusId: StatusId.Active });
      return base.id;
    }
    const updated = await db
      .update(subscriptionSubscription)
      .set({ ...fields, modifiedDate: nowIso() })
      .where(eq(subscriptionSubscription.id, id))
      .returning({ id: subscriptionSubscription.id });
    if (updated.length === 0) throw new Error('This subscription no longer exists');
    return id;
  },

  async setStatus(id, statusId, billingDate) {
    const updated = await db
      .update(subscriptionSubscription)
      .set({
        statusId,
        ...(billingDate === undefined ? {} : { billingDate, hasTrial: false }),
        modifiedDate: nowIso(),
      })
      .where(eq(subscriptionSubscription.id, id))
      .returning({ id: subscriptionSubscription.id });
    if (updated.length === 0) throw new Error('This subscription no longer exists');
  },

  async deleteSubscription(id) {
    const deleted = await db
      .delete(subscriptionSubscription)
      .where(eq(subscriptionSubscription.id, id))
      .returning({ id: subscriptionSubscription.id });
    if (deleted.length === 0) throw new Error('This subscription no longer exists');
  },

  async listCategories() {
    return db
      .select({ id: subscriptionCategory.id, name: subscriptionCategory.name })
      .from(subscriptionCategory)
      .orderBy(asc(subscriptionCategory.createDate), asc(subscriptionCategory.name));
  },

  async addCategory(name) {
    const base = newRowBase();
    await db.insert(subscriptionCategory).values({ ...base, name });
    return { id: base.id, name };
  },
};
