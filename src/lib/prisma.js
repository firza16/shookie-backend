const { PrismaClient } = require('@prisma/client');

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

const globalForPrisma = globalThis;
const basePrisma = globalForPrisma.prisma || new PrismaClient();

async function uniqueSlug(model, name, ignoreId) {
  const base = slugify(name);
  let slug = base;
  let i = 1;

  while (
    await basePrisma[model].findFirst({
      where: { slug, ...(ignoreId ? { NOT: { id: ignoreId } } : {}) },
    })
  ) {
    slug = `${base}-${i++}`;
  }

  return slug;
}

const prisma = basePrisma.$extends({
  query: {
    category: {
      async create({ args, query }) {
        if (!args.data.slug && args.data.name) {
          args.data.slug = await uniqueSlug('category', args.data.name);
        }
        return query(args);
      },
      async update({ args, query, model }) {
        if (args.data.name && !args.data.slug) {
          args.data.slug = await uniqueSlug('category', args.data.name, args.where?.id);
        }
        return query(args);
      },
    },
    product: {
      async create({ args, query }) {
        if (!args.data.slug && args.data.name) {
          args.data.slug = await uniqueSlug('product', args.data.name);
        }
        return query(args);
      },
      async update({ args, query }) {
        if (args.data.name && !args.data.slug) {
          args.data.slug = await uniqueSlug('product', args.data.name, args.where?.id);
        }
        return query(args);
      },
    },
  },
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = basePrisma;
}

module.exports = prisma;