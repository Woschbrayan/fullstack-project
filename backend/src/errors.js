/** An expected failure. `code` is stable, so clients can translate it. */
class ApiError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

const PRISMA_ERRORS = {
  P2002: () => new ApiError(409, 'ALREADY_EXISTS', 'A record with this value already exists.'),
  P2003: () => new ApiError(409, 'IN_USE', 'This record is in use by other records.'),
  P2025: () => new ApiError(404, 'NOT_FOUND', 'Record not found.'),
};

function errorHandler(error, request, reply) {
  const known = error instanceof ApiError ? error : PRISMA_ERRORS[error.code]?.();

  if (known) {
    return reply.code(known.statusCode).send({ error: known.message, code: known.code });
  }

  if (error.validation) {
    return reply.code(400).send({ error: error.message, code: 'VALIDATION_ERROR' });
  }

  if (error.statusCode === 429) {
    return reply.code(429).send({ error: 'Too many attempts. Try again later.', code: 'TOO_MANY_REQUESTS' });
  }

  if (error.statusCode >= 400 && error.statusCode < 500) {
    return reply.code(error.statusCode).send({ error: error.message, code: 'BAD_REQUEST' });
  }

  request.log.error(error);
  return reply.code(500).send({ error: 'Internal server error.', code: 'INTERNAL_ERROR' });
}

module.exports = { ApiError, errorHandler };
