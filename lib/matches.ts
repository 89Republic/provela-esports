import { divisionScheduleToMatches, type MatchDivisionSource } from '@/lib/division-matches';
import { matchFixtures } from '@/lib/match-fixtures';
import { filterMatches } from '@/lib/match-filters';
import { withStatus } from '@/lib/match-status';
import type { Match, MatchFilters } from '@/lib/types';

/**
 * Resolves match records from division schedules stored in MongoDB. In development,
 * falls back to `matchFixtures(now)` when divisions do not yet have any upcoming,
 * live, or scored fixtures.
 */
async function loadMatches(divisions: MatchDivisionSource[], now: Date): Promise<Match[]> {
  const fromDivisions = divisionScheduleToMatches(divisions, now);
  if (process.env.NODE_ENV !== 'development') {
    return fromDivisions;
  }

  const hasConfiguredFixtures = fromDivisions.some(
    (match) => match.status === 'upcoming' || match.status === 'live' || Boolean(match.score),
  );
  if (hasConfiguredFixtures) {
    return fromDivisions;
  }

  return matchFixtures(now).map((record) => withStatus(record, now));
}

/**
 * The one way pages get matches: the homepage, team pages and the Matches page all call
 * this, so they always agree.
 *
 * Returns live matches first, then upcoming soonest first, then results most recent
 * first. Pass `divisions` when filtering by game or reading division fixtures.
 */
export async function getMatches(
  filters: MatchFilters = {},
  { divisions = [], now = new Date() }: { divisions?: MatchDivisionSource[]; now?: Date } = {},
): Promise<Match[]> {
  const matches = await loadMatches(divisions, now);
  return filterMatches(matches, filters, divisions);
}
