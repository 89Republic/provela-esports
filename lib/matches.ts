import { matchFixtures } from '@/lib/match-fixtures';
import { filterMatches } from '@/lib/match-filters';
import { withStatus } from '@/lib/match-status';
import type { Division, Match, MatchFilters, MatchRecord } from '@/lib/types';

/**
 * Where match records come from. There is no match store yet, so development gets
 * fixtures and production gets nothing: an empty Matches page is honest, an invented
 * fixture is not. Replacing this function's body is all a real store needs.
 */
async function loadMatchRecords(now: Date): Promise<MatchRecord[]> {
  return process.env.NODE_ENV === 'development' ? matchFixtures(now) : [];
}

/**
 * The one way pages get matches: the homepage, team pages and the Matches page all call
 * this, so they always agree.
 *
 * Returns live matches first, then upcoming soonest first, then results most recent
 * first. Pass `divisions` when filtering by game, since a match only knows its team.
 */
export async function getMatches(
  filters: MatchFilters = {},
  { divisions = [], now = new Date() }: { divisions?: Pick<Division, 'id' | 'game'>[]; now?: Date } = {},
): Promise<Match[]> {
  const records = await loadMatchRecords(now);
  const matches = records.map((record) => withStatus(record, now));
  return filterMatches(matches, filters, divisions);
}
