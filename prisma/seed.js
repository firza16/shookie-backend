const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

async function main() {
  const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'password', 10);

  await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@shookie.test' },
    update: {},
    create: {
      name: 'Admin Shookie',
      email: process.env.ADMIN_EMAIL || 'admin@shookie.test',
      password: adminPassword,
      role: 'admin',
    },
  });

  await prisma.paymentSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      danaNumber: '089613903667',
      accountName: 'Firza',
    },
  });

  console.log('Seed selesai.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
