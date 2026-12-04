import { getEventStatus, registrationCloseTime } from '@/lib/event-status';
import type { Tournament } from '@/lib/types';
import { formatShortDate } from '@/lib/utils';

const latestFirst = (a: { date: string }, b: { date: string }) =>
  new Date(b.date).getTime() - new Date(a.date).getTime();

/** "Grand Final" → "Grand final" */
function sentenceCase(label: string) {
  return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
}

/**
 * One context line for the prize plate, from real data: the event and its final.
 * "FCX Pro Series S2 · Grand final 15 Jun". Just the event name when no final is scheduled.
 */
export function prizeContext(tournament: Tournament): string {
  const final = tournament.schedule
    .filter((item) => /\bfinal\b/i.test(item.label) && formatShortDate(item.date))
    .sort(latestFirst)[0];
  // non-breaking spaces keep "Final 19 Jul" on one line
  const when = final && `${sentenceCase(final.label)} ${formatShortDate(final.date)}`.replace(/ /g, '\u00A0');
  return when ? `${tournament.name} · ${when}` : tournament.name;
}

/** "5 Jul": the day registration closes, or '' when the event doesn't say. */
export function registrationClosesOn(tournament: Tournament): string {
  return formatShortDate(registrationCloseTime(tournament));
}

/**
 * Open while the organiser's switch is on and neither the close time nor the start has
 * passed. Takes one argument only, so it is safe to hand straight to `find` and `filter`.
 */
export function isRegistrationOpen(tournament: Tournament): boolean {
  return getEventStatus(tournament) === 'open';
}

const byTime = (iso: string) => {
  const time = new Date(iso).getTime();
  return Number.isNaN(time) ? 0 : time;
};

/** The event open for registration; when several are, the one that starts soonest. */
export function findOpenEvent(events: Tournament[], now: Date = new Date()): Tournament | undefined {
  return events
    .filter((event) => getEventStatus(event, now) === 'open')
    .sort((a, b) => byTime(a.startDate) - byTime(b.startDate))[0];
}

/** The event being played now; when several are, the one that started most recently. */
export function findUnderWayEvent(events: Tournament[], now: Date = new Date()): Tournament | undefined {
  return events
    .filter((event) => getEventStatus(event, now) === 'live')
    .sort((a, b) => byTime(b.startDate) - byTime(a.startDate))[0];
}

/** Announced events that aren't taking registrations, soonest first. */
export function upcomingEvents(events: Tournament[], now: Date = new Date()): Tournament[] {
  return events
    .filter((event) => getEventStatus(event, now) === 'upcoming')
    .sort((a, b) => byTime(a.startDate) - byTime(b.startDate));
}

/** Finished events, most recent first. */
export function pastEvents(events: Tournament[], now: Date = new Date()): Tournament[] {
  return events
    .filter((event) => getEventStatus(event, now) === 'past')
    .sort((a, b) => byTime(b.endDate) - byTime(a.endDate));
}

/** The winner's name: the event's champion, else the top of its standings, else ''. */
export function championOf(tournament: Tournament): string {
  const named = tournament.champion?.name.trim();
  if (named) return named;
  const top = [...tournament.standings].sort((a, b) => a.rank - b.rank)[0];
  return top?.rank === 1 ? top.name : '';
}

/** The result line for the final ("Grand Final: Provela EA FC 3-2 Apex Eleven"), or ''. */
export function finalLine(tournament: Tournament): string {
  const finals = tournament.results.filter((line) => /\bfinal\b/i.test(line) && !/\bsemi/i.test(line));
  return finals[finals.length - 1] ?? '';
}

/** "0 of 32" when the event has a capacity, otherwise the plain count. */
export function teamsCount(tournament: Tournament): string {
  const registered = tournament.participants.length;
  return tournament.capacity ? `${registered} of ${tournament.capacity}` : `${registered}`;
}
