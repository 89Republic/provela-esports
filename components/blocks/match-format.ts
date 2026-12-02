// Match times are shown in GMT, which is Ghana time, so every format pins UTC.

const DAY = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const TIME = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' });

function parse(iso: string): Date | null {
  const date = new Date(iso);
  return iso && !Number.isNaN(date.getTime()) ? date : null;
}

/** "2026-06-05T17:00:00Z" → "FRI 5 JUN". Empty for missing or bad dates. */
export function formatMatchDay(iso: string): string {
  const date = parse(iso);
  return date ? DAY.format(date).replace(',', '').toUpperCase() : '';
}

/** "2026-06-05T17:00:00Z" → "17:00". Empty for missing or bad dates. */
export function formatMatchTime(iso: string): string {
  const date = parse(iso);
  return date ? TIME.format(date) : '';
}
