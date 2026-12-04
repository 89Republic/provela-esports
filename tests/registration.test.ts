import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatSpan } from '../lib/date-range.ts';
import { gmtDayLabel, gmtDayTimeLabel, gmtSpanLabel, gmtTimeLabel } from '../lib/gmt.ts';
import {
  formatFileSize,
  maxPlayers,
  normalizePhone,
  registrationSchema,
  toRegistrationPayload,
  toRegistrationView,
} from '../lib/registration.ts';
import type { Tournament } from '../lib/types.ts';

const event = (extra: Partial<Tournament> = {}): Tournament => ({
  id: 'fcx-open-cup-july',
  name: 'FCX Open Cup July',
  game: 'Cross-title Community Cup',
  division: 'FCX',
  status: 'upcoming',
  overview: '',
  format: '32 entrants, seeded single elimination bracket with best-of-three rounds.',
  startDate: '2026-07-08T19:00:00.000Z',
  endDate: '2026-07-19T22:00:00.000Z',
  prizePool: 'GH₵1,000',
  registrationOpen: true,
  capacity: 32,
  image: '',
  participants: Array.from({ length: 12 }, (_, i) => ({ id: `t${i}`, name: `Team ${i}`, type: 'team' as const })),
  standings: [],
  schedule: [
    { id: 's3', label: 'Final', stage: 'Bracket', date: '2026-07-19T21:00:00.000Z' },
    { id: 's1', label: 'Registration Closes', stage: 'Pre-event', date: '2026-07-05T23:59:00.000Z' },
    { id: 's2', label: 'Round of 32', stage: 'Bracket', date: '2026-07-08T19:00:00.000Z' },
  ],
  results: [],
  ...extra,
});

const answers = (extra: Record<string, unknown> = {}) => ({
  teamName: '  Volt Prime ',
  captainName: 'Kofi Mensah',
  email: ' kofi@volt.gg ',
  whatsapp: '+233 24 000 0000',
  gameId: 'KofiM_10',
  players: [{ name: 'Kofi Mensah' }, { name: '  ' }, { name: ' Ama K ' }],
  rulesAccepted: true,
  website: '',
  ...extra,
});

/** Field path → message, for one set of answers. */
function problems(input: Record<string, unknown>, rosterSize?: number): Record<string, string> {
  const result = registrationSchema(rosterSize).safeParse(input);
  if (result.success) return {};
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join('.'), issue.message]));
}

test('times are labelled in GMT whatever clock the machine is on', () => {
  assert.equal(gmtDayLabel('2026-07-05T23:59:00.000Z'), 'Sun 5 Jul');
  assert.equal(gmtTimeLabel('2026-07-05T23:59:00.000Z'), '23:59');
  assert.equal(gmtDayTimeLabel('2026-07-05T23:59:00.000Z'), 'Sun 5 Jul, 23:59');
  assert.equal(gmtTimeLabel('2026-07-08T09:05:00.000Z'), '09:05');
  // An offset in the text is converted, not copied.
  assert.equal(gmtDayTimeLabel('2026-07-06T01:30:00+02:00'), 'Sun 5 Jul, 23:30');
  assert.equal(gmtDayTimeLabel('soon'), '');
  assert.equal(gmtDayLabel(undefined), '');
});

test('a span is written once, with the year', () => {
  assert.equal(gmtSpanLabel('2026-07-08T19:00:00.000Z', '2026-07-19T22:00:00.000Z'), '8 to 19 Jul 2026');
  assert.equal(formatSpan('2026-06-28', '2026-07-03'), '28 Jun to 3 Jul 2026');
  assert.equal(formatSpan('2026-12-28', '2027-01-03'), '28 Dec 2026 to 3 Jan 2027');
  assert.equal(formatSpan('2026-07-08', '2026-07-08'), '8 Jul 2026');
  assert.equal(gmtSpanLabel('', '2026-07-19T22:00:00.000Z'), '');
});

test('complete answers pass, trimmed', () => {
  const result = registrationSchema().safeParse(answers());
  assert.equal(result.success, true);
  assert.equal(result.data?.teamName, 'Volt Prime');
  assert.equal(result.data?.email, 'kofi@volt.gg');
});

test('an empty form names every field that needs filling', () => {
  const found = problems({
    teamName: '',
    captainName: '',
    email: '',
    whatsapp: '',
    gameId: '',
    players: [{ name: '' }, { name: '' }, { name: '' }],
    rulesAccepted: false,
  });
  assert.deepEqual(found, {
    teamName: 'Enter your team name',
    captainName: 'Enter the captain’s name',
    email: 'Enter a valid email address',
    whatsapp: 'Enter a WhatsApp number with its country code',
    gameId: 'Enter the captain’s game or platform ID',
    rulesAccepted: 'Confirm that you have read the rules',
    'players.0.name': 'Enter player 1, the captain',
  });
});

