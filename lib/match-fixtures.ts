import type { MatchRecord } from '@/lib/types';

/**
 * DEVELOPMENT FIXTURES: stand-ins until matches are stored somewhere real. `getMatches`
 * only serves them in development, so the live site never shows a fixture that isn't
 * happening.
 *
 * Times are relative to now, so there is always one live match, upcoming fixtures and
 * recent results. Provela Sp3 deliberately has no fixtures, to exercise the empty state.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** UTC ISO for `days` from `now` at hh:mm GMT. */
function at(now: Date, days: number, hh: number, mm = 0): string {
  const date = new Date(now.getTime() + days * DAY_MS);
  date.setUTCHours(hh, mm, 0, 0);
  return date.toISOString();
}

export function matchFixtures(now: Date = new Date()): MatchRecord[] {
  return [
    {
      id: 'fixture-live-1',
      teamId: 'provela-shokunin',
      opponent: 'Vanguard',
      competition: 'CODM · FCX Open Qualifier',
      startsAt: new Date(now.getTime() - 40 * 60 * 1000).toISOString(),
      streamUrl: 'https://youtube.com/@provelaesports',
    },
    {
      id: 'fixture-up-1',
      teamId: 'provela-shokunin',
      opponent: 'Nightline Mobile',
      competition: 'CODM Regional Split 2',
      startsAt: at(now, 3, 17),
    },
    {
      id: 'fixture-up-2',
      teamId: 'provela-e',
      opponent: 'Volt eClub',
      competition: 'eFootball Elite Bracket',
      startsAt: at(now, 7, 16),
    },
    {
      id: 'fixture-up-3',
      teamId: 'ea-fc-comp-squad',
      opponent: 'North Core FC',
      competition: 'FCX Pro Series S2 · Playoffs',
      startsAt: at(now, 12, 19, 30),
      eventId: 'fcx-pro-series-s2',
    },
    {
      id: 'fixture-res-1',
      teamId: 'ea-fc-comp-squad',
      opponent: 'Volt Prime',
      competition: 'FCX Pro Series S2 · Matchday 7',
      startsAt: at(now, -4, 18),
      score: { us: 4, them: 1 },
      eventId: 'fcx-pro-series-s2',
    },
    {
      // No score recorded: the plate says so instead of inventing one.
      id: 'fixture-res-2',
      teamId: 'provela-shokunin',
      opponent: 'Core Unity',
      competition: 'Mobile Masters',
      startsAt: at(now, -9, 15),
    },
    {
      id: 'fixture-res-3',
      teamId: 'provela-e',
      opponent: 'Rapid XI',
      competition: 'eFootball Elite Bracket',
      startsAt: at(now, -14, 16),
      score: { us: 1, them: 2 },
    },
    {
      id: 'fixture-res-4',
      teamId: 'ea-fc-comp-squad',
      opponent: 'Apex Eleven',
      competition: 'FCX Spring Invitational · Final',
      startsAt: at(now, -20, 20),
      score: { us: 3, them: 2 },
      eventId: 'fcx-spring-invitational',
    },
    {
      id: 'fixture-res-5',
      teamId: 'provela-shokunin',
      opponent: 'Atlas Mobile',
      competition: 'CODM Regional Split 1',
      startsAt: at(now, -27, 17),
      score: { us: 2, them: 2 },
    },
  ];
}
