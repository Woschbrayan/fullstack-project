// Lengths match the VARCHAR(191) columns.
const text = { type: 'string', minLength: 1, maxLength: 191, pattern: '\\S' };
const email = { type: 'string', format: 'email', maxLength: 191 };
// bcrypt ignores everything after 72 bytes.
const password = { type: 'string', minLength: 8, maxLength: 72 };
const id = { type: 'integer', minimum: 1, maximum: 2147483647 };

const idParams = { type: 'object', required: ['id'], properties: { id } };

const user = {
  type: 'object',
  properties: {
    id,
    name: { type: 'string' },
    email: { type: 'string' },
    role: { type: 'string', enum: ['USER', 'ADMIN'] },
  },
};

const category = {
  type: 'object',
  properties: { id, name: { type: 'string' } },
};

const video = {
  type: 'object',
  properties: {
    id,
    title: { type: 'string' },
    description: { type: 'string' },
    url: { type: 'string' },
    categoryId: id,
    createdAt: { type: 'string', format: 'date-time' },
    category,
  },
};

const message = { type: 'object', properties: { message: { type: 'string' } } };

const secured = [{ bearerAuth: [] }];

function body(properties, required = Object.keys(properties)) {
  return { type: 'object', additionalProperties: false, required, properties };
}

/** Success envelope: { message, [key]: schema }. */
function result(key, schema) {
  return { type: 'object', properties: { message: { type: 'string' }, [key]: schema } };
}

module.exports = { text, email, password, id, idParams, user, category, video, message, secured, body, result };
