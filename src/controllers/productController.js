const prisma = require("../lib/prisma");

function serializeProduct(product) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: product.price,
    stock: product.stock,
    category: product.category
      ? {
          id: product.category.id,
          name: product.category.name,
          slug: product.category.slug,
          description: product.category.description,
        }
      : null,
    images: (product.images || []).map((img) => ({
      id: img.id,
      url: img.imageUrl?.startsWith("http") ? img.imageUrl : `${process.env.S3_PUBLIC_URL}/${img.imageUrl}`,
      is_primary: img.isPrimary,
    })),
  };
}

async function index(req, res) {
  const page = parseInt(req.query.page || "1", 10);
  const perPage = 12;
  const { search, category, sort } = req.query;

  const where = {
    isActive: true,
    ...(search ? { name: { contains: search, mode: "insensitive" } } : {}),
    ...(category ? { category: { slug: category } } : {}),
  };

  const orderBy = sort === "price_asc" ? { price: "asc" } : sort === "price_desc" ? { price: "desc" } : { createdAt: "desc" };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * perPage,
      take: perPage,
      include: { category: true, images: true },
    }),
  ]);

  const lastPage = Math.max(Math.ceil(total / perPage), 1);
  const baseUrl = `${req.protocol}://${req.get("host")}${req.baseUrl}${req.path}`;
  const buildUrl = (p) => {
    const params = new URLSearchParams({ ...req.query, page: p });
    return `${baseUrl}?${params.toString()}`;
  };

  return res.json({
    data: products.map(serializeProduct),
    links: {
      first: buildUrl(1),
      last: buildUrl(lastPage),
      prev: page > 1 ? buildUrl(page - 1) : null,
      next: page < lastPage ? buildUrl(page + 1) : null,
    },
    meta: {
      current_page: page,
      last_page: lastPage,
      per_page: perPage,
      total,
    },
  });
}

async function show(req, res) {
  const product = await prisma.product.findFirst({
    where: { slug: req.params.slug, isActive: true },
    include: { category: true, images: true },
  });

  if (!product) {
    return res.status(404).json({ message: "Produk tidak ditemukan." });
  }

  return res.json(serializeProduct(product));
}

module.exports = { index, show, serializeProduct };
