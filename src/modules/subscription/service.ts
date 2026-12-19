// Plain TypeScript: no React, Expo or database imports.
import { IntervalUnitId, StatusId } from './reference-ids';
import type { SubscriptionRepository } from './repository';
import type {
  Category,
  CategoryTotal,
  Day,
  Period,
  SaveSubscriptionResult,
  SortOrder,
  SpendingOverview,
  Subscription,
  SubscriptionFormErrors,
  SubscriptionFormValues,
  SubscriptionInput,
  SubscriptionRowData,
} from './types';

// ---------------------------------------------------------------------------
// Calendar days. Days are local dates as 'YYYY-MM-DD' strings, so they sort and
// compare as text and never shift with time zones. Arithmetic goes through UTC.
// ---------------------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, '0');

const toDay = (y: number, m: number, d: number): Day => `${y}-${pad(m)}-${pad(d)}`;

/** Year, month (1-12) and day of a Day. */
export function dayParts(day: Day): { y: number; m: number; d: number } {
  const [y, m, d] = day.split('-').map(Number);
  return { y, m, d };
}

export const isDay = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text);

/** Today in the phone's time zone. */
export const localToday = (now: Date): Day => toDay(now.getFullYear(), now.getMonth() + 1, now.getDate());

export const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

const utc = (day: Day) => {
  const { y, m, d } = dayParts(day);
  return Date.UTC(y, m - 1, d);
};

const MS_PER_DAY = 86_400_000;

/** Whole days from `a` to `b` (negative when `b` is earlier). */
export const daysBetween = (a: Day, b: Day) => Math.round((utc(b) - utc(a)) / MS_PER_DAY);

