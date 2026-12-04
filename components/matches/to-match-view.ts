import type { MatchView } from '@/components/blocks/match-plate';
import type { SampleMatch } from '@/components/matches/sample-matches';
import type { Division } from '@/lib/types';

/**
 * The one place match data meets the plates. At the swap to Developer A's
 * Match entity, only the input type here changes.
 */
export function toMatchView(match: SampleMatch, divisions: Division[]): MatchView {
  const team = divisions.find((division) => division.id === match.teamId);
  return {
    id: match.id,
    state: match.status === 'past' ? 'result' : match.status,
    competition: match.competition,
    teamA: team?.name ?? match.teamId,
    teamB: match.opponent,
    startsAt: match.startsAt,
    score: match.score,
    watchHref: match.streamUrl,
  };
}

/** Results with Won first, then most recent, as the homepage results band shows them. */
export function winsFirst(results: MatchView[]): MatchView[] {
  const won = (view: MatchView) => (view.score && view.score.us > view.score.them ? 1 : 0);
  return [...results].sort(
    (a, b) => won(b) - won(a) || new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime(),
  );
}
