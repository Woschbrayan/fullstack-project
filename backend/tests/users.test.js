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

const account = { name: 'Ana', email: 'ana@example.com', password: PASSWORD };

test('registers a regular user and stores a hash', async () => {
  const { status, body } = await ctx.request('POST', '/users', { payload: account });
  const stored = await ctx.prisma.user.findUnique({ where: { email: account.email } });

  assert.equal(status, 201);
  assert.equal(body.user.role, 'USER');
  assert.equal(body.user.password, undefined);
  assert.match(stored.password, /^\$2/);
});

test('rejects invalid registrations', async () => {
  const invalid = [
    { ...account, email: 'not-an-email' },
    { ...account, password: 'short' },
    { ...account, name: '   ' },
    { ...account, role: 'ADMIN' },
    {},
  ];

  for (const payload of invalid) {
    const { status, body } = await ctx.request('POST', '/users', { payload });
    assert.equal(status, 400);
    assert.equal(body.code, 'VALIDATION_ERROR');
  }

  assert.equal(await ctx.prisma.user.count(), 0);
});

test('rejects a duplicated email', async () => {
  await ctx.createUser({ email: account.email });

  assert.equal((await ctx.request('POST', '/users', { payload: account })).status, 409);
});

test('only administrators list users', async () => {
  const [admin, user] = [await ctx.createAdmin(), await ctx.createUser()];

  assert.equal((await ctx.request('GET', '/users')).status, 401);
  assert.equal((await ctx.request('GET', '/users', { user })).status, 403);

  const { status, body } = await ctx.request('GET', '/users', { user: admin });
  assert.equal(status, 200);
  assert.equal(body.length, 2);
  assert.ok(body.every((item) => item.password === undefined));
});

test('users change only their own account and never their role', async () => {
  const [user, other] = [await ctx.createUser(), await ctx.createUser()];
  const payload = { name: 'Renamed', email: 'renamed@example.com' };

  assert.equal((await ctx.request('PUT', `/users/${other.id}`, { user, payload })).status, 403);
  assert.equal((await ctx.request('DELETE', `/users/${other.id}`, { user })).status, 403);
  assert.equal((await ctx.request('PUT', `/users/${user.id}`, { user, payload: { ...payload, role: 'ADMIN' } })).status, 403);

  const { status, body } = await ctx.request('PUT', `/users/${user.id}`, { user, payload });
  assert.equal(status, 200);
  assert.deepEqual(body.user, { id: user.id, role: 'USER', ...payload });
});

test('an update without a password keeps the current one', async () => {
  const user = await ctx.createUser();
  await ctx.request('PUT', `/users/${user.id}`, { user, payload: { name: 'New', email: user.email } });

  const login = await ctx.request('POST', '/login', { payload: { email: user.email, password: PASSWORD } });
  assert.equal(login.status, 200);
});

test('administrators promote and delete users', async () => {
  const [admin, user] = [await ctx.createAdmin(), await ctx.createUser()];
  const payload = { name: user.name, email: user.email, role: 'ADMIN' };

  assert.equal((await ctx.request('PUT', `/users/${user.id}`, { user: admin, payload })).body.user.role, 'ADMIN');
  assert.equal((await ctx.request('DELETE', `/users/${user.id}`, { user: admin })).status, 200);
  assert.equal((await ctx.request('DELETE', `/users/${user.id}`, { user: admin })).status, 404);
});

test('the last administrator cannot be demoted or deleted', async () => {
  const admin = await ctx.createAdmin();
  const payload = { name: admin.name, email: admin.email, role: 'USER' };

  assert.equal((await ctx.request('PUT', `/users/${admin.id}`, { user: admin, payload })).body.code, 'LAST_ADMIN');
  assert.equal((await ctx.request('DELETE', `/users/${admin.id}`, { user: admin })).body.code, 'LAST_ADMIN');
  assert.equal(await ctx.prisma.user.count({ where: { role: 'ADMIN' } }), 1);
});
