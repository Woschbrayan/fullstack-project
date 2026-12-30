const assert = require('node:assert/strict');
const { after, before, beforeEach, test } = require('node:test');
const { PASSWORD, createContext, resetDatabase } = require('./helpers');

let ctx;

before(async () => {
  ctx = await createContext();
});
beforeEach(resetDatabase);
after(async () => {
  await ctx.app.close();
  await ctx.prisma.$disconnect();
});

test('signs in and returns the user without the password', async () => {
  const user = await ctx.createUser();
  const { status, body } = await ctx.request('POST', '/login', { payload: { email: user.email, password: PASSWORD } });

  assert.equal(status, 200);
  assert.deepEqual(body.user, { id: user.id, name: user.name, email: user.email, role: 'USER' });

  const me = await ctx.app.inject({ url: '/me', headers: { authorization: `Bearer ${body.token}` } });
  assert.equal(me.json().email, user.email);
});

test('does not reveal whether the email exists', async () => {
  const user = await ctx.createUser();
  const wrongPassword = await ctx.request('POST', '/login', { payload: { email: user.email, password: 'wrong' } });
  const unknownEmail = await ctx.request('POST', '/login', { payload: { email: 'nobody@example.com', password: 'wrong' } });

  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(wrongPassword.body, unknownEmail.body);
});

test('rejects missing, forged and orphan tokens', async () => {
  const user = await ctx.createUser();
  const headers = { authorization: 'Bearer forged.token.value' };

  assert.equal((await ctx.request('GET', '/me')).status, 401);
  assert.equal((await ctx.request('GET', '/me', { headers })).status, 401);

  await ctx.prisma.user.delete({ where: { id: user.id } });
  assert.equal((await ctx.request('GET', '/me', { user })).status, 401);
});

test('limits login attempts', async () => {
  const attempt = () => ctx.request('POST', '/login', { payload: { email: 'a@example.com', password: 'x' }, remoteAddress: '10.0.0.9' });

  for (let i = 0; i < 10; i += 1) {
    assert.equal((await attempt()).status, 401);
  }

  const { status, body } = await attempt();
  assert.equal(status, 429);
  assert.equal(body.code, 'TOO_MANY_REQUESTS');
});

test('only allows configured origins', async () => {
  const allowed = await ctx.app.inject({ url: '/', headers: { origin: 'http://allowed.test' } });
  const other = await ctx.app.inject({ url: '/', headers: { origin: 'http://other.test' } });

  assert.equal(allowed.headers['access-control-allow-origin'], 'http://allowed.test');
  assert.equal(other.headers['access-control-allow-origin'], undefined);
});

test('reports health and publishes the API documentation', async () => {
  assert.deepEqual((await ctx.request('GET', '/health')).body, { status: 'ok' });

  const { body } = await ctx.request('GET', '/docs/json');
  assert.ok(body.paths['/videos/{id}'].put);
});
