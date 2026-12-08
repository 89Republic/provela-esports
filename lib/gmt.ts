/**
 * Labels for a moment in time, always in GMT, the clock the whole site shows. They are
 * built from fixed lists, not Intl, so the server and every browser print the same text.
 * Each returns '' for a time it cannot read, so a caller can drop the line.
 */
import { formatDay, formatSpan, gmtDay } from './date-range.ts';

function toDate(iso: string | undefined): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "Sun 5 Jul" */
export function gmtDayLabel(iso: string | undefined): string {
  const date = toDate(iso);
  return date ? formatDay(gmtDay(date)) : '';
}

/** "23:59" */
export function gmtTimeLabel(iso: string | undefined): string {
  const date = toDate(iso);
  if (!date) return '';
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}

/** "Sun 5 Jul, 23:59" */
export function gmtDayTimeLabel(iso: string | undefined): string {
  const day = gmtDayLabel(iso);
  return day ? `${day}, ${gmtTimeLabel(iso)}` : '';
}

/** "8 to 19 Jul 2026" for the days two moments fall on; "8 to 19 Jul" with `year: false`. */
export function gmtSpanLabel(
  startIso: string | undefined,
  endIso: string | undefined,
  options: { year?: boolean } = {},
): string {
  const [start, end] = [toDate(startIso), toDate(endIso)];
  return start && end ? formatSpan(gmtDay(start), gmtDay(end), options) : '';
}
