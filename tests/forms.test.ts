import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { formsEnabled, submitForm } from '../lib/forms.ts';

const ENDPOINT = 'https://forms.example.test/f/abc';

afterEach(() => {
  delete process.env.NEXT_PUBLIC_FORMS_ENDPOINT;
});

type Call = { url: string; init: RequestInit };

function fakeFetch(respond: () => Response | Promise<Response>) {
  const calls: Call[] = [];
  const impl = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return respond();
  }) as typeof fetch;
  return { impl, calls };
}

test('forms are off until an endpoint is set, and nothing is sent', async () => {
  const { impl, calls } = fakeFetch(() => new Response(null, { status: 200 }));
  assert.equal(formsEnabled(), false);
  assert.deepEqual(await submitForm('registration', { team: 'Vanguard' }, impl), {
    ok: false,
    reason: 'not-configured',
  });
  assert.equal(calls.length, 0);
});

test('posts the kind and the fields as JSON to the endpoint', async () => {
  process.env.NEXT_PUBLIC_FORMS_ENDPOINT = ` ${ENDPOINT} `;
  const { impl, calls } = fakeFetch(() => new Response(null, { status: 200 }));

  assert.equal(formsEnabled(), true);
  assert.deepEqual(await submitForm('registration', { team: 'Vanguard', eventId: 'fcx-open-cup-july' }, impl), {
    ok: true,
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, ENDPOINT);
  assert.equal(calls[0].init.method, 'POST');
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
    kind: 'registration',
    team: 'Vanguard',
    eventId: 'fcx-open-cup-july',
  });
});

test('a non-2xx answer is a rejection', async () => {
  process.env.NEXT_PUBLIC_FORMS_ENDPOINT = ENDPOINT;
  const { impl } = fakeFetch(() => new Response(null, { status: 422 }));
  assert.deepEqual(await submitForm('contact', {}, impl), { ok: false, reason: 'rejected' });
});

test('a failed request is a network failure, not a crash', async () => {
  process.env.NEXT_PUBLIC_FORMS_ENDPOINT = ENDPOINT;
  const { impl } = fakeFetch(() => {
    throw new TypeError('fetch failed');
  });
  assert.deepEqual(await submitForm('tryout', {}, impl), { ok: false, reason: 'network' });
});
