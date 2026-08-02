const prisma = require('../lib/prisma');

async function index(req, res) {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
  return res.json(categories);
}

module.exports = { index };
