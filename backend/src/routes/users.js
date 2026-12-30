const { ApiError } = require('../errors');
const { hashPassword } = require('../lib/passwords');
const schemas = require('../schemas');

module.exports = async function userRoutes(app) {
  const { prisma, publicUser } = app;

  /** Users manage their own account; administrators manage every account. */
  async function requireSelfOrAdmin(request) {
    if (request.currentUser.id !== request.params.id && request.currentUser.role !== 'ADMIN') {
      throw new ApiError(403, 'FORBIDDEN', 'You can only change your own account.');
    }
  }

  /** Runs a change that could remove the last administrator, or rolls it back. */
  async function keepingAnAdmin(change) {
    return prisma.$transaction(
      async (tx) => {
        const result = await change(tx);

        if ((await tx.user.count({ where: { role: 'ADMIN' } })) === 0) {
          throw new ApiError(409, 'LAST_ADMIN', 'The last administrator cannot be removed.');
        }

        return result;
      },
      { isolationLevel: 'Serializable' },
    );
  }

  app.post(
    '/users',
    {
      config: { rateLimit: { max: 20, timeWindow: '1 minute' } },
      schema: {
        tags: ['users'],
        summary: 'Create an account',
        body: schemas.body({ name: schemas.text, email: schemas.email, password: schemas.password }),
        response: { 201: schemas.result('user', schemas.user) },
      },
    },
    async (request, reply) => {
      const { name, email, password } = request.body;
      const user = await prisma.user.create({
        data: { name, email, password: await hashPassword(password) },
        select: publicUser,
      });

      return reply.code(201).send({ message: 'User created.', user });
    },
  );

  app.get(
    '/users',
    {
      onRequest: [app.authenticate, app.requireAdmin],
      schema: {
        tags: ['users'],
        summary: 'List users (administrators)',
        security: schemas.secured,
        response: { 200: { type: 'array', items: schemas.user } },
      },
    },
    async () => prisma.user.findMany({ select: publicUser, orderBy: { name: 'asc' } }),
  );

  app.put(
    '/users/:id',
    {
      onRequest: app.authenticate,
      preHandler: requireSelfOrAdmin,
      schema: {
        tags: ['users'],
        summary: 'Update a user (own account, or any for administrators)',
        security: schemas.secured,
        params: schemas.idParams,
        body: schemas.body(
          { name: schemas.text, email: schemas.email, password: schemas.password, role: schemas.user.properties.role },
          ['name', 'email'],
        ),
        response: { 200: schemas.result('user', schemas.user) },
      },
    },
    async (request) => {
      const { name, email, password, role } = request.body;

      if (role && request.currentUser.role !== 'ADMIN') {
        throw new ApiError(403, 'FORBIDDEN', 'Only administrators can change roles.');
      }

      const data = { name, email, role, password: password ? await hashPassword(password) : undefined };
      const update = (db) => db.user.update({ where: { id: request.params.id }, data, select: publicUser });
      const user = role === 'USER' ? await keepingAnAdmin(update) : await update(prisma);

      return { message: 'User updated.', user };
    },
  );

  app.delete(
    '/users/:id',
    {
      onRequest: app.authenticate,
      preHandler: requireSelfOrAdmin,
      schema: {
        tags: ['users'],
        summary: 'Delete a user (own account, or any for administrators)',
        security: schemas.secured,
        params: schemas.idParams,
        response: { 200: schemas.message },
      },
    },
    async (request) => {
      const { id } = request.params;
      const target = await prisma.user.findUniqueOrThrow({ where: { id }, select: publicUser });
      const remove = (db) => db.user.delete({ where: { id } });

      await (target.role === 'ADMIN' ? keepingAnAdmin(remove) : remove(prisma));

      return { message: 'User deleted.' };
    },
  );
};
