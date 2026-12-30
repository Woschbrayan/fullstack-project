const { ApiError } = require('../errors');
const { verifyPassword } = require('../lib/passwords');
const schemas = require('../schemas');

module.exports = async function authRoutes(app) {
  app.post(
    '/login',
    {
      config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
      schema: {
        tags: ['auth'],
        summary: 'Sign in and receive a token',
        body: schemas.body({ email: { type: 'string', maxLength: 191 }, password: { type: 'string', maxLength: 191 } }),
        response: { 200: { type: 'object', properties: { token: { type: 'string' }, user: schemas.user } } },
      },
    },
    async (request) => {
      const { email, password } = request.body;
      const user = await app.prisma.user.findUnique({ where: { email } });

      if (!(await verifyPassword(password, user?.password)) || !user) {
        throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
      }

      return { token: app.jwt.sign({ id: user.id }), user };
    },
  );

  app.get(
    '/me',
    {
      onRequest: app.authenticate,
      schema: { tags: ['auth'], summary: 'Current user', security: schemas.secured, response: { 200: schemas.user } },
    },
    async (request) => request.currentUser,
  );
};
