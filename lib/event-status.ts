import type { Tournament } from '@/lib/types';

/**
 * Where an FCX event is in its life, worked out from its dates:
 * - `open`: registration is open and the event hasn't started
 * - `upcoming`: not started, registration closed or not offered
 * - `live`: between its start and end (shown as "Under way")
 * - `past`: after its end
 */
export type EventStatus = 'upcoming' | 'open' | 'live' | 'past';

/** What the Register button should say and do. */
export type RegistrationState = 'open' | 'full' | 'closed' | 'live' | 'past';

const REGISTRATION_CLOSE_LABEL = /registration\s+close/i;

function toTime(iso: string | undefined): number | null {
  if (!iso) return null;
  const time = new Date(iso).getTime();
  return Number.isNaN(time) ? null : time;
}

/**
 * UTC ISO of when registration closes: the event's own field, else its schedule item
 * labelled "Registration closes". Empty when the event has neither.
 */
export function registrationCloseTime(event: Tournament): string {
  if (toTime(event.registrationClosesAt) !== null) return event.registrationClosesAt as string;
  const item = event.schedule.find((entry) => REGISTRATION_CLOSE_LABEL.test(entry.label));
  return item && toTime(item.date) !== null ? item.date : '';
}

/** The stored status, for events whose dates can't be read. */
function storedStatus(event: Tournament): EventStatus {
  if (event.status === 'past') return 'past';
  if (event.status === 'active') return 'live';
  return event.registrationOpen ? 'open' : 'upcoming';
}

/**
 * Status from the dates, so an event moves from open to under way to past on its own.
 * `registrationOpen` stays as the organiser's switch: an event is only `open` while that
 * is on, and registration then closes by itself at the close time (or at the start, when
 * no close time is set).
 */
export function getEventStatus(event: Tournament, now: Date = new Date()): EventStatus {
  const start = toTime(event.startDate);
  const end = toTime(event.endDate);
  if (start === null || end === null) return storedStatus(event);

  const nowMs = now.getTime();
  if (nowMs > end) return 'past';
  if (nowMs >= start) return 'live';
  if (!event.registrationOpen) return 'upcoming';

  const close = toTime(registrationCloseTime(event));
  return close === null || nowMs < close ? 'open' : 'upcoming';
}

/** True when every team slot is taken. Events without a capacity are never full. */
export function isEventFull(event: Tournament): boolean {
  return Boolean(event.capacity) && event.participants.length >= (event.capacity as number);
}

export function getRegistrationState(event: Tournament, now: Date = new Date()): RegistrationState {
  const status = getEventStatus(event, now);
  if (status === 'past' || status === 'live') return status;
  if (status === 'upcoming') return 'closed';
  return isEventFull(event) ? 'full' : 'open';
}
