require('dotenv').config({ quiet: true });

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const email = process.argv[2];

async function main() {
  if (!email) {
    throw new Error('Usage: npm run user:promote -- <email>');
  }

  const { count } = await prisma.user.updateMany({ where: { email }, data: { role: 'ADMIN' } });

  if (count === 0) {
    throw new Error(`No user found with the email ${email}.`);
  }

  console.log(`${email} is now an administrator.`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
