import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildRail, homeLayout, RAIL_NEXT_ROWS, RAIL_RESULT_ROWS } from '../lib/home-slot.ts';
import type { Match, MatchStatus, Tournament } from '../lib/types.ts';

const NOW = new Date('2026-07-01T12:00:00.000Z');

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

const event = (extra: Partial<Tournament> = {}): Tournament => ({
  id: 'fcx-open-cup-july',
  name: 'FCX Open Cup July',
  game: 'Cross-title Community Cup',
  division: 'FCX',
  status: 'upcoming',
  overview: '',
  format: 'Single elimination',
  startDate: '2026-07-08T19:00:00.000Z',
  endDate: '2026-07-19T22:00:00.000Z',
  prizePool: 'GH₵1,000',
  registrationOpen: true,
  capacity: 32,
  image: '',
  participants: [],
  standings: [],
  schedule: [{ id: 's1', label: 'Registration Closes', stage: 'Pre-event', date: '2026-07-05T23:59:00.000Z' }],
  results: [],
  ...extra,
});

const underWay = () =>
  event({
    id: 'fcx-pro-series-s2',
    name: 'FCX Pro Series S2',
    registrationOpen: false,
    startDate: '2026-06-01T18:00:00.000Z',
    endDate: '2026-07-15T22:00:00.000Z',
  });

test('the rail keeps the live match and trims each list', () => {
  const rail = buildRail([
    match('live'),
    match('upcoming'),
    match('upcoming'),
    match('upcoming'),
    match('past'),
    match('past'),
    match('past'),
  ]);
  assert.equal(rail?.live?.status, 'live');
  assert.equal(rail?.next.length, RAIL_NEXT_ROWS);
  assert.equal(rail?.results.length, RAIL_RESULT_ROWS);
});

test('the rail keeps the order it is given', () => {
  const first = match('upcoming', { id: 'soonest' });
  const second = match('upcoming', { id: 'later' });
  assert.deepEqual(
    buildRail([first, second])?.next.map((m) => m.id),
    ['soonest', 'later'],
  );
});

test('results list wins first, then the most recent', () => {
  const rail = buildRail([
    match('past', { id: 'recent-loss', startsAt: '2026-06-30T18:00:00.000Z', score: { us: 0, them: 2 } }),
    match('past', { id: 'no-score', startsAt: '2026-06-28T18:00:00.000Z' }),
    match('past', { id: 'old-win', startsAt: '2026-06-01T18:00:00.000Z', score: { us: 3, them: 2 } }),
    match('past', { id: 'new-win', startsAt: '2026-06-20T18:00:00.000Z', score: { us: 4, them: 1 } }),
  ]);
  assert.deepEqual(
    rail?.results.map((m) => m.id),
    ['new-win', 'old-win'],
  );
  const noWins = buildRail([
    match('past', { id: 'older', startsAt: '2026-06-01T18:00:00.000Z', score: { us: 1, them: 1 } }),
    match('past', { id: 'newer', startsAt: '2026-06-20T18:00:00.000Z', score: { us: 0, them: 1 } }),
  ]);
  assert.deepEqual(
    noWins?.results.map((m) => m.id),
    ['newer', 'older'],
  );
});

test('no matches means no rail', () => {
  assert.equal(buildRail([]), undefined);
});

test('any match takes the slot: live, a fixture ahead, or only results', () => {
  for (const status of ['live', 'upcoming', 'past'] as const) {
    const layout = homeLayout([match(status)], [event()], NOW);
    assert.equal(layout.slot, 'matches', status);
    assert.ok(layout.rail, status);
  }
});

test('with matches, an open event becomes a column in the row below', () => {
  const layout = homeLayout([match('live')], [event(), underWay()], NOW);
  assert.equal(layout.fcxPlacement, 'column');
  assert.equal(layout.openEvent?.id, 'fcx-open-cup-july');
  assert.equal(layout.underWayEvent?.id, 'fcx-pro-series-s2');
  assert.equal(layout.underWayAsStrip, false);
});

test('with no matches, an open event takes the slot', () => {
  const layout = homeLayout([], [event(), underWay()], NOW);
  assert.equal(layout.slot, 'fcx');
  assert.equal(layout.fcxPlacement, 'slot');
  assert.equal(layout.rail, undefined);
  assert.equal(layout.underWayAsStrip, false);
});

test('with no matches and no open event, the image takes the full width', () => {
  const layout = homeLayout([], [underWay()], NOW);
  assert.equal(layout.slot, 'none');
  assert.equal(layout.fcxPlacement, 'none');
  assert.equal(layout.underWayAsStrip, true);
});

test('an event that is only under way is a strip, never a column, even beside matches', () => {
  const layout = homeLayout([match('upcoming')], [underWay()], NOW);
  assert.equal(layout.slot, 'matches');
  assert.equal(layout.fcxPlacement, 'none');
  assert.equal(layout.underWayAsStrip, true);
});

test('nothing at all: no slot, no FCX, no strip', () => {
  const layout = homeLayout([], [], NOW);
  assert.deepEqual(
    { slot: layout.slot, fcx: layout.fcxPlacement, strip: layout.underWayAsStrip },
    { slot: 'none', fcx: 'none', strip: false },
  );
});

test('registration closing moves the event out of the slot on its own', () => {
  const closed = new Date('2026-07-06T00:00:00.000Z');
  assert.equal(homeLayout([], [event()], NOW).slot, 'fcx');
  assert.equal(homeLayout([], [event()], closed).slot, 'none');
});

test('of several open events the one that starts soonest is shown', () => {
  const later = event({ id: 'later', startDate: '2026-08-01T19:00:00.000Z', endDate: '2026-08-10T22:00:00.000Z' });
  assert.equal(homeLayout([], [later, event()], NOW).openEvent?.id, 'fcx-open-cup-july');
});