test('the three mistakes in the drawn error state are the three reported', () => {
  const found = problems(answers({ teamName: '', email: 'kofi@volt', rulesAccepted: false }));
  assert.deepEqual(Object.keys(found).sort(), ['email', 'rulesAccepted', 'teamName']);
});

test('a WhatsApp number may be spaced any way but must be a real length', () => {
  for (const good of ['+233 24 000 0000', '+233-24-000-0000', '0240000000', '(024) 000 0000', '+44 7700 900123']) {
    assert.deepEqual(problems(answers({ whatsapp: good })), {}, good);
  }
  for (const bad of ['', '12345', 'call me', '+233 24 000 000x', '+1234567890123456']) {
    assert.ok(problems(answers({ whatsapp: bad })).whatsapp, bad);
  }
  assert.equal(normalizePhone('+233 24-000 0000'), '+233240000000');
  assert.equal(normalizePhone(' (024) 000.0000 '), '0240000000');
});

test('only player 1 is required, and the roster cannot outgrow the event', () => {
  assert.deepEqual(problems(answers({ players: [{ name: 'Kofi' }] })), {});
  assert.ok(problems(answers({ players: [{ name: ' ' }, { name: 'Ama' }] }))['players.0.name']);
  const six = Array.from({ length: 6 }, (_, i) => ({ name: `Player ${i + 1}` }));
  assert.deepEqual(problems(answers({ players: six }), 6), {});
  assert.ok(problems(answers({ players: six }), 5).players);
  assert.equal(maxPlayers(5), 5);
  assert.equal(maxPlayers(undefined), 10);
  assert.equal(maxPlayers(0), 10);
});

test('what is sent is tidy: empty rows gone, the number normalised, no spam field', () => {
  const values = registrationSchema().parse(answers());
  assert.deepEqual(toRegistrationPayload(values, { eventId: 'fcx-open-cup-july', eventName: 'FCX Open Cup July' }), {
    eventId: 'fcx-open-cup-july',
    eventName: 'FCX Open Cup July',
    teamName: 'Volt Prime',
    captainName: 'Kofi Mensah',
    email: 'kofi@volt.gg',
    whatsapp: '+233240000000',
    gameId: 'KofiM_10',
    players: ['Kofi Mensah', 'Ama K'],
    rulesAccepted: true,
  });
});

test('file sizes read naturally', () => {
  assert.equal(formatFileSize(860_000), '840 KB');
  assert.equal(formatFileSize(1_258_291), '1.2 MB');
  assert.equal(formatFileSize(12_600_000), '12 MB');
  assert.equal(formatFileSize(300), '1 KB');
  assert.equal(formatFileSize(undefined), '');
});

test('the page shows the event facts it has, and skips the ones it lacks', () => {
  const view = toRegistrationView(event());
  assert.equal(view.eventHref, '/fcx/fcx-open-cup-july');
  assert.equal(view.description, 'Cross-title Community Cup');
  assert.equal(view.closesAt, 'Sun 5 Jul, 23:59');
  assert.equal(view.closesOn, 'Sun 5 Jul');
  assert.deepEqual(view.facts, [
    { label: 'Dates', value: '8 to 19 Jul 2026' },
    { label: 'Registration closes', value: 'Sun 5 Jul, 23:59' },
    { label: 'Teams', value: '12 of 32' },
  ]);
  assert.deepEqual(view.rules, { href: '/fcx/fcx-open-cup-july', label: 'Read the event rules' });
  assert.equal(view.firstFixture, 'Round of 32 starts Wed 8 Jul at 19:00 GMT.');
  assert.equal(view.rosterSize, undefined);
});

test('optional facts appear once the event has them', () => {
  const view = toRegistrationView(
    event({
      entryFee: 'GH₵ 50 per team',
      rounds: 'Best of three',
      rosterSize: 5,
      rulesUrl: '/files/open-cup-rules.pdf',
      rulesSizeBytes: 1_258_291,
      capacity: undefined,
    }),
  );
  assert.equal(view.description, 'Cross-title Community Cup · Best of three');
  assert.deepEqual(view.facts[2], { label: 'Entry fee', value: 'GH₵ 50 per team' });
  assert.deepEqual(view.facts[3], { label: 'Teams', value: '12' });
  assert.deepEqual(view.rules, { href: '/files/open-cup-rules.pdf', label: 'Download rules (PDF, 1.2 MB)' });
  assert.equal(view.rosterSize, 5);
});

test('with no close time, registration closes when the event starts', () => {
  const view = toRegistrationView(event({ schedule: [] }));
  assert.equal(view.closesAt, 'Wed 8 Jul, 19:00');
  assert.equal(view.firstFixture, 'FCX Open Cup July starts Wed 8 Jul at 19:00 GMT.');
});
