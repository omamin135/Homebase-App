import { index, integer, text } from 'drizzle-orm/sqlite-core';
import { baseTable } from '../../core/db/base-columns';

// Seeded reference table: Active, Paused, Cancelled. Fixed Ids in reference-ids.ts.
export const subscriptionStatus = baseTable('Subscription_Status', {
  name: text('Name').notNull(),
});

// Seeded reference table: Week, Month, Year. Fixed Ids in reference-ids.ts.
export const subscriptionIntervalUnit = baseTable('Subscription_IntervalUnit', {
  name: text('Name').notNull(),
});

// What a subscription is for (Streaming, Fitness, ...). Starter categories are
// seeded; the user can add more. Each subscription has at most one. A category
// has no stored colour: the UI derives one from its place in creation order.
export const subscriptionCategory = baseTable('Subscription_Category', {
  name: text('Name').notNull(),
});

// One subscription. The next charge is never stored: it is worked out from
// BillingDate (any real charge date) and the repeat rule, so it never goes stale.
export const subscriptionSubscription = baseTable(
  'Subscription_Subscription',
  {
    name: text('Name').notNull(),
    // What each charge costs, in cents. For a free trial, the price after it.
    priceCents: integer('PriceCents').notNull(),
    // Repeats every IntervalCount IntervalUnits ("every 2 weeks").
    intervalCount: integer('IntervalCount').notNull(),
    intervalUnitId: text('IntervalUnitId')
      .notNull()
      .references(() => subscriptionIntervalUnit.id),
    // A real charge date, YYYY-MM-DD (local). Charges repeat from it.
    billingDate: text('BillingDate').notNull(),
    // BillingDate is the first charge after a free trial: until then it is a trial.
    hasTrial: integer('HasTrial', { mode: 'boolean' }).notNull().default(false),
    statusId: text('StatusId')
      .notNull()
      .references(() => subscriptionStatus.id),
    // Deleting a category leaves its subscriptions uncategorised.
    categoryId: text('CategoryId').references(() => subscriptionCategory.id, { onDelete: 'set null' }),
    // Free text such as "Chase Visa".
    paymentMethod: text('PaymentMethod').notNull().default(''),
    notes: text('Notes').notNull().default(''),
  },
  (t) => [index('Subscription_Subscription_CategoryId_idx').on(t.categoryId)],
);
