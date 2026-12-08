import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safeAdminRedirectPath } from '../lib/admin-redirect.ts';

const ORIGIN = 'https://provela.example';

test('allows same-origin admin destinations with query and hash', () => {
  assert.equal(
    safeAdminRedirectPath('/admin/divisions?season=summer#schedule', ORIGIN),
    '/admin/divisions?season=summer#schedule',
  );
});

test('defaults for external, protocol-relative, and non-admin destinations', () => {
  assert.equal(safeAdminRedirectPath('https://attacker.example', ORIGIN), '/admin');
  assert.equal(safeAdminRedirectPath('//attacker.example', ORIGIN), '/admin');
  assert.equal(safeAdminRedirectPath('/login', ORIGIN), '/admin');
  assert.equal(safeAdminRedirectPath(null, ORIGIN), '/admin');
});
