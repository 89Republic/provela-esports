/**
 * What the homepage puts beside its lead image, and what the row under it holds.
 *
 * The space beside the image goes to the most time-bound thing the club has, in this
 * order: a match being played, the next fixture, recent results, an FCX event taking
 * registrations. With none of those the image takes the full width.
 *
 * Pure: it is handed the matches and events and the current time, and reads nothing else.
 */
import { getEventStatus } from './event-status.ts';
import type { Match, Tournament } from './types.ts';

/** Rows the rail shows under its lead block, per group. */
export const RAIL_NEXT_ROWS = 2;
export const RAIL_RESULT_ROWS = 2;

/** The matches rail: one lead block, then short lists. */
export interface HomeRail {
  /** The match being played now. */
  live?: Match;
  /** Fixtures ahead, soonest first. */
  next: Match[];
  /** Played matches: wins first, then the most recent, as the homepage has always listed them. */
  results: Match[];
}

export type HomeSlot = 'matches' | 'fcx' | 'none';

export interface HomeLayout {
  /** What sits beside the lead image. */
  slot: HomeSlot;
  /** Set when `slot` is "matches". */
  rail?: HomeRail;
  /** The FCX event taking registrations, wherever it is shown. */
  openEvent?: Tournament;
  /** The FCX event being played now. */
  underWayEvent?: Tournament;
  /**
   * Where the FCX block goes: beside the image, as a column in the row below, or nowhere.
   * An event that is only under way never gets a column of its own: it is one line, so it
   * is shown as a strip across the page instead (`underWayAsStrip`).
   */
  fcxPlacement: 'slot' | 'column' | 'none';
  underWayAsStrip: boolean;
}

const byStart = (a: { startDate: string }, b: { startDate: string }) =>
  new Date(a.startDate).getTime() - new Date(b.startDate).getTime();

const startTime = (match: Match) => {
  const time = new Date(match.startsAt).getTime();
  return Number.isNaN(time) ? 0 : time;
};

const won = (match: Match) => (match.score && match.score.us > match.score.them ? 1 : 0);

/** Splits matches (already in `getMatches` order) into the rail's groups. */
export function buildRail(matches: Match[]): HomeRail | undefined {
  const live = matches.find((match) => match.status === 'live');
  const next = matches.filter((match) => match.status === 'upcoming').slice(0, RAIL_NEXT_ROWS);
  const results = matches
    .filter((match) => match.status === 'past')
    .sort((a, b) => won(b) - won(a) || startTime(b) - startTime(a))
    .slice(0, RAIL_RESULT_ROWS);
  if (!live && next.length === 0 && results.length === 0) return undefined;
  return { live, next, results };
}

export function homeLayout(matches: Match[], events: Tournament[], now: Date = new Date()): HomeLayout {
  const rail = buildRail(matches);
  const openEvent = events.filter((event) => getEventStatus(event, now) === 'open').sort(byStart)[0];
  const underWayEvent = events
    .filter((event) => getEventStatus(event, now) === 'live')
    .sort(byStart)
    .reverse()[0];

  const slot: HomeSlot = rail ? 'matches' : openEvent ? 'fcx' : 'none';
  const fcxPlacement = !openEvent ? 'none' : slot === 'fcx' ? 'slot' : 'column';

  return {
    slot,
    rail,
    openEvent,
    underWayEvent,
    fcxPlacement,
    underWayAsStrip: Boolean(underWayEvent) && fcxPlacement === 'none',
  };
}
