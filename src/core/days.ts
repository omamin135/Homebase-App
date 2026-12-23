// Plain TypeScript: no React, Expo or database imports, so services can use it.

/** A local calendar date, YYYY-MM-DD. */
export type Day = string;

// Days are local dates as 'YYYY-MM-DD' strings, so they sort and
// compare as text and never shift with time zones. Arithmetic goes through UTC.

const pad = (n: number) => String(n).padStart(2, '0');

export const toDay = (y: number, m: number, d: number): Day => `${y}-${pad(m)}-${pad(d)}`;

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
