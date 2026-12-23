// Plain TypeScript: no React, Expo or database imports.
import { dayParts, daysBetween, formatDay, isDay, MONTHS, type Day } from '../../core/days';
import type { TravelRepository } from './repository';
import type {
  Category,
  NameErrors,
  PackingGroup,
  PackingItem,
  PackingItemFormValues,
  PackingItemInput,
  SaveResult,
  Todo,
  TodoFormValues,
  Trip,
  TripDetail,
  TripFormErrors,
  TripFormValues,
  TripInput,
  TripsView,
  TripSummary,
} from './types';

/** Collapses runs of whitespace and trims, so "  9   pairs " is saved as "9 pairs". */
const tidy = (text: string) => text.replace(/\s+/g, ' ').trim();

type Built<TInput, TErrors> = { ok: true; input: TInput } | { ok: false; errors: TErrors };

// ---------------------------------------------------------------------------
// Trips.
// ---------------------------------------------------------------------------

/** How many recent trips a new trip can copy its lists from. */
const COPY_SOURCES = 3;

/** Splits trips into upcoming (or under way) and past, as of `today`. */
export function tripsView(trips: TripSummary[], today: Day): TripsView {
  const byStart = [...trips].sort((a, b) => a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name));
  const latestFirst = [...byStart].reverse();
  return {
    upcoming: byStart.filter((t) => t.endDate >= today),
    past: latestFirst.filter((t) => t.endDate < today),
    copySources: latestFirst.slice(0, COPY_SOURCES),
  };
}

/**
 * "Sat, Jan 16 – Sun, Jan 24", or one date for a day trip. The year is added
 * when it isn't this year, and only once when both dates share it.
 */
export function tripDates({ startDate, endDate }: Pick<Trip, 'startDate' | 'endDate'>, today: Day): string {
  if (startDate === endDate) return formatDay(startDate, today);
  const sameYear = dayParts(startDate).y === dayParts(endDate).y;
  // Formatting against its own year leaves the year off the first date.
  return `${formatDay(startDate, sameYear ? startDate : today)} – ${formatDay(endDate, today)}`;
}

/** "in 25 days", "tomorrow", "today", "now" while away, or '' once the trip is over. */
export function tripCountdown({ startDate, endDate }: Pick<Trip, 'startDate' | 'endDate'>, today: Day): string {
  if (endDate < today) return '';
  const days = daysBetween(today, startDate);
  if (days < 0) return 'now';
  if (days === 0) return 'today';
  return days === 1 ? 'tomorrow' : `in ${days} days`;
}

/** "Jan 16, 2027", short enough for a half-width form field. */
export function shortDate(day: Day): string {
  const { y, m, d } = dayParts(day);
  return `${MONTHS[m - 1].slice(0, 3)} ${d}, ${y}`;
}

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

/** "14 items and 7 to-dos". */
export const listSizes = (t: TripSummary) => `${plural(t.packingCount, 'item')} and ${plural(t.todoCount, 'to-do')}`;

/** "5 of 14 packed · 2 of 7 to-dos done". */
export const progressLine = (t: TripSummary) =>
  `${t.packedCount} of ${t.packingCount} packed · ${t.doneCount} of ${plural(t.todoCount, 'to-do')} done`;

/** Form values for a trip, or an empty form for a new one. */
export const tripFormValues = (trip: Trip | null): TripFormValues => ({
  name: trip?.name ?? '',
  startDate: trip?.startDate ?? '',
  endDate: trip?.endDate ?? '',
  copyFromId: null,
});

/** Validates and tidies the trip form. A day trip starts and ends on the same day. */
export function buildTripInput(form: TripFormValues): Built<TripInput, TripFormErrors> {
  const errors: TripFormErrors = {};
  const name = tidy(form.name);
  if (!name) errors.name = 'Enter where you are going';
  if (!isDay(form.startDate)) errors.startDate = 'Pick a date';
  if (!isDay(form.endDate)) errors.endDate = 'Pick a date';
  else if (isDay(form.startDate) && form.endDate < form.startDate) errors.endDate = 'Must be after leaving';
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, input: { name, startDate: form.startDate, endDate: form.endDate } };
}

