import assert from 'node:assert/strict';
import { test } from 'node:test';
import { divisionHref, isCreatorsDivision, isCreatorsDivisionId } from '../components/teams/team-display.ts';

test('Provela Live and streamers divisions route to the Creators page', () => {
  assert.equal(divisionHref({ id: 'streamers', name: 'Streamers', icon: 'LIVE' }), '/streamers');
  assert.equal(divisionHref({ id: 'provela-live', name: 'Provela Live', icon: 'LIVE' }), '/streamers');
  assert.equal(divisionHref({ id: 'div-123456', name: 'Provela Live', icon: 'PVL' }), '/streamers');
  assert.equal(divisionHref({ id: 'div-999', name: 'Provela   live ', icon: 'PL' }), '/streamers');
  assert.equal(divisionHref({ id: 'div-888', name: 'Broadcast Division', icon: 'LIVE' }), '/streamers');
});

test('competitive divisions continue routing to their team page', () => {
  assert.equal(divisionHref({ id: 'provela-shokunin', name: 'Provela Shokunin', icon: 'CODM' }), '/divisions/provela-shokunin');
  assert.equal(divisionHref({ id: 'ea-fc-comp-squad', name: 'EA FC Comp Squad', icon: 'FC' }), '/divisions/ea-fc-comp-squad');
  assert.equal(isCreatorsDivision({ id: 'provela-e', name: 'Provela-e', icon: 'E' }), false);
});

test('known creator division ids match case-insensitively', () => {
  assert.equal(isCreatorsDivisionId('streamers'), true);
  assert.equal(isCreatorsDivisionId('PROVELA-LIVE'), true);
  assert.equal(isCreatorsDivisionId('provela-shokunin'), false);
});
