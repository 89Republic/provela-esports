import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getEventStatus, getRegistrationState, isEventFull, registrationCloseTime } from '../lib/event-status.ts';
import type { Tournament } from '../lib/types.ts';

const CLOSE = '2026-07-05T23:59:00.000Z';
const START = '2026-07-08T19:00:00.000Z';
const END = '2026-07-19T22:00:00.000Z';
const at = (iso: string) => new Date(iso);

const event = (extra: Partial<Tournament> = {}): Tournament => ({
  id: 'fcx-open-cup-july',
  name: 'FCX Open Cup July',
  game: 'Cross-title Community Cup',
  division: 'FCX',
  status: 'upcoming',
  overview: '',
  format: 'Single elimination',
  startDate: START,
  endDate: END,
  prizePool: '1000',
  registrationOpen: true,
  capacity: 32,
  image: '',
  participants: [],
  standings: [],
  schedule: [
    { id: 's1', label: 'Registration Closes', stage: 'Pre-event', date: CLOSE },
    { id: 's2', label: 'Round of 32', stage: 'Bracket', date: START },
  ],
  results: [],
  ...extra,
});

test('an event moves open → upcoming → live → past on its own dates', () => {
  const cup = event();
  assert.equal(getEventStatus(cup, at('2026-07-05T23:58:59.000Z')), 'open');
  assert.equal(getEventStatus(cup, at(CLOSE)), 'upcoming');
  assert.equal(getEventStatus(cup, at('2026-07-08T18:59:59.000Z')), 'upcoming');
  assert.equal(getEventStatus(cup, at(START)), 'live');
  assert.equal(getEventStatus(cup, at(END)), 'live');
  assert.equal(getEventStatus(cup, at('2026-07-19T22:00:01.000Z')), 'past');
});

test('the stored status is ignored when the dates can be read', () => {
  assert.equal(getEventStatus(event({ status: 'past' }), at('2026-07-01T00:00:00.000Z')), 'open');
  assert.equal(getEventStatus(event({ status: 'upcoming' }), at('2026-08-01T00:00:00.000Z')), 'past');
});

test('registrationClosesAt wins over the schedule item', () => {
  const cup = event({ registrationClosesAt: '2026-07-01T12:00:00.000Z' });
  assert.equal(registrationCloseTime(cup), '2026-07-01T12:00:00.000Z');
  assert.equal(getEventStatus(cup, at('2026-07-02T00:00:00.000Z')), 'upcoming');
});

test('with no close time, registration stays open until the start', () => {
  const cup = event({ schedule: [] });
  assert.equal(registrationCloseTime(cup), '');
  assert.equal(getEventStatus(cup, at('2026-07-08T18:59:59.000Z')), 'open');
  assert.equal(getEventStatus(cup, at(START)), 'live');
});

test("the organiser's switch keeps an event from opening", () => {
  const invitational = event({ registrationOpen: false });
  assert.equal(getEventStatus(invitational, at('2026-07-01T00:00:00.000Z')), 'upcoming');
});

test('unreadable dates fall back to the stored status', () => {
  assert.equal(getEventStatus(event({ startDate: '', status: 'active' }), at(START)), 'live');
  assert.equal(getEventStatus(event({ endDate: 'TBC', status: 'past' }), at(START)), 'past');
  assert.equal(getEventStatus(event({ startDate: '', status: 'upcoming' }), at(START)), 'open');
  assert.equal(
    getEventStatus(event({ startDate: '', status: 'upcoming', registrationOpen: false }), at(START)),
    'upcoming',
  );
});

test('an event is full when every slot is taken', () => {
  const teams = Array.from({ length: 32 }, (_, i) => ({ id: `t${i}`, name: `Team ${i}`, type: 'team' as const }));
  assert.equal(isEventFull(event({ participants: teams })), true);
  assert.equal(isEventFull(event({ participants: teams.slice(0, 31) })), false);
  assert.equal(isEventFull(event({ participants: teams, capacity: undefined })), false);
});

test('the Register button state follows status and capacity', () => {
  const teams = Array.from({ length: 32 }, (_, i) => ({ id: `t${i}`, name: `Team ${i}`, type: 'team' as const }));
  const before = at('2026-07-01T00:00:00.000Z');
  assert.equal(getRegistrationState(event(), before), 'open');
  assert.equal(getRegistrationState(event({ participants: teams }), before), 'full');
  assert.equal(getRegistrationState(event(), at('2026-07-06T00:00:00.000Z')), 'closed');
  assert.equal(getRegistrationState(event(), at('2026-07-10T00:00:00.000Z')), 'live');
  assert.equal(getRegistrationState(event(), at('2026-08-01T00:00:00.000Z')), 'past');
});
