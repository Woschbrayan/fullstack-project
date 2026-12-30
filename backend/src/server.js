require('dotenv').config({ quiet: true });

const tracing = process.env.OTEL_EXPORTER_OTLP_ENDPOINT ? require('./tracing') : null;
const { PrismaClient } = require('@prisma/client');
const { buildApp } = require('./app');
const { loadConfig } = require('./config');

async function start() {
  const config = loadConfig();
  const prisma = new PrismaClient();
  const app = await buildApp({ config, prisma, logger: true });

  const stop = async () => {
    await app.close();
    await prisma.$disconnect();
    await tracing?.shutdown().catch(() => {});
    process.exit(0);
  };

  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);

  await app.listen({ host: config.host, port: config.port });
}

start().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
