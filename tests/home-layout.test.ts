import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BAR_PLATES, buildMatchBar } from '../lib/home-layout.ts';
import type { Match, MatchStatus } from '../lib/types.ts';

let seq = 0;
const match = (status: MatchStatus, extra: Partial<Match> = {}): Match => ({
  id: `m${(seq += 1)}`,
  teamId: 'provela-shokunin',
  opponent: 'Vanguard',
  competition: 'CODM · FCX Open Qualifier',
  startsAt: '2026-07-01T11:30:00.000Z',
  status,
  ...extra,
});

const ids = (bar: ReturnType<typeof buildMatchBar>) => bar?.plates.map((plate) => `${plate.kind}:${plate.match.id}`);

test('no matches means no bar', () => {
  assert.equal(buildMatchBar([]), undefined);
});

test('a live match leads, with two fixtures and a result beside it', () => {
  const bar = buildMatchBar([
    match('live', { id: 'live' }),
    match('upcoming', { id: 'u1' }),
    match('upcoming', { id: 'u2' }),
    match('upcoming', { id: 'u3' }),
    match('past', { id: 'r1', score: { us: 2, them: 1 } }),
    match('past', { id: 'r2', score: { us: 0, them: 1 } }),
  ]);
  assert.equal(bar?.live?.id, 'live');
  assert.equal(bar?.leadNext, undefined);
  assert.equal(bar?.noFixtures, false);
  assert.deepEqual(ids(bar), ['next:u1', 'next:u2', 'result:r1']);
});

test('with nothing live the next fixture leads and the plates follow on', () => {
  const bar = buildMatchBar([
    match('upcoming', { id: 'u1' }),
    match('upcoming', { id: 'u2' }),
    match('past', { id: 'r1', score: { us: 2, them: 1 } }),
    match('past', { id: 'r2', score: { us: 3, them: 0 }, startsAt: '2026-06-01T11:30:00.000Z' }),
  ]);
  assert.equal(bar?.live, undefined);
  assert.equal(bar?.leadNext?.id, 'u1');
  assert.deepEqual(ids(bar), ['next:u2', 'result:r1', 'result:r2']);
});

test('with only results the lead cell says there are no fixtures', () => {
  const bar = buildMatchBar([match('past', { id: 'r1', score: { us: 1, them: 1 } })]);
  assert.equal(bar?.noFixtures, true);
  assert.equal(bar?.leadNext, undefined);
  assert.deepEqual(ids(bar), ['result:r1']);
});

test('fixtures take every plate when there are no results', () => {
  const bar = buildMatchBar([
    match('live', { id: 'live' }),
    match('upcoming', { id: 'u1' }),
    match('upcoming', { id: 'u2' }),
    match('upcoming', { id: 'u3' }),
  ]);
  assert.deepEqual(ids(bar), ['next:u1', 'next:u2', 'next:u3']);
});

test('never more plates than the bar holds', () => {
  const bar = buildMatchBar([
    match('upcoming'),
    match('upcoming'),
    match('upcoming'),
    match('past'),
    match('past'),
    match('past'),
    match('past'),
  ]);
  assert.equal(bar?.plates.length, BAR_PLATES);
});

test('results list wins first, then the most recent', () => {
  const bar = buildMatchBar([
    match('past', { id: 'recent-loss', startsAt: '2026-06-30T18:00:00.000Z', score: { us: 0, them: 2 } }),
    match('past', { id: 'no-score', startsAt: '2026-06-28T18:00:00.000Z' }),
    match('past', { id: 'old-win', startsAt: '2026-06-01T18:00:00.000Z', score: { us: 3, them: 2 } }),
    match('past', { id: 'new-win', startsAt: '2026-06-20T18:00:00.000Z', score: { us: 4, them: 1 } }),
  ]);
  assert.deepEqual(ids(bar), ['result:new-win', 'result:old-win', 'result:recent-loss']);
});
