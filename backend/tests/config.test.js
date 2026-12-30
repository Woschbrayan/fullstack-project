const assert = require('node:assert/strict');
const { test } = require('node:test');
const { loadConfig } = require('../src/config');

test('refuses to start without a strong JWT secret', () => {
  assert.throws(() => loadConfig({}), /JWT_SECRET/);
  assert.throws(() => loadConfig({ JWT_SECRET: 'supersecret' }), /JWT_SECRET/);
});

test('trusts proxy headers only when asked to', () => {
  const JWT_SECRET = 'x'.repeat(32);

  assert.equal(loadConfig({ JWT_SECRET }).trustProxy, false);
  assert.equal(loadConfig({ JWT_SECRET, TRUST_PROXY: 'true' }).trustProxy, true);
});

test('reads the allowed origins', () => {
  const config = loadConfig({ JWT_SECRET: 'x'.repeat(32), CORS_ORIGINS: 'http://a.test, http://b.test' });

  assert.deepEqual(config.corsOrigins, ['http://a.test', 'http://b.test']);
});
