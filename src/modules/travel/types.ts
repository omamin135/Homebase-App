// Plain domain types for the Travel module. No framework or database imports.
import type { Day } from '../../core/days';

export type Trip = {
  id: string;
  name: string;
  /** First and last day of the trip. */
  startDate: Day;
  endDate: Day;
};

export type TripInput = Omit<Trip, 'id'>;

/** A trip with how far along its lists are. */
export type TripSummary = Trip & {
  packingCount: number;
  packedCount: number;
  todoCount: number;
  doneCount: number;
};

/** What the trips page shows, split by whether the trip is over. */
export type TripsView = {
  /** Soonest first, including a trip that is under way. */
  upcoming: TripSummary[];
  /** Most recent first. */
  past: TripSummary[];
  /** The latest few trips, whose lists a new trip can start from. */
  copySources: TripSummary[];
};

/** Categories have no stored colour: the UI derives one from their order. */
export type Category = {
  id: string;
  name: string;
};

export type PackingItem = {
  id: string;
  categoryId: string;
  name: string;
  /** Free text such as "9 pairs". Empty when not given. */
  quantity: string;
  isPacked: boolean;
};

/** What the repository saves for a packing item. Packed state is set separately. */
export type PackingItemInput = {
  categoryId: string;
  name: string;
  quantity: string;
};

/** The packing items of one category. */
export type PackingGroup = {
  category: Category;
  /** The category's place in creation order, which decides its colour. */
  order: number;
  items: PackingItem[];
  packedCount: number;
};

export type Todo = {
  id: string;
  name: string;
  isDone: boolean;
};

/** Everything the trip page shows. */
export type TripDetail = {
  trip: Trip;
  categories: Category[];
  items: PackingItem[];
  todos: Todo[];
};

/** Raw form values, as typed. The service validates and tidies them. */
export type TripFormValues = {
  name: string;
  /** '' until a date is picked. */
  startDate: Day | '';
  endDate: Day | '';
  /** New trips only: the trip whose lists are copied, or null to start empty. */
  copyFromId: string | null;
};

export type PackingItemFormValues = PackingItemInput;

export type TodoFormValues = { name: string };

export type SaveResult<TErrors> = { status: 'saved'; id: string } | { status: 'invalid'; errors: TErrors };

export type TripFormErrors = { name?: string; startDate?: string; endDate?: string };
export type NameErrors = { name: string };

/** Which of a trip's two lists a row is on. */
export type ListKind = 'packing' | 'todo';
