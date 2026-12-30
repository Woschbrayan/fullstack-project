const { PrismaClient } = require('@prisma/client');
const { buildApp } = require('../src/app');
const { loadConfig } = require('../src/config');
const { hashPassword } = require('../src/lib/passwords');

const databaseUrl = process.env.TEST_DATABASE_URL;

// The suite deletes every row, so it refuses anything but a test database.
if (!databaseUrl || !new URL(databaseUrl).pathname.endsWith('_test')) {
  throw new Error('Set TEST_DATABASE_URL to a MySQL database whose name ends with "_test".');
}

const PASSWORD = 'correct-password';
const prisma = new PrismaClient({ datasourceUrl: databaseUrl });

async function createContext() {
  const app = await buildApp({
    prisma,
    config: loadConfig({ JWT_SECRET: 'a-secret-used-only-by-the-tests-123', CORS_ORIGINS: 'http://allowed.test' }),
  });

  async function request(method, url, { user, ...options } = {}) {
    const headers = user ? { authorization: `Bearer ${app.jwt.sign({ id: user.id })}` } : {};
    const response = await app.inject({ method, url, headers, ...options });
    return { status: response.statusCode, headers: response.headers, body: response.json() };
  }

  async function createUser(data = {}) {
    return prisma.user.create({
      data: { name: 'Someone', email: `${crypto.randomUUID()}@example.com`, password: await hashPassword(PASSWORD), ...data },
    });
  }

  return { app, prisma, request, createUser, createAdmin: (data) => createUser({ role: 'ADMIN', ...data }) };
}

async function resetDatabase() {
  await prisma.$transaction([prisma.video.deleteMany(), prisma.category.deleteMany(), prisma.user.deleteMany()]);
}

module.exports = { PASSWORD, createContext, resetDatabase };
