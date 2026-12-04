import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getMatchStatus, matchOutcome, withStatus } from '../lib/match-status.ts';
import type { MatchRecord } from '../lib/types.ts';

const START = '2026-12-10T17:00:00.000Z';
const at = (iso: string) => new Date(iso);

const match = (extra: Partial<MatchRecord> = {}): MatchRecord => ({
  id: 'm1',
  teamId: 'provela-shokunin',
  opponent: 'Vanguard',
  competition: 'CODM · FCX Open Qualifier',
  startsAt: START,
  ...extra,
});

test('a match is upcoming until the second it starts', () => {
  assert.equal(getMatchStatus(match(), at('2026-12-10T16:59:59.000Z')), 'upcoming');
  assert.equal(getMatchStatus(match(), at(START)), 'live');
});

test('a match is live for two hours, then past', () => {
  assert.equal(getMatchStatus(match(), at('2026-12-10T18:59:59.000Z')), 'live');
  assert.equal(getMatchStatus(match(), at('2026-12-10T19:00:00.000Z')), 'past');
});

test('a match can set its own live window', () => {
  const short = match({ durationMinutes: 30 });
  assert.equal(getMatchStatus(short, at('2026-12-10T17:29:59.000Z')), 'live');
  assert.equal(getMatchStatus(short, at('2026-12-10T17:30:00.000Z')), 'past');
});

test('a recorded score makes a match past, even inside its live window', () => {
  const played = match({ score: { us: 2, them: 1 } });
  assert.equal(getMatchStatus(played, at('2026-12-10T17:30:00.000Z')), 'past');
});

test('a match with an unreadable start time stays upcoming', () => {
  assert.equal(getMatchStatus(match({ startsAt: 'Tonight · 20:00 GMT' }), at(START)), 'upcoming');
  assert.equal(getMatchStatus(match({ startsAt: '' }), at(START)), 'upcoming');
});

test('withStatus keeps the record and adds the status', () => {
  const result = withStatus(match(), at('2026-12-01T00:00:00.000Z'));
  assert.equal(result.status, 'upcoming');
  assert.equal(result.opponent, 'Vanguard');
});

test('outcome is read from the Provela side', () => {
  assert.equal(matchOutcome({ us: 4, them: 1 }), 'won');
  assert.equal(matchOutcome({ us: 1, them: 2 }), 'lost');
  assert.equal(matchOutcome({ us: 2, them: 2 }), 'draw');
});
