import { isCompetingTeam, isCreatorsDivision } from '../components/teams/team-display.ts';
import { withStatus } from './match-status.ts';
import type { Division, Match, MatchRecord } from '@/lib/types';

export type MatchDivisionSource = Pick<Division, 'id' | 'game'>
  & Partial<Pick<Division, 'name' | 'icon' | 'schedule'>>;

/**
 * Converts competitive divisions' scheduled fixtures into `Match` entries with
 * computed live/upcoming/past status. Non-competing divisions (FCX, Streamers)
 * and placeholder/incomplete items (e.g. opponent "N/A", missing date) are skipped.
 */
export function divisionScheduleToMatches(
  divisions: MatchDivisionSource[],
  now: Date = new Date(),
): Match[] {
  const matches: Match[] = [];

  for (const division of divisions) {
    if (!isCompetingTeam(division)) continue;
    if (isCreatorsDivision({ id: division.id, name: division.name ?? '', icon: division.icon })) continue;

    for (const [index, item] of (division.schedule ?? []).entries()) {
      const opponent = item.opponent?.trim() ?? '';
      const competition = item.competition?.trim() ?? '';
      const date = item.date?.trim() ?? '';
      const streamUrl = item.streamUrl?.trim() ?? '';

      if (!opponent || opponent.toLowerCase() === 'n/a' || !competition || !date) continue;
      if (Number.isNaN(Date.parse(date))) continue;

      const record: MatchRecord = {
        id: item.id?.trim() || `${division.id}-sch-${index}`,
        teamId: division.id,
        opponent,
        competition,
        startsAt: date,
        ...(item.score ? { score: item.score } : {}),
        ...(streamUrl ? { streamUrl } : {}),
      };

      const match = withStatus(record, now);
      if (item.status === 'completed' && match.status !== 'past') {
        match.status = 'past';
      }
      matches.push(match);
    }
  }

  return matches;
}
