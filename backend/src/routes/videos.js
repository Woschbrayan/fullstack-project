const { ApiError } = require('../errors');
const schemas = require('../schemas');

module.exports = async function videoRoutes(app) {
  const { prisma } = app;
  const tags = ['videos'];
  const include = { category: true };
  const url = { type: 'string', format: 'uri', pattern: '^https?://', maxLength: 191 };
  const fields = { title: schemas.text, description: schemas.text, url, categoryId: schemas.id };

  async function requireCategory(id) {
    if (id !== undefined && !(await prisma.category.findUnique({ where: { id } }))) {
      throw new ApiError(400, 'CATEGORY_NOT_FOUND', 'Category not found.');
    }
  }

  app.get(
    '/videos',
    {
      schema: {
        tags,
        summary: 'List videos, newest first',
        description: 'Returns every match unless `page` is given. The `X-Total-Count` header has the number of matches.',
        querystring: {
          type: 'object',
          properties: {
            search: { type: 'string', maxLength: 191 },
            categoryId: schemas.id,
            page: { type: 'integer', minimum: 1, maximum: 100000 },
            pageSize: { type: 'integer', minimum: 1, maximum: 100, default: 12 },
          },
        },
        response: { 200: { type: 'array', items: schemas.video } },
      },
    },
    async (request, reply) => {
      const { search, categoryId, page, pageSize } = request.query;
      const where = {
        categoryId,
        OR: search ? [{ title: { contains: search } }, { description: { contains: search } }] : undefined,
      };
      const pagination = page ? { skip: (page - 1) * pageSize, take: pageSize } : {};

      const [total, videos] = await prisma.$transaction([
        prisma.video.count({ where }),
        prisma.video.findMany({ where, include, orderBy: { id: 'desc' }, ...pagination }),
      ]);

      reply.header('X-Total-Count', total);
      return videos;
    },
  );

  app.post(
    '/videos',
    {
      onRequest: app.authenticate,
      schema: { tags, summary: 'Create a video', security: schemas.secured, body: schemas.body(fields), response: { 201: schemas.result('video', schemas.video) } },
    },
    async (request, reply) => {
      await requireCategory(request.body.categoryId);
      const video = await prisma.video.create({ data: request.body, include });
      return reply.code(201).send({ message: 'Video created.', video });
    },
  );

  app.put(
    '/videos/:id',
    {
      onRequest: app.authenticate,
      schema: {
        tags,
        summary: 'Update a video',
        security: schemas.secured,
        params: schemas.idParams,
        body: { ...schemas.body(fields, []), minProperties: 1 },
        response: { 200: schemas.result('video', schemas.video) },
      },
    },
    async (request) => {
      await requireCategory(request.body.categoryId);
      const video = await prisma.video.update({ where: { id: request.params.id }, data: request.body, include });
      return { message: 'Video updated.', video };
    },
  );

  app.delete(
    '/videos/:id',
    {
      onRequest: app.authenticate,
      schema: { tags, summary: 'Delete a video', security: schemas.secured, params: schemas.idParams, response: { 200: schemas.message } },
    },
    async (request) => {
      await prisma.video.delete({ where: { id: request.params.id } });
      return { message: 'Video deleted.' };
    },
  );
};
