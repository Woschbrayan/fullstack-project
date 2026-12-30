const assert = require('node:assert/strict');
const { after, before, beforeEach, test } = require('node:test');
const { createContext, resetDatabase } = require('./helpers');

let ctx;
let user;
let category;

before(async () => {
  ctx = await createContext();
});
beforeEach(async () => {
  await resetDatabase();
  user = await ctx.createUser();
  category = await ctx.prisma.category.create({ data: { name: 'Drama' } });
});
after(async () => {
  await ctx.app.close();
  await ctx.prisma.$disconnect();
});

const videoData = (data = {}) => ({
  title: 'A film',
  description: 'About something',
  url: 'https://www.youtube.com/watch?v=abc',
  categoryId: category.id,
  ...data,
});

test('writes require authentication', async () => {
  for (const [method, url] of [
    ['POST', '/categories'],
    ['PUT', '/categories/1'],
    ['DELETE', '/categories/1'],
    ['POST', '/videos'],
    ['PUT', '/videos/1'],
    ['DELETE', '/videos/1'],
  ]) {
    assert.equal((await ctx.request(method, url)).status, 401, `${method} ${url}`);
  }
});

test('manages categories', async () => {
  const created = await ctx.request('POST', '/categories', { user, payload: { name: 'Comedy' } });
  assert.equal(created.status, 201);

  const { id } = created.body.category;
  assert.equal((await ctx.request('POST', '/categories', { user, payload: { name: 'Comedy' } })).status, 409);
  assert.equal((await ctx.request('PUT', `/categories/${id}`, { user, payload: { name: 'Humor' } })).body.category.name, 'Humor');
  assert.deepEqual((await ctx.request('GET', '/categories')).body.map((item) => item.name), ['Drama', 'Humor']);
  assert.equal((await ctx.request('DELETE', `/categories/${id}`, { user })).status, 200);
  assert.equal((await ctx.request('DELETE', `/categories/${id}`, { user })).status, 404);
});

test('a category with videos cannot be deleted', async () => {
  await ctx.prisma.video.create({ data: videoData() });

  const { status, body } = await ctx.request('DELETE', `/categories/${category.id}`, { user });
  assert.equal(status, 409);
  assert.equal(body.code, 'IN_USE');
});

test('creates, updates and deletes a video', async () => {
  const created = await ctx.request('POST', '/videos', { user, payload: videoData() });
  assert.equal(created.status, 201);
  assert.equal(created.body.video.category.name, 'Drama');

  const { id } = created.body.video;
  const updated = await ctx.request('PUT', `/videos/${id}`, { user, payload: { description: 'Changed' } });
  assert.equal(updated.body.video.description, 'Changed');
  assert.equal(updated.body.video.title, 'A film');
  assert.equal(await ctx.prisma.video.count(), 1);

  assert.equal((await ctx.request('DELETE', `/videos/${id}`, { user })).status, 200);
  assert.equal(await ctx.prisma.video.count(), 0);
});

test('rejects invalid videos', async () => {
  const cases = [
    [videoData({ url: 'javascript:alert(1)' }), 'VALIDATION_ERROR'],
    [videoData({ title: '' }), 'VALIDATION_ERROR'],
    [videoData({ title: 'x'.repeat(192) }), 'VALIDATION_ERROR'],
    [videoData({ categoryId: 999999 }), 'CATEGORY_NOT_FOUND'],
  ];

  for (const [payload, code] of cases) {
    const { status, body } = await ctx.request('POST', '/videos', { user, payload });
    assert.equal(status, 400);
    assert.equal(body.code, code);
  }
});

test('filters and paginates videos', async () => {
  const other = await ctx.prisma.category.create({ data: { name: 'Action' } });
  await ctx.prisma.video.createMany({
    data: [videoData({ title: 'One' }), videoData({ title: 'Two' }), videoData({ title: 'Three', categoryId: other.id })],
  });

  const titles = async (query) => (await ctx.request('GET', `/videos${query}`)).body.map((video) => video.title);

  assert.deepEqual(await titles(''), ['Three', 'Two', 'One']);
  assert.deepEqual(await titles('?search=tw'), ['Two']);
  assert.deepEqual(await titles(`?categoryId=${other.id}`), ['Three']);

  const page = await ctx.request('GET', '/videos?page=2&pageSize=2');
  assert.deepEqual(page.body.map((video) => video.title), ['One']);
  assert.equal(page.headers['x-total-count'], '3');
  assert.equal((await ctx.request('GET', '/videos?pageSize=1000')).status, 400);
});