export function addDays(day: Day, n: number): Day {
  const t = new Date(utc(day) + n * MS_PER_DAY);
  return toDay(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

/** Day of the week, 0 = Sunday. */
export const weekday = (day: Day) => new Date(utc(day)).getUTCDay();

/**
 * `anchor` moved on by `n` units. Months and years keep the anchor's day of the
 * month where they can and use the month's last day where they can't, so a
 * charge on the 31st falls on Feb 28 and is back on Mar 31 the month after.
 */
export function addUnits(anchor: Day, unitId: string, n: number): Day {
  if (unitId === IntervalUnitId.Week) return addDays(anchor, n * 7);
  const { y, m, d } = dayParts(anchor);
  const months = unitId === IntervalUnitId.Year ? n * 12 : n;
  const total = m - 1 + months;
  const year = y + Math.floor(total / 12);
  const month = (((total % 12) + 12) % 12) + 1;
  return toDay(year, month, Math.min(d, daysInMonth(year, month)));
}

// Whole units from `a` to `b`, rounded down; only used to skip ahead quickly.
function unitsBetween(a: Day, b: Day, unitId: string): number {
  if (unitId === IntervalUnitId.Week) return Math.floor(daysBetween(a, b) / 7);
  const pa = dayParts(a);
  const pb = dayParts(b);
  const months = (pb.y - pa.y) * 12 + (pb.m - pa.m);
  return unitId === IntervalUnitId.Year ? Math.floor(months / 12) : months;
}

type Rule = Pick<Subscription, 'billingDate' | 'intervalCount' | 'intervalUnitId'>;

/**
 * The first charge on or after `today`: the billing date if it is still ahead,
 * otherwise the billing date stepped forward by the repeat rule. Every step is
 * worked out from the billing date itself, so month-end dates never drift.
 */
export function nextChargeFrom(rule: Rule, today: Day): Day {
  const { billingDate, intervalUnitId } = rule;
  const count = Math.max(1, rule.intervalCount);
  if (billingDate >= today) return billingDate;
  // Start a step short of the estimate (month lengths vary), then walk forward.
  let i = Math.max(0, Math.floor(unitsBetween(billingDate, today, intervalUnitId) / count) - 1);
  let day = addUnits(billingDate, intervalUnitId, i * count);
  while (day < today) {
    i += 1;
    day = addUnits(billingDate, intervalUnitId, i * count);
  }
  return day;
}

export const isActive = (s: Pick<Subscription, 'statusId'>) => s.statusId === StatusId.Active;

/** Still in its free trial: the first charge (the billing date) is after today. */
export const isInTrial = (s: Subscription, today: Day) => isActive(s) && s.hasTrial && s.billingDate > today;

/** Next charge, or null when the subscription is paused or cancelled. */
export const nextCharge = (s: Subscription, today: Day): Day | null => (isActive(s) ? nextChargeFrom(s, today) : null);

// ---------------------------------------------------------------------------
// Money. Stored as integer cents; per-month figures can be fractional and are
// rounded only for display.
// ---------------------------------------------------------------------------

const WEEKS_PER_YEAR = 52;

/** What a subscription costs per year. */
export function yearlyCents(s: Pick<Subscription, 'priceCents' | 'intervalCount' | 'intervalUnitId'>): number {
  const count = Math.max(1, s.intervalCount);
  if (s.intervalUnitId === IntervalUnitId.Week) return (s.priceCents * WEEKS_PER_YEAR) / count;
  if (s.intervalUnitId === IntervalUnitId.Year) return s.priceCents / count;
  return (s.priceCents * 12) / count;
}

/** What a subscription costs per month, on average (yearly ones spread over 12). */
export const monthlyCents = (s: Pick<Subscription, 'priceCents' | 'intervalCount' | 'intervalUnitId'>) =>
  yearlyCents(s) / 12;

export const periodCents = (row: SubscriptionRowData, period: Period) =>
  period === 'year' ? row.yearlyCents : row.monthlyCents;

/** "$1,224.52". Fractional cents are rounded. */
export function formatMoney(cents: number): string {
  const whole = Math.round(cents);
  const dollars = Math.floor(Math.abs(whole) / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${whole < 0 ? '-' : ''}$${dollars}.${pad(Math.abs(whole) % 100)}`;
}

/** Cents from a typed amount ("15.49", "$1,200", "9.9"), or null if it isn't one. */
export function parseMoney(text: string): number | null {
  const cleaned = text.trim().replace(/[$,\s]/g, '');
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned) && !/^\.\d{1,2}$/.test(cleaned)) return null;
  const [whole, fraction = ''] = cleaned.split('.');
  return Number(whole || '0') * 100 + Number(fraction.padEnd(2, '0'));
}

/** A cents amount as the price field shows it: "15.49". */
export const moneyInput = (cents: number) => `${Math.floor(cents / 100)}.${pad(cents % 100)}`;

// ---------------------------------------------------------------------------
// Words.
// ---------------------------------------------------------------------------

const UNIT_WORDS: Record<string, [string, string]> = {
  [IntervalUnitId.Week]: ['week', 'weeks'],
  [IntervalUnitId.Month]: ['month', 'months'],
  [IntervalUnitId.Year]: ['year', 'years'],
};

const unitWord = (unitId: string, count: number) => (UNIT_WORDS[unitId] ?? UNIT_WORDS[IntervalUnitId.Month])[count === 1 ? 0 : 1];

/** "Every month", "Every 2 weeks". */
export const repeatLabel = (count: number, unitId: string) =>
  count === 1 ? `Every ${unitWord(unitId, 1)}` : `Every ${count} ${unitWord(unitId, count)}`;

/** "/ month", "every 2 weeks": what follows the price on the detail screen. */
export const priceSuffix = (count: number, unitId: string) =>
  count === 1 ? `/ ${unitWord(unitId, 1)}` : `every ${count} ${unitWord(unitId, count)}`;

/** The unit names for the repeat picker, in order. */
export const INTERVAL_UNITS = [
  { id: IntervalUnitId.Week, name: 'Week' },
  { id: IntervalUnitId.Month, name: 'Month' },
  { id: IntervalUnitId.Year, name: 'Year' },
] as const;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "Mon, Dec 14", with the year added when it isn't this year ("Wed, Mar 3, 2027"). */
export function formatDay(day: Day, today: Day): string {
  const { y, m, d } = dayParts(day);
  const base = `${WEEKDAYS[weekday(day)]}, ${MONTHS[m - 1].slice(0, 3)} ${d}`;
  return y === dayParts(today).y ? base : `${base}, ${y}`;
}

/** "December 14, 2026". */
export function formatLongDay(day: Day): string {
  const { y, m, d } = dayParts(day);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** "today", "tomorrow", "in 5 days", "in 3 weeks", "in 4 months". */
export function relativeDue(day: Day, today: Day): string {
  const days = daysBetween(today, day);
  if (days <= 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days < 14) return `in ${days} days`;
  if (days < 60) return `in ${Math.round(days / 7)} weeks`;
  const months = Math.round(days / 30.44);
  return months < 24 ? `in ${months} months` : `in ${Math.round(days / 365.25)} years`;
}

// ---------------------------------------------------------------------------
// Lists and totals.
// ---------------------------------------------------------------------------

const DUE_SOON_DAYS = 3;

/** Adds what the list shows (next charge, trial, per-month and per-year cost) for today. */
export function toRow(s: Subscription, today: Day): SubscriptionRowData {
  const next = nextCharge(s, today);
  return {
    ...s,
    nextCharge: next,
    inTrial: isInTrial(s, today),
    dueSoon: next !== null && daysBetween(today, next) <= DUE_SOON_DAYS,
    monthlyCents: monthlyCents(s),
    yearlyCents: yearlyCents(s),
  };
}

/** Soonest charge first (ties by name), or most expensive first. Rows with no next charge go last. */
export function sortRows(rows: SubscriptionRowData[], order: SortOrder): SubscriptionRowData[] {
  const byName = (a: SubscriptionRowData, b: SubscriptionRowData) => a.name.localeCompare(b.name);
  return [...rows].sort((a, b) => {
    if (order === 'cost') return b.monthlyCents - a.monthlyCents || byName(a, b);
    if (a.nextCharge === b.nextCharge) return byName(a, b);
    if (a.nextCharge === null) return 1;
    if (b.nextCharge === null) return -1;
    return a.nextCharge < b.nextCharge ? -1 : 1;
  });
}

/**
 * The spending card: total of active subscriptions that are not in a free trial,
 * split by category (largest first; uncategorised ones together as "Other").
 */
export function spendingOverview(rows: SubscriptionRowData[], period: Period): SpendingOverview {
  const counted = rows.filter((r) => isActive(r) && !r.inTrial);
  const totalCents = counted.reduce((sum, r) => sum + periodCents(r, period), 0);

  const slices = new Map<string | null, CategoryTotal>();
  for (const r of counted) {
    const slice = slices.get(r.categoryId) ?? {
      categoryId: r.categoryId,
      name: r.categoryName ?? 'Other',
      cents: 0,
      share: 0,
    };
    slice.cents += periodCents(r, period);
    slices.set(r.categoryId, slice);
  }
  const categories = [...slices.values()]
    .map((c) => ({ ...c, share: totalCents > 0 ? c.cents / totalCents : 0 }))
    .sort((a, b) => b.cents - a.cents);

  return {
    totalCents,
    activeCount: rows.filter((r) => isActive(r) && !r.inTrial).length,
    trialCount: rows.filter((r) => r.inTrial).length,
    categories,
  };
}

/** Subscriptions matching every word of the query in the name, category, payment method or notes. */
export function filterRows(rows: SubscriptionRowData[], query: string): SubscriptionRowData[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return rows;
  return rows.filter((r) => {
    const haystack = [r.name, r.categoryName ?? '', r.paymentMethod, r.notes].join(' ').toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}

// Trims and collapses inner whitespace.
const tidy = (text: string) => text.trim().replace(/\s+/g, ' ');

// ---------------------------------------------------------------------------
// The form.
// ---------------------------------------------------------------------------

const MAX_INTERVAL = 99;

export type BuildSubscriptionInputResult =
  | { ok: true; input: SubscriptionInput }
  | { ok: false; errors: SubscriptionFormErrors };

/**
 * Validates the raw form and tidies it for saving: a name, a price, a whole
 * number of units from 1 to 99, and a billing date are required.
 */
export function buildSubscriptionInput(form: SubscriptionFormValues): BuildSubscriptionInputResult {
  const errors: SubscriptionFormErrors = {};

  const name = tidy(form.name);
  if (!name) errors.name = 'Enter a name';

  const priceCents = parseMoney(form.price);
  if (form.price.trim() === '') errors.price = 'Enter a price';
  else if (priceCents === null) errors.price = 'Enter an amount like 15.49';

  const intervalCount = Number(form.intervalCount.trim());
  if (!Number.isInteger(intervalCount) || intervalCount < 1 || intervalCount > MAX_INTERVAL) {
    errors.intervalCount = '1 to 99';
  }

  if (!isDay(form.billingDate)) errors.billingDate = form.hasTrial ? 'Pick the day the trial ends' : 'Pick the next charge date';

  if (errors.name || errors.price || errors.intervalCount || errors.billingDate) return { ok: false, errors };
  return {
    ok: true,
    input: {
      name,
      priceCents: priceCents ?? 0,
      intervalCount,
      intervalUnitId: form.intervalUnitId,
      billingDate: form.billingDate,
      hasTrial: form.hasTrial,
      categoryId: form.categoryId,
      paymentMethod: tidy(form.paymentMethod),
      notes: form.notes.trim(),
    },
  };
}

/**
 * The form's starting values: a saved subscription, or a blank monthly one. A
 * saved subscription shows its next charge (not an old billing date), and its
 * trial switch only while the trial is still on.
 */
export function subscriptionFormValues(s: Subscription | null, today: Day): SubscriptionFormValues {
  if (!s) {
    return {
      name: '',
      price: '',
      intervalCount: '1',
      intervalUnitId: IntervalUnitId.Month,
      billingDate: '',
      hasTrial: false,
      categoryId: null,
      paymentMethod: '',
      notes: '',
    };
  }
  return {
    name: s.name,
    price: moneyInput(s.priceCents),
    intervalCount: String(s.intervalCount),
    intervalUnitId: s.intervalUnitId,
    billingDate: isActive(s) ? nextChargeFrom(s, today) : s.billingDate,
    hasTrial: isInTrial(s, today),
    categoryId: s.categoryId,
    paymentMethod: s.paymentMethod,
    notes: s.notes,
  };
}

export function createSubscriptionService(repo: SubscriptionRepository) {
  return {
    listSubscriptions: () => repo.listSubscriptions(),
    getSubscription: (id: string) => repo.getSubscription(id),
    listCategories: () => repo.listCategories(),
    deleteSubscription: (id: string) => repo.deleteSubscription(id),

    /**
     * Validates the form and saves it. A new subscription starts active. The form
     * shows the next charge rather than the stored billing date; when that and the
     * repeat rule are unchanged, the stored date is kept, so a charge on the 31st
     * doesn't become the 28th just because the form was saved in February.
     */
    async saveSubscription(form: SubscriptionFormValues, today: Day, id?: string): Promise<SaveSubscriptionResult> {
      const built = buildSubscriptionInput(form);
      if (!built.ok) return { status: 'invalid', errors: built.errors };
      const input = built.input;
      if (id !== undefined) {
        const saved = await repo.getSubscription(id);
        const sameRule =
          saved !== null &&
          saved.intervalCount === input.intervalCount &&
          saved.intervalUnitId === input.intervalUnitId &&
          isActive(saved) &&
          nextChargeFrom(saved, today) === input.billingDate;
        if (sameRule) input.billingDate = saved.billingDate;
      }
      const savedId = await repo.saveSubscription(input, id);
      return { status: 'saved', id: savedId };
    },

    pause: (id: string) => repo.setStatus(id, StatusId.Paused),
    cancel: (id: string) => repo.setStatus(id, StatusId.Cancelled),
    /** Active again, charging from `billingDate` (a paused service restarts on a new day). */
    resume: (id: string, billingDate: Day) => repo.setStatus(id, StatusId.Active, billingDate),

    /**
     * Adds a category. A name that already exists (any letter case) returns that
     * category instead of adding a second one.
     */
    async addCategory(rawName: string): Promise<Category> {
      const name = tidy(rawName);
      if (!name) throw new Error('A category needs a name');
      const categories = await repo.listCategories();
      const existing = categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
      if (existing) return existing;
      return repo.addCategory(name);
    },
  };
}
