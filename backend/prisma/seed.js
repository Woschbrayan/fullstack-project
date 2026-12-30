require('dotenv').config({ quiet: true });

const { PrismaClient } = require('@prisma/client');
const { hashPassword } = require('../src/lib/passwords');

const prisma = new PrismaClient();

const DEMO_PASSWORD = 'demo-password';

const users = [
  { name: 'Demo Admin', email: 'admin@example.com', role: 'ADMIN' },
  { name: 'Demo User', email: 'user@example.com', role: 'USER' },
];

const videos = [
  ['O Poderoso Chefão', 'Clássico do cinema sobre a máfia italiana nos EUA.', 'sY1S34973zA', 'Drama'],
  ['Interestelar', 'Ficção científica sobre viagens espaciais e buracos negros.', 'mbbPSq63yuM', 'Ficção científica'],
  ['Clube da Luta', 'Um homem insatisfeito encontra um novo propósito através de lutas clandestinas.', 'SUXWAEX2jlg', 'Drama'],
  ['Matrix', 'Um programador descobre que a realidade é uma simulação.', 'm8e-FF8MsqU', 'Ficção científica'],
  ['Coringa', 'A origem de um dos maiores vilões do Batman.', 'zAGVQLHvwOY', 'Suspense'],
  ['Vingadores: Ultimato', 'O grande final da saga dos Vingadores contra Thanos.', 'TcMBFSGVi1c', 'Ação'],
  ['Batman: O Cavaleiro das Trevas', 'Batman enfrenta o Coringa em Gotham.', 'EXeTwQWrcwY', 'Ação'],
  ['O Senhor dos Anéis: O Retorno do Rei', 'A batalha final para derrotar Sauron e destruir o Um Anel.', 'r5X-hFf6Bwo', 'Fantasia'],
  ['Django Livre', 'Um escravo liberto busca resgatar sua esposa com a ajuda de um caçador de recompensas.', '_iH0UBYDI4g', 'Ação'],
  ['Gladiador', 'Um general romano busca vingança contra um imperador corrupto.', 'owK1qxDselE', 'Ação'],
];

/** Adds fictional accounts with a public password. Never run in production. */
async function main() {
  if (process.env.SEED_DEMO_DATA !== 'true') {
    throw new Error('Set SEED_DEMO_DATA=true to confirm that demo accounts with a public password are wanted.');
  }

  const password = await hashPassword(DEMO_PASSWORD);

  for (const user of users) {
    await prisma.user.upsert({ where: { email: user.email }, create: { ...user, password }, update: {} });
  }

  if ((await prisma.video.count()) > 0) {
    return;
  }

  for (const [title, description, youtubeId, category] of videos) {
    await prisma.video.create({
      data: {
        title,
        description,
        url: `https://www.youtube.com/watch?v=${youtubeId}`,
        category: { connectOrCreate: { where: { name: category }, create: { name: category } } },
      },
    });
  }
}

main()
  .then(() => console.log('Demo data is ready.'))
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
