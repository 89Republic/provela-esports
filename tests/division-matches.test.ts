import assert from 'node:assert/strict';
import { test } from 'node:test';
import { divisionScheduleToMatches, type MatchDivisionSource } from '../lib/division-matches.ts';

const NOW = new Date('2026-12-05T18:00:00.000Z');

test('converts competitive division schedule items into matches with computed status', () => {
  const divisions: MatchDivisionSource[] = [
    {
      id: 'provela-shokunin',
      name: 'Provela Shokunin',
      game: 'Call of Duty Mobile',
      icon: 'CODM',
      schedule: [
        {
          id: 'live-1',
          opponent: 'Vanguard',
          competition: 'CODM · FCX Open Qualifier',
          date: '2026-12-05T17:30:00.000Z',
          status: 'upcoming',
          streamUrl: 'https://youtube.com/@provelaesports/live',
        },
        {
          id: 'up-1',
          opponent: 'Nightline Mobile',
          competition: 'CODM Regional Split 2',
          date: '2026-12-08T17:00:00.000Z',
          status: 'upcoming',
        },
        {
          id: 'res-1',
          opponent: 'Core Unity',
          competition: 'Mobile Masters',
          date: '2026-12-01T17:00:00.000Z',
          status: 'completed',
          score: { us: 3, them: 1 },
        },
      ],
    },
  ];

  const matches = divisionScheduleToMatches(divisions, NOW);
  assert.equal(matches.length, 3);
  assert.equal(matches[0].status, 'live');
  assert.equal(matches[0].streamUrl, 'https://youtube.com/@provelaesports/live');
  assert.equal(matches[1].status, 'upcoming');
  assert.equal(matches[1].teamId, 'provela-shokunin');
  assert.equal(matches[2].status, 'past');
  assert.deepEqual(matches[2].score, { us: 3, them: 1 });
});

test('marks a completed item as past even when its date is in the future without a score', () => {
  const divisions: MatchDivisionSource[] = [
    {
      id: 'ea-fc-comp-squad',
      name: 'EA FC Comp Squad',
      game: 'EA SPORTS FC',
      icon: 'FC',
      schedule: [
        {
          id: 'done-early',
          opponent: 'North Core FC',
          competition: 'FC Elite League',
          date: '2026-12-10T18:00:00.000Z',
          status: 'completed',
        },
      ],
    },
  ];

  const matches = divisionScheduleToMatches(divisions, NOW);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].status, 'past');
});

test('skips non-competing divisions, N/A placeholders, and unreadable dates', () => {
  const divisions: MatchDivisionSource[] = [
    {
      id: 'fcx',
      name: 'FCX',
      game: 'Tournament Division',
      icon: 'FCX',
      schedule: [
        {
          id: 'fcx-1',
          opponent: 'Opponent',
          competition: 'FCX Summer Cup',
          date: '2026-12-20T18:00:00.000Z',
          status: 'upcoming',
        },
      ],
    },
    {
      id: 'streamers',
      name: 'Streamers',
      game: 'Content Division',
      icon: 'LIVE',
      schedule: [
        {
          id: 'str-1',
          opponent: 'Opponent',
          competition: 'Watchalong',
          date: '2026-12-20T18:00:00.000Z',
          status: 'upcoming',
        },
      ],
    },
    {
      id: 'provela-e',
      name: 'Provela-e',
      game: 'eFootball',
      icon: 'E',
      schedule: [
        {
          id: 'na-row',
          opponent: 'N/A',
          competition: 'eFootball Bracket',
          date: '2026-12-20T18:00:00.000Z',
          status: 'upcoming',
        },
        {
          id: 'bad-date',
          opponent: 'Volt eClub',
          competition: 'eFootball Bracket',
          date: 'not-a-date',
          status: 'upcoming',
        },
      ],
    },
  ];

  const matches = divisionScheduleToMatches(divisions, NOW);
  assert.equal(matches.length, 0);
});
