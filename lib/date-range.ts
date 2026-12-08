/**
 * Whole-day ranges for the date filter. A day is "YYYY-MM-DD" and always means that day
 * in GMT, the clock every fixture time on the site is shown in. Month and weekday names
 * are fixed lists, not Intl, so the server and every browser print the same text.
 */

/** Either end may be missing: `{ from }` is "from that day on", `{}` is any date. */
export type DayRange = { from?: string; to?: string };

export type DatePreset = 'any' | 'week' | 'month' | 'custom';

const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** GMT midnight of a day, or null when the text isn't a real calendar day. */
function dayTime(day: string | undefined): number | null {
  const match = day ? DAY_PATTERN.exec(day) : null;
  if (!match) return null;
  const [year, month, date] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const time = Date.UTC(year, month - 1, date);
  const check = new Date(time);
  // Date.UTC rolls 31 Feb over into March; a rolled date was never a real day.
  const real = check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === date;
  return real ? time : null;
}

function timeToDay(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

export function isDay(value: string | undefined): value is string {
  return dayTime(value) !== null;
}

/** The GMT day an instant falls on. */
export function gmtDay(now: Date = new Date()): string {
  return timeToDay(now.getTime());
}

/** The two days as a range, earlier one first. */
export function rangeBetween(a: string, b: string): Required<DayRange> {
  return a <= b ? { from: a, to: b } : { from: b, to: a };
}

/** Drops an end that isn't a real day and puts the two ends in order. */
export function normalizeRange(range: DayRange): DayRange {
  const from = isDay(range.from) ? range.from : undefined;
  const to = isDay(range.to) ? range.to : undefined;
  if (from && to) return rangeBetween(from, to);
  if (from) return { from };
  return to ? { to } : {};
}

/** Monday to Sunday of the GMT week `now` falls in, or the first to last day of its month. */
export function presetRange(preset: 'week' | 'month', now: Date = new Date()): Required<DayRange> {
  const today = new Date(dayTime(gmtDay(now)) as number);
  if (preset === 'week') {
    const monday = today.getTime() - ((today.getUTCDay() + 6) % 7) * DAY_MS;
    return { from: timeToDay(monday), to: timeToDay(monday + 6 * DAY_MS) };
  }
  const [year, month] = [today.getUTCFullYear(), today.getUTCMonth()];
  return { from: timeToDay(Date.UTC(year, month, 1)), to: timeToDay(Date.UTC(year, month + 1, 0)) };
}

/** Which quick choice a range is: none set, this week, this month, or the user's own. */
export function presetOf(range: DayRange, now: Date = new Date()): DatePreset {
  const { from, to } = normalizeRange(range);
  if (!from && !to) return 'any';
  for (const preset of ['week', 'month'] as const) {
    const candidate = presetRange(preset, now);
    if (candidate.from === from && candidate.to === to) return preset;
  }
  return 'custom';
}

function parts(day: string) {
  const date = new Date(dayTime(day) as number);
  return {
    weekday: WEEKDAYS[date.getUTCDay()],
    date: date.getUTCDate(),
    month: MONTHS[date.getUTCMonth()],
    year: date.getUTCFullYear(),
  };
}

/** "Mon 8 Jun". Empty for text that isn't a real day. */
export function formatDay(day: string): string {
  if (!isDay(day)) return '';
  const { weekday, date, month } = parts(day);
  return `${weekday} ${date} ${month}`;
}

/**
 * Short text for the closed control: "8 – 19 Jun", "28 May – 3 Jun", "8 Jun", "From 8 Jun".
 * The year shows only when the range leaves the current GMT year. Empty when no day is set.
 */
export function formatRange(range: DayRange, now: Date = new Date()): string {
  const { from, to } = normalizeRange(range);
  const thisYear = now.getUTCFullYear();
  const single = (day: string) => {
    const { date, month, year } = parts(day);
    return year === thisYear ? `${date} ${month}` : `${date} ${month} ${year}`;
  };

  if (!from && !to) return '';
  if (from && !to) return `From ${single(from)}`;
  if (to && !from) return `Until ${single(to)}`;
  if (from === to) return single(from as string);

  const [a, b] = [parts(from as string), parts(to as string)];
  if (a.year !== b.year) return `${a.date} ${a.month} ${a.year} – ${b.date} ${b.month} ${b.year}`;
  const year = a.year === thisYear ? '' : ` ${a.year}`;
  if (a.month === b.month) return `${a.date} – ${b.date} ${b.month}${year}`;
  return `${a.date} ${a.month} – ${b.date} ${b.month}${year}`;
}

/**
 * A span written out in full, year included: "8 to 19 Jul 2026", "28 Jun to 3 Jul 2026",
 * "8 Jul 2026" for a single day. Empty when either day is unreadable.
 */
export function formatSpan(from: string, to: string, { year = true }: { year?: boolean } = {}): string {
  if (!isDay(from) || !isDay(to)) return '';
  const [a, b] = [parts(from), parts(to)];
  // A span inside one year can drop the year where space is short; across two it never does.
  const yearOf = (day: { year: number | string }) => (year ? ` ${day.year}` : '');
  if (from === to) return `${a.date} ${a.month}${yearOf(a)}`;
  if (a.year !== b.year) return `${a.date} ${a.month} ${a.year} to ${b.date} ${b.month} ${b.year}`;
  if (a.month !== b.month) return `${a.date} ${a.month} to ${b.date} ${b.month}${yearOf(b)}`;
  return `${a.date} to ${b.date} ${b.month}${yearOf(b)}`;
}

/**
 * The calendar draws plain dates in the browser's own clock. These two carry a day across
 * unchanged, so 8 Jun picked in any time zone is the GMT day 8 Jun. Noon keeps a
 * daylight-saving shift from moving the date onto a neighbouring day.
 */
export function dayToCalendarDate(day: string | undefined): Date | undefined {
  const match = isDay(day) ? DAY_PATTERN.exec(day) : null;
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12) : undefined;
}

export function calendarDateToDay(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
