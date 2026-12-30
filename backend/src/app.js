const Fastify = require('fastify');
const { ApiError, errorHandler } = require('./errors');
const { user: userSchema } = require('./schemas');

const publicUser = Object.fromEntries(Object.keys(userSchema.properties).map((field) => [field, true]));

/** Builds the application without opening a port, which keeps it testable. */
async function buildApp({ config, prisma, logger = false }) {
  const app = Fastify({ logger, trustProxy: config.trustProxy, ajv: { customOptions: { removeAdditional: false } } });

  app.setErrorHandler(errorHandler);
  app.setNotFoundHandler((request, reply) => reply.code(404).send({ error: 'Route not found.', code: 'NOT_FOUND' }));

  await app.register(require('@fastify/helmet'));
  await app.register(require('@fastify/cors'), {
    origin: config.corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    exposedHeaders: ['X-Total-Count'],
  });
  await app.register(require('@fastify/rate-limit'), { global: false });
  await app.register(require('@fastify/jwt'), {
    secret: config.jwtSecret,
    sign: { expiresIn: config.jwtExpiresIn },
  });
  await app.register(require('@fastify/swagger'), {
    openapi: {
      info: { title: 'Video Library API', version: '1.0.0' },
      components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
    },
  });
  await app.register(require('@fastify/swagger-ui'), { routePrefix: '/docs' });

  app.decorate('prisma', prisma);
  app.decorate('publicUser', publicUser);
  app.decorateRequest('currentUser', null);

  // The account is loaded on every request, so removed users and changed roles
  // take effect immediately instead of when the token expires.
  app.decorate('authenticate', async (request) => {
    let payload;

    try {
      payload = await request.jwtVerify();
    } catch {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Missing, invalid or expired token.');
    }

    request.currentUser = await prisma.user.findUnique({ where: { id: payload.id }, select: publicUser });

    if (!request.currentUser) {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Missing, invalid or expired token.');
    }
  });

  app.decorate('requireAdmin', async (request) => {
    if (request.currentUser?.role !== 'ADMIN') {
      throw new ApiError(403, 'FORBIDDEN', 'Only administrators can do this.');
    }
  });

  app.get('/', { schema: { hide: true } }, async () => ({ message: 'API is working!' }));

  app.get('/health', { schema: { hide: true } }, async (request, reply) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: 'ok' };
    } catch (error) {
      request.log.error(error);
      return reply.code(503).send({ status: 'unavailable' });
    }
  });

  await app.register(require('./routes/auth'));
  await app.register(require('./routes/users'));
  await app.register(require('./routes/categories'));
  await app.register(require('./routes/videos'));

  return app;
}

module.exports = { buildApp };
