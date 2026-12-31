const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { inspectSitemap, pendingDigest } = require('../tools/verify-public-sitemap');

const digest = createHash('sha256').update('current').digest('hex');
const target = 'https://github.com/wych1987/tianjiyao-wiki/actions/runs/123/attempts/1';

test('sitemap must match the published bytes, including revision dates', async () => {
  assert.equal(await inspectSitemap(new Response('current'), digest), 'match');
  assert.equal(await inspectSitemap(new Response('stale'), digest), 'retry');
  assert.equal(await inspectSitemap(new Response('current', { status: 500 }), digest), 'retry');
});

test('only a confirmed Cloudflare challenge can queue independent verification', async () => {
  const headers = { 'cf-mitigated': 'challenge' };
  assert.equal(await inspectSitemap(new Response('', { status: 403, headers }), digest), 'challenge');
  assert.equal(await inspectSitemap(new Response('', { status: 403 }), digest), 'retry');
  assert.equal(await inspectSitemap(new Response('', { status: 503, headers }), digest), 'retry');
});

test('independent verification must use the pending digest from the same Actions attempt', () => {
  const status = { context: 'release/wiki-sitemap', creator: { login: 'github-actions[bot]' },
    state: 'pending', target_url: target, description: 'sha256:' + digest };
  assert.equal(pendingDigest(status, target), digest);
  for (const patch of [{ state: 'success' }, { target_url: target + '0' }, { context: 'other' },
    { description: 'sha256:123' }, { creator: { login: 'other' } }]) {
    assert.throws(() => pendingDigest({ ...status, ...patch }, target));
  }
});
