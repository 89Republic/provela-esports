import type { Match, MatchRecord, MatchScore, MatchStatus } from '@/lib/types';

/** How long a match counts as live after its start when it has no length of its own. */
export const DEFAULT_LIVE_WINDOW_MINUTES = 120;

/**
 * A match is past once its final score is recorded or its live window has run out,
 * live from its start until then, and upcoming before that. A match whose start time
 * can't be read stays upcoming, so it is never shown as a result that didn't happen.
 */
export function getMatchStatus(match: MatchRecord, now: Date = new Date()): MatchStatus {
  if (match.score) return 'past';

  const start = new Date(match.startsAt).getTime();
  if (Number.isNaN(start)) return 'upcoming';

  const nowMs = now.getTime();
  if (nowMs < start) return 'upcoming';

  const liveMinutes = match.durationMinutes ?? DEFAULT_LIVE_WINDOW_MINUTES;
  return nowMs < start + liveMinutes * 60_000 ? 'live' : 'past';
}

export function withStatus(match: MatchRecord, now: Date = new Date()): Match {
  return { ...match, status: getMatchStatus(match, now) };
}

export type MatchOutcome = 'won' | 'lost' | 'draw';

/** From Provela's side. */
export function matchOutcome(score: MatchScore): MatchOutcome {
  if (score.us > score.them) return 'won';
  if (score.us < score.them) return 'lost';
  return 'draw';
}
