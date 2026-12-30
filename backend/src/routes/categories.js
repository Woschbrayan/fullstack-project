const schemas = require('../schemas');

module.exports = async function categoryRoutes(app) {
  const { prisma } = app;
  const tags = ['categories'];
  const body = schemas.body({ name: schemas.text });

  app.get(
    '/categories',
    { schema: { tags, summary: 'List categories', response: { 200: { type: 'array', items: schemas.category } } } },
    async () => prisma.category.findMany({ orderBy: { name: 'asc' } }),
  );

  app.post(
    '/categories',
    {
      onRequest: app.authenticate,
      schema: { tags, summary: 'Create a category', security: schemas.secured, body, response: { 201: schemas.result('category', schemas.category) } },
    },
    async (request, reply) => {
      const category = await prisma.category.create({ data: request.body });
      return reply.code(201).send({ message: 'Category created.', category });
    },
  );

  app.put(
    '/categories/:id',
    {
      onRequest: app.authenticate,
      schema: {
        tags,
        summary: 'Rename a category',
        security: schemas.secured,
        params: schemas.idParams,
        body,
        response: { 200: schemas.result('category', schemas.category) },
      },
    },
    async (request) => {
      const category = await prisma.category.update({ where: { id: request.params.id }, data: request.body });
      return { message: 'Category updated.', category };
    },
  );

  app.delete(
    '/categories/:id',
    {
      onRequest: app.authenticate,
      schema: { tags, summary: 'Delete an empty category', security: schemas.secured, params: schemas.idParams, response: { 200: schemas.message } },
    },
    async (request) => {
      await prisma.category.delete({ where: { id: request.params.id } });
      return { message: 'Category deleted.' };
    },
  );
};
