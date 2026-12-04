import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterMatches, sortMatches } from '../lib/match-filters.ts';
import type { Match } from '../lib/types.ts';

const DIVISIONS = [
  { id: 'ea-fc-comp-squad', game: 'EA SPORTS FC' },
  { id: 'provela-shokunin', game: 'Call of Duty Mobile' },
  { id: 'provela-e', game: 'eFootball' },
];

const make = (id: string, teamId: string, startsAt: string, status: Match['status']): Match => ({
  id,
  teamId,
  opponent: 'Opponent',
  competition: 'Competition',
  startsAt,
  status,
});

const MATCHES: Match[] = [
  make('past-old', 'ea-fc-comp-squad', '2026-11-01T18:00:00.000Z', 'past'),
  make('up-late', 'provela-e', '2026-12-20T16:00:00.000Z', 'upcoming'),
  make('live', 'provela-shokunin', '2026-12-04T17:00:00.000Z', 'live'),
  make('past-new', 'provela-shokunin', '2026-11-28T15:00:00.000Z', 'past'),
  make('up-soon', 'provela-shokunin', '2026-12-07T17:00:00.000Z', 'upcoming'),
];

const ids = (matches: Match[]) => matches.map((match) => match.id);

test('sorts live first, then upcoming soonest first, then results newest first', () => {
  assert.deepEqual(ids(sortMatches(MATCHES)), ['live', 'up-soon', 'up-late', 'past-new', 'past-old']);
});

test('no filters keeps every match', () => {
  assert.equal(filterMatches(MATCHES, {}).length, MATCHES.length);
});

test('filters by team', () => {
  assert.deepEqual(ids(filterMatches(MATCHES, { teamId: 'provela-shokunin' })), ['live', 'up-soon', 'past-new']);
});

test('a team with no fixtures gives an empty list', () => {
  assert.deepEqual(filterMatches(MATCHES, { teamId: 'provela-sp3' }), []);
});

test('filters by status', () => {
  assert.deepEqual(ids(filterMatches(MATCHES, { status: 'past' })), ['past-new', 'past-old']);
});

test('filters by game through the team', () => {
  assert.deepEqual(ids(filterMatches(MATCHES, { game: 'eFootball' }, DIVISIONS)), ['up-late']);
});

test('a game filter without divisions matches nothing rather than everything', () => {
  assert.deepEqual(filterMatches(MATCHES, { game: 'eFootball' }), []);
});

test('date range includes both end days, in GMT', () => {
  const range = { from: '2026-11-28', to: '2026-12-07' };
  assert.deepEqual(ids(filterMatches(MATCHES, range)), ['live', 'up-soon', 'past-new']);
  // A match at 23:59 GMT on the last day is still inside it.
  const lateNight = [make('late', 'provela-e', '2026-12-07T23:59:00.000Z', 'upcoming')];
  assert.equal(filterMatches(lateNight, { to: '2026-12-07' }).length, 1);
  assert.equal(filterMatches(lateNight, { to: '2026-12-06' }).length, 0);
});

test('an unreadable date bound is ignored', () => {
  assert.equal(filterMatches(MATCHES, { from: 'next week' }).length, MATCHES.length);
});

test('filters combine, and limit applies after sorting', () => {
  const result = filterMatches(MATCHES, { teamId: 'provela-shokunin', status: 'upcoming', limit: 1 });
  assert.deepEqual(ids(result), ['up-soon']);
  assert.deepEqual(ids(filterMatches(MATCHES, { limit: 2 })), ['live', 'up-soon']);
});