// ---------------------------------------------------------------------------
// Packing list and to-dos.
// ---------------------------------------------------------------------------

/**
 * Items grouped by category, in category order, leaving out empty categories.
 * Packed items keep their place, so the list doesn't move while packing.
 */
export function groupPacking(items: PackingItem[], categories: Category[]): PackingGroup[] {
  return categories
    .map((category, order) => {
      const own = items.filter((i) => i.categoryId === category.id);
      return { category, order, items: own, packedCount: own.filter((i) => i.isPacked).length };
    })
    .filter((g) => g.items.length > 0);
}

/** What is left to do first, then what is done, each in the order added. */
export const sortTodos = (todos: Todo[]): Todo[] => [...todos.filter((t) => !t.isDone), ...todos.filter((t) => t.isDone)];

export function buildPackingItemInput(form: PackingItemFormValues): Built<PackingItemInput, NameErrors> {
  const name = tidy(form.name);
  if (!name) return { ok: false, errors: { name: 'Enter what to pack' } };
  return { ok: true, input: { name, quantity: tidy(form.quantity), categoryId: form.categoryId } };
}

export function buildTodoInput(form: TodoFormValues): Built<{ name: string }, NameErrors> {
  const name = tidy(form.name);
  if (!name) return { ok: false, errors: { name: 'Enter what to do' } };
  return { ok: true, input: { name } };
}

export function createTravelService(repo: TravelRepository) {
  return {
    listTrips: async (today: Day): Promise<TripsView> => tripsView(await repo.listTrips(), today),

    /** A trip with its lists and the categories to pick from, or null if it does not exist. */
    async getTrip(id: string): Promise<TripDetail | null> {
      const [trip, categories, items, todos] = await Promise.all([
        repo.getTrip(id),
        repo.listCategories(),
        repo.listPackingItems(id),
        repo.listTodos(id),
      ]);
      return trip && { trip, categories, items, todos };
    },

    /**
     * Validates the form and adds (no `id`) or updates the trip. A new trip can
     * start with a copy of another trip's lists, with nothing ticked.
     */
    async saveTrip(form: TripFormValues, id?: string): Promise<SaveResult<TripFormErrors>> {
      const built = buildTripInput(form);
      if (!built.ok) return { status: 'invalid', errors: built.errors };
      if (id === undefined) return { status: 'saved', id: await repo.addTrip(built.input, form.copyFromId) };
      await repo.updateTrip(id, built.input);
      return { status: 'saved', id };
    },

    /** Validates the form and adds (no `id`) or updates a packing item of the trip. */
    async savePackingItem(tripId: string, form: PackingItemFormValues, id?: string): Promise<SaveResult<NameErrors>> {
      const built = buildPackingItemInput(form);
      if (!built.ok) return { status: 'invalid', errors: built.errors };
      if (id === undefined) return { status: 'saved', id: await repo.addPackingItem(tripId, built.input) };
      await repo.updatePackingItem(id, built.input);
      return { status: 'saved', id };
    },

    /** Validates the form and adds (no `id`) or updates a to-do of the trip. */
    async saveTodo(tripId: string, form: TodoFormValues, id?: string): Promise<SaveResult<NameErrors>> {
      const built = buildTodoInput(form);
      if (!built.ok) return { status: 'invalid', errors: built.errors };
      if (id === undefined) return { status: 'saved', id: await repo.addTodo(tripId, built.input.name) };
      await repo.updateTodo(id, built.input.name);
      return { status: 'saved', id };
    },

    deleteTrip: (id: string) => repo.deleteTrip(id),
    setPacked: (id: string, isPacked: boolean) => repo.setPacked(id, isPacked),
    deletePackingItem: (id: string) => repo.deletePackingItem(id),
    setDone: (id: string, isDone: boolean) => repo.setDone(id, isDone),
    deleteTodo: (id: string) => repo.deleteTodo(id),
  };
}
