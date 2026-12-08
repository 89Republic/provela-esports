import type { Division, Match, MatchFilters, MatchStatus } from '@/lib/types';

const STATUS_ORDER: Record<MatchStatus, number> = { live: 0, upcoming: 1, past: 2 };

function startTime(match: Match): number {
  const time = new Date(match.startsAt).getTime();
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time;
}

/** Live first, then upcoming soonest first, then results most recent first. */
export function sortMatches(matches: Match[]): Match[] {
  return [...matches].sort((a, b) => {
    if (a.status !== b.status) return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    const diff = startTime(a) - startTime(b);
    return a.status === 'past' ? -diff : diff;
  });
}

/** Start of a "YYYY-MM-DD" day in GMT, or null when the text isn't a real date. */
function dayStart(day: string | undefined): number | null {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const time = Date.parse(`${day}T00:00:00.000Z`);
  return Number.isNaN(time) ? null : time;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Applies every filter that is set, then sorts and trims. The game filter reads each
 * match's team from `divisions`; a match whose team isn't found there never matches a game.
 * `from` and `to` are whole days in GMT, both included.
 */
export function filterMatches(
  matches: Match[],
  filters: MatchFilters,
  divisions: Pick<Division, 'id' | 'game'>[] = [],
): Match[] {
  const from = dayStart(filters.from);
  const to = dayStart(filters.to);
  const gameByTeam = new Map(divisions.map((division) => [division.id, division.game]));

  const kept = matches.filter((match) => {
    if (filters.teamId && match.teamId !== filters.teamId) return false;
    if (filters.status && match.status !== filters.status) return false;
    if (filters.game && gameByTeam.get(match.teamId) !== filters.game) return false;

    if (from !== null || to !== null) {
      const start = new Date(match.startsAt).getTime();
      if (Number.isNaN(start)) return false;
      if (from !== null && start < from) return false;
      if (to !== null && start >= to + DAY_MS) return false;
    }
    return true;
  });

  const sorted = sortMatches(kept);
  return filters.limit && filters.limit > 0 ? sorted.slice(0, filters.limit) : sorted;
}
