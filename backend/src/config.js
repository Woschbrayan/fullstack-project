const MIN_SECRET_LENGTH = 32;

function loadConfig(env = process.env) {
  if (!env.JWT_SECRET || env.JWT_SECRET.length < MIN_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET must have at least ${MIN_SECRET_LENGTH} characters. See .env.example.`);
  }

  return {
    host: env.HOST || '127.0.0.1',
    port: Number(env.PORT) || 3000,
    // Only enable behind a reverse proxy: it makes the API believe X-Forwarded-For.
    trustProxy: env.TRUST_PROXY === 'true',
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN || '8h',
    corsOrigins: (env.CORS_ORIGINS || '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  };
}

module.exports = { loadConfig };
