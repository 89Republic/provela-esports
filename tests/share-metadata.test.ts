import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { pageMetadata, shareCardPath, siteUrl } from '../lib/share-metadata.ts';

const ENV_KEYS = ['SITE_URL', 'VERCEL_ENV', 'VERCEL_URL', 'VERCEL_BRANCH_URL', 'VERCEL_PROJECT_PRODUCTION_URL', 'PORT'];
const saved = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

function setEnv(values: Record<string, string>) {
  for (const key of ENV_KEYS) delete process.env[key];
  Object.assign(process.env, values);
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

test('siteUrl prefers SITE_URL and tidies it', () => {
  setEnv({ SITE_URL: ' https://provela.example/ ', VERCEL_PROJECT_PRODUCTION_URL: 'provela.vercel.app' });
  assert.equal(siteUrl(), 'https://provela.example');

  setEnv({ SITE_URL: 'provela.example' });
  assert.equal(siteUrl(), 'https://provela.example');
});

test('siteUrl uses the production domain on a production deployment', () => {
  setEnv({
    VERCEL_ENV: 'production',
    VERCEL_URL: 'provela-abc123.vercel.app',
    VERCEL_PROJECT_PRODUCTION_URL: 'provela.example',
  });
  assert.equal(siteUrl(), 'https://provela.example');
});

test("siteUrl uses a preview's own address, so its cards can be checked there", () => {
  setEnv({
    VERCEL_ENV: 'preview',
    VERCEL_URL: 'provela-abc123.vercel.app',
    VERCEL_BRANCH_URL: 'provela-git-share-previews.vercel.app',
    VERCEL_PROJECT_PRODUCTION_URL: 'provela.example',
  });
  assert.equal(siteUrl(), 'https://provela-git-share-previews.vercel.app');
});

test('siteUrl falls back to localhost', () => {
  setEnv({});
  assert.equal(siteUrl(), 'http://localhost:3000');
  setEnv({ PORT: '4000' });
  assert.equal(siteUrl(), 'http://localhost:4000');
});

test('shareCardPath follows the page path and changes when the card changes', () => {
  const card = { title: 'FCX Open Cup July', kicker: 'Registration open' };
  const path = shareCardPath('/fcx/fcx-open-cup-july', card);

  assert.match(path, /^\/og\/fcx\/fcx-open-cup-july\?v=[0-9a-z]+$/);
  assert.equal(path, shareCardPath('/fcx/fcx-open-cup-july', { ...card }));
  assert.notEqual(path, shareCardPath('/fcx/fcx-open-cup-july', { ...card, kicker: 'Under way' }));
  assert.match(shareCardPath(), /^\/og\?v=[0-9a-z]+$/);
});

test('pageMetadata writes the full set of share tags', () => {
  const meta = pageMetadata({
    title: 'News | Provela Esports',
    description: 'Latest news.',
    path: '/news',
  });

  assert.equal(meta.title, 'News | Provela Esports');
  assert.equal(meta.description, 'Latest news.');
  assert.equal(meta.robots, undefined);
  assert.deepEqual(meta.openGraph, {
    type: 'website',
    siteName: 'Provela Esports',
    url: '/news',
    title: 'News | Provela Esports',
    description: 'Latest news.',
    images: [
      { url: shareCardPath(), width: 1200, height: 630, type: 'image/jpeg', alt: 'News | Provela Esports' },
    ],
  });
  assert.deepEqual(meta.twitter, { card: 'summary_large_image' });
});

test('pageMetadata marks news as an article with a readable date', () => {
  const meta = pageMetadata({
    title: 'Shokunin finish second | Provela Esports',
    shareTitle: 'Shokunin finish second',
    path: '/news/shokunin',
    card: '/og/news/shokunin?v=abc',
    article: { publishedTime: '2026-05-03', author: 'Match Ops Desk', section: 'Results' },
  });
  const og = meta.openGraph as Record<string, unknown>;

  assert.equal(og.type, 'article');
  assert.equal(og.title, 'Shokunin finish second');
  assert.equal(og.publishedTime, '2026-05-03T00:00:00.000Z');
  assert.deepEqual(og.authors, ['Match Ops Desk']);
  assert.equal(og.section, 'Results');
  assert.equal((og.images as Array<{ url: string }>)[0].url, '/og/news/shokunin?v=abc');
});

test('pageMetadata drops a date it cannot read and can keep a page out of search', () => {
  const meta = pageMetadata({
    title: 'Register · FCX Open Cup July',
    path: '/fcx/fcx-open-cup-july/register',
    article: { publishedTime: 'soon' },
    index: false,
  });

  assert.equal((meta.openGraph as Record<string, unknown>).publishedTime, undefined);
  assert.deepEqual(meta.robots, { index: false });
});
