/**
 * SAMPLE DATA: delete when Developer A's Match entity and query land.
 *
 * Shaped by the Match contract proposed to Developer A, so pages built on it only
 * change their import at the swap:
 *   Match { id, teamId, opponent, competition, startsAt (UTC ISO), score?, streamUrl? }
 *   status ('upcoming' | 'live' | 'past') is computed, never stored
 *   getMatches({ teamId?, status?, limit? })
 *
 * Dates are relative to now so the sample always has a live match, upcoming
 * fixtures and recent results. Provela Sp3 deliberately has no fixtures, to
 * exercise the empty state.
 */

export type MatchStatus = 'upcoming' | 'live' | 'past';

export interface SampleMatch {
  id: string;
  /** Division id of the Provela side. */
  teamId: string;
  opponent: string;
  competition: string;
  startsAt: string;
  /** Provela's score first. */
  score?: { us: number; them: number };
  streamUrl?: string;
  status: MatchStatus;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** UTC ISO for `days` from today at hh:mm GMT. */
function at(days: number, hh: number, mm = 0): string {
  const date = new Date(Date.now() + days * DAY_MS);
  date.setUTCHours(hh, mm, 0, 0);
  return date.toISOString();
}

function sampleMatches(): SampleMatch[] {
  return [
    {
      id: 'sample-live-1',
      teamId: 'provela-shokunin',
      opponent: 'Vanguard',
      competition: 'CODM · FCX Open Qualifier',
      startsAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
      streamUrl: 'https://youtube.com/@provelaesports',
      status: 'live',
    },
    {
      id: 'sample-up-1',
      teamId: 'provela-shokunin',
      opponent: 'Nightline Mobile',
      competition: 'CODM Regional Split 2',
      startsAt: at(3, 17),
      status: 'upcoming',
    },
    {
      id: 'sample-up-2',
      teamId: 'provela-e',
      opponent: 'Volt eClub',
      competition: 'eFootball Elite Bracket',
      startsAt: at(7, 16),
      status: 'upcoming',
    },
    {
      id: 'sample-up-3',
      teamId: 'ea-fc-comp-squad',
      opponent: 'North Core FC',
      competition: 'FCX Pro Series S2 · Playoffs',
      startsAt: at(12, 19, 30),
      status: 'upcoming',
    },
    {
      id: 'sample-res-1',
      teamId: 'ea-fc-comp-squad',
      opponent: 'Volt Prime',
      competition: 'FCX Pro Series S2 · Matchday 7',
      startsAt: at(-4, 18),
      score: { us: 4, them: 1 },
      status: 'past',
    },
    {
      id: 'sample-res-2',
      teamId: 'provela-shokunin',
      opponent: 'Core Unity',
      competition: 'Mobile Masters',
      startsAt: at(-9, 15),
      status: 'past',
    },
    {
      id: 'sample-res-3',
      teamId: 'ea-fc-comp-squad',
      opponent: 'Apex Eleven',
      competition: 'FCX Spring Invitational · Final',
      startsAt: at(-20, 20),
      score: { us: 3, them: 2 },
      status: 'past',
    },
    {
      id: 'sample-res-4',
      teamId: 'provela-e',
      opponent: 'Rapid XI',
      competition: 'eFootball Elite Bracket',
      startsAt: at(-14, 16),
      score: { us: 1, them: 2 },
      status: 'past',
    },
  ];
}

/**
 * Stand-in for A's query. Upcoming and live come soonest first; past comes most
 * recent first.
 */
export function getSampleMatches({
  teamId,
  status,
  limit,
}: { teamId?: string; status?: MatchStatus; limit?: number } = {}): SampleMatch[] {
  const matches = sampleMatches()
    .filter((match) => (!teamId || match.teamId === teamId) && (!status || match.status === status))
    .sort((a, b) => {
      const diff = new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
      return a.status === 'past' && b.status === 'past' ? -diff : diff;
    });
  return limit ? matches.slice(0, limit) : matches;
}
