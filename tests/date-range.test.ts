import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  calendarDateToDay,
  dayToCalendarDate,
  formatDay,
  formatRange,
  formatSpan,
  gmtDay,
  isDay,
  normalizeRange,
  presetOf,
  presetRange,
  rangeBetween,
} from '../lib/date-range.ts';

const at = (iso: string) => new Date(iso);
// A Wednesday.
const NOW = at('2026-06-10T15:00:00.000Z');

test('only real calendar days count as days', () => {
  assert.equal(isDay('2026-06-08'), true);
  assert.equal(isDay('2028-02-29'), true);
  assert.equal(isDay('2026-02-29'), false);
  assert.equal(isDay('2026-02-31'), false);
  assert.equal(isDay('2026-13-01'), false);
  assert.equal(isDay('2026-6-8'), false);
  assert.equal(isDay('next week'), false);
  assert.equal(isDay(undefined), false);
});

test('the day of an instant is its GMT day', () => {
  assert.equal(gmtDay(at('2026-06-10T23:59:59.999Z')), '2026-06-10');
  assert.equal(gmtDay(at('2026-06-11T00:00:00.000Z')), '2026-06-11');
});

test('a range is put in order and loses any unreadable end', () => {
  assert.deepEqual(rangeBetween('2026-06-19', '2026-06-08'), { from: '2026-06-08', to: '2026-06-19' });
  assert.deepEqual(normalizeRange({ from: '2026-06-19', to: '2026-06-08' }), { from: '2026-06-08', to: '2026-06-19' });
  assert.deepEqual(normalizeRange({ from: 'soon', to: '2026-06-08' }), { to: '2026-06-08' });
  assert.deepEqual(normalizeRange({ from: '2026-06-08', to: '' }), { from: '2026-06-08' });
  assert.deepEqual(normalizeRange({ from: 'x', to: 'y' }), {});
});

test('this week runs Monday to Sunday in GMT', () => {
  assert.deepEqual(presetRange('week', NOW), { from: '2026-06-08', to: '2026-06-14' });
  // Sunday night still belongs to the week that started on Monday the 8th.
  assert.deepEqual(presetRange('week', at('2026-06-14T23:59:59.000Z')), { from: '2026-06-08', to: '2026-06-14' });
  assert.deepEqual(presetRange('week', at('2026-06-15T00:00:00.000Z')), { from: '2026-06-15', to: '2026-06-21' });
  // A week can cross a year.
  assert.deepEqual(presetRange('week', at('2026-12-31T12:00:00.000Z')), { from: '2026-12-28', to: '2027-01-03' });
});

test('this month runs from the first to the last day', () => {
  assert.deepEqual(presetRange('month', NOW), { from: '2026-06-01', to: '2026-06-30' });
  assert.deepEqual(presetRange('month', at('2028-02-10T00:00:00.000Z')), { from: '2028-02-01', to: '2028-02-29' });
  assert.deepEqual(presetRange('month', at('2026-12-31T23:59:59.000Z')), { from: '2026-12-01', to: '2026-12-31' });
});

test('a range is recognised as a quick choice only when it matches one exactly', () => {
  assert.equal(presetOf({}, NOW), 'any');
  assert.equal(presetOf({ from: 'x' }, NOW), 'any');
  assert.equal(presetOf({ from: '2026-06-08', to: '2026-06-14' }, NOW), 'week');
  assert.equal(presetOf({ from: '2026-06-01', to: '2026-06-30' }, NOW), 'month');
  assert.equal(presetOf({ from: '2026-06-08', to: '2026-06-19' }, NOW), 'custom');
  assert.equal(presetOf({ from: '2026-06-08' }, NOW), 'custom');
  // Last week's range is no longer "this week" once the week turns.
  assert.equal(presetOf({ from: '2026-06-08', to: '2026-06-14' }, at('2026-06-15T00:00:00.000Z')), 'custom');
});

test('the closed control shows the shortest text that is still clear', () => {
  assert.equal(formatRange({}, NOW), '');
  assert.equal(formatRange({ from: '2026-06-08', to: '2026-06-19' }, NOW), '8 – 19 Jun');
  assert.equal(formatRange({ from: '2026-05-28', to: '2026-06-03' }, NOW), '28 May – 3 Jun');
  assert.equal(formatRange({ from: '2026-06-08', to: '2026-06-08' }, NOW), '8 Jun');
  assert.equal(formatRange({ from: '2026-06-08' }, NOW), 'From 8 Jun');
  assert.equal(formatRange({ to: '2026-06-19' }, NOW), 'Until 19 Jun');
});

test('the year appears only when the range leaves the current year', () => {
  assert.equal(formatRange({ from: '2025-06-08', to: '2025-06-19' }, NOW), '8 – 19 Jun 2025');
  assert.equal(formatRange({ from: '2025-05-28', to: '2025-06-03' }, NOW), '28 May – 3 Jun 2025');
  assert.equal(formatRange({ from: '2026-12-28', to: '2027-01-03' }, NOW), '28 Dec 2026 – 3 Jan 2027');
  assert.equal(formatRange({ from: '2027-01-03' }, NOW), 'From 3 Jan 2027');
});

test('a day is named with its weekday', () => {
  assert.equal(formatDay('2026-06-08'), 'Mon 8 Jun');
  assert.equal(formatDay('2026-09-30'), 'Wed 30 Sep');
  assert.equal(formatDay('2026-02-31'), '');
});

test('a day survives the trip through the calendar unchanged', () => {
  for (const day of ['2026-01-01', '2026-03-29', '2026-06-08', '2026-10-25', '2026-12-31', '2028-02-29']) {
    const date = dayToCalendarDate(day);
    assert.ok(date);
    assert.equal(calendarDateToDay(date), day);
  }
  assert.equal(dayToCalendarDate('2026-02-31'), undefined);
  assert.equal(dayToCalendarDate(undefined), undefined);
});

test('a span can drop its year, unless it crosses into another one', () => {
  assert.equal(formatSpan('2026-07-08', '2026-07-19', { year: false }), '8 to 19 Jul');
  assert.equal(formatSpan('2026-06-28', '2026-07-03', { year: false }), '28 Jun to 3 Jul');
  assert.equal(formatSpan('2026-07-08', '2026-07-08', { year: false }), '8 Jul');
  assert.equal(formatSpan('2026-12-28', '2027-01-03', { year: false }), '28 Dec 2026 to 3 Jan 2027');
  assert.equal(formatSpan('2026-07-08', '2026-07-19'), '8 to 19 Jul 2026');
});
