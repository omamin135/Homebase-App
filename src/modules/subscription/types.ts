// Plain domain types for the Subscriptions module. No framework or database imports.

/** A local calendar date, YYYY-MM-DD. */
export type Day = string;

/** Categories have no stored colour: the UI derives one from their order (see categoryShades). */
export type Category = {
  id: string;
  name: string;
};

export type Subscription = {
  id: string;
  name: string;
  /** What each charge costs. For a free trial, the price after it. */
  priceCents: number;
  /** Repeats every `intervalCount` units ("every 2 weeks"). */
  intervalCount: number;
  /** IntervalUnitId: Week, Month or Year. */
  intervalUnitId: string;
  /** A real charge date; charges repeat from it. */
  billingDate: Day;
  /** `billingDate` is the first charge after a free trial. */
  hasTrial: boolean;
  /** StatusId: Active, Paused or Cancelled. */
  statusId: string;
  categoryId: string | null;
  categoryName: string | null;
  paymentMethod: string;
  notes: string;
};

/** Everything the repository saves for a subscription. Status is set separately. */
export type SubscriptionInput = {
  name: string;
  priceCents: number;
  intervalCount: number;
  intervalUnitId: string;
  billingDate: Day;
  hasTrial: boolean;
  categoryId: string | null;
  paymentMethod: string;
  notes: string;
};

/** Raw form values, as typed. The service validates and tidies them. */
export type SubscriptionFormValues = {
  name: string;
  /** Dollars as typed, e.g. "15.49". */
  price: string;
  intervalCount: string;
  intervalUnitId: string;
  /** '' until a date is picked. */
  billingDate: Day;
  hasTrial: boolean;
  categoryId: string | null;
  paymentMethod: string;
  notes: string;
};

export type SubscriptionFormErrors = {
  name?: string;
  price?: string;
  intervalCount?: string;
  billingDate?: string;
};

export type SaveSubscriptionResult =
  | { status: 'saved'; id: string }
  | { status: 'invalid'; errors: SubscriptionFormErrors };

/** Show totals and prices per month or per year. */
export type Period = 'month' | 'year';

/** Order of the main list: soonest charge first, or most expensive first. */
export type SortOrder = 'due' | 'cost';

/** One slice of the spending breakdown. Uncategorised subscriptions share a null slice. */
export type CategoryTotal = {
  categoryId: string | null;
  name: string;
  cents: number;
  /** 0 to 1, of the total. */
  share: number;
};

export type SpendingOverview = {
  /** Active subscriptions that are not in a free trial. */
  totalCents: number;
  activeCount: number;
  trialCount: number;
  /** Largest first. */
  categories: CategoryTotal[];
};

/** A subscription with what the list needs worked out for today. */
export type SubscriptionRowData = Subscription & {
  /** Next charge, or null when paused or cancelled. */
  nextCharge: Day | null;
  inTrial: boolean;
  /** Within the next three days. */
  dueSoon: boolean;
  monthlyCents: number;
  yearlyCents: number;
};
