/**
 * The match bar that sits directly under the homepage's hero, worked out from the matches:
 * one lead cell (the match being played, else the next fixture) and up to three plates.
 * With no matches at all there is no bar.
 *
 * Pure: it reads nothing but what it is handed.
 */
import type { Match } from './types.ts';

/** Plates beside the lead cell. */
export const BAR_PLATES = 3;
/** Fixtures the bar may show in all, the lead one included. */
export const BAR_FIXTURES = 3;

export interface MatchBarPlate {
  kind: 'next' | 'result';
  match: Match;
}

export interface MatchBar {
  /** The match being played now: the lead cell. */
  live?: Match;
  /** With nothing live, the next fixture leads. */
  leadNext?: Match;
  /** True when nothing is live and nothing is ahead, so the lead cell says so. */
  noFixtures: boolean;
  /** Fixtures ahead first, soonest first, then results: wins first, then the most recent. */
  plates: MatchBarPlate[];
}

const startTime = (match: Match) => {
  const time = new Date(match.startsAt).getTime();
  return Number.isNaN(time) ? 0 : time;
};

const won = (match: Match) => (match.score && match.score.us > match.score.them ? 1 : 0);

/** Builds the bar from matches already in `getMatches` order. */
export function buildMatchBar(matches: Match[]): MatchBar | undefined {
  const live = matches.find((match) => match.status === 'live');
  const upcoming = matches.filter((match) => match.status === 'upcoming').slice(0, BAR_FIXTURES);
  const results = matches
    .filter((match) => match.status === 'past')
    .sort((a, b) => won(b) - won(a) || startTime(b) - startTime(a));
  if (!live && upcoming.length === 0 && results.length === 0) return undefined;

  const leadNext = live ? undefined : upcoming[0];
  // Beside a live match, at most two fixtures, so a result always has a plate if one exists.
  const ahead = (live ? upcoming : upcoming.slice(1)).slice(0, results.length > 0 ? BAR_PLATES - 1 : BAR_PLATES);
  const plates: MatchBarPlate[] = [
    ...ahead.map((match) => ({ kind: 'next' as const, match })),
    ...results.map((match) => ({ kind: 'result' as const, match })),
  ].slice(0, BAR_PLATES);

  return { live, leadNext, noFixtures: !live && upcoming.length === 0, plates };
}
