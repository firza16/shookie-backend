const prisma = require('../lib/prisma');
const { serializeProduct } = require('./productController');

function serializeCartItem(item) {
  return {
    id: item.id,
    quantity: item.quantity,
    product: serializeProduct(item.product),
    subtotal: item.quantity * item.product.price,
  };
}

async function index(req, res) {
  const items = await prisma.cartItem.findMany({
    where: { userId: req.user.id },
    include: { product: { include: { category: true, images: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return res.json(items.map(serializeCartItem));
}

async function store(req, res) {
  const { product_id, quantity } = req.body;

  if (!product_id || !quantity || quantity < 1) {
    return res.status(422).json({ message: 'product_id dan quantity (minimal 1) wajib diisi.' });
  }

  const product = await prisma.product.findUnique({ where: { id: Number(product_id) } });
  if (!product) {
    return res.status(422).json({ message: 'Produk tidak ditemukan.' });
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId: req.user.id, productId: product.id } },
  });

  let item;
  if (existing) {
    item = await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + Number(quantity) },
      include: { product: { include: { category: true, images: true } } },
    });
  } else {
    item = await prisma.cartItem.create({
      data: { userId: req.user.id, productId: product.id, quantity: Number(quantity) },
      include: { product: { include: { category: true, images: true } } },
    });
  }

  return res.json(serializeCartItem(item));
}

async function update(req, res) {
  const itemId = Number(req.params.item);
  const { quantity } = req.body;

  if (!quantity || quantity < 1) {
    return res.status(422).json({ message: 'quantity minimal 1.' });
  }

  const existing = await prisma.cartItem.findUnique({ where: { id: itemId } });
  if (!existing || existing.userId !== req.user.id) {
    return res.status(403).json({ message: 'Tidak diizinkan.' });
  }

  const item = await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity: Number(quantity) },
    include: { product: { include: { category: true, images: true } } },
  });

  return res.json(serializeCartItem(item));
}

async function destroy(req, res) {
  const itemId = Number(req.params.item);

  const existing = await prisma.cartItem.findUnique({ where: { id: itemId } });
  if (!existing || existing.userId !== req.user.id) {
    return res.status(403).json({ message: 'Tidak diizinkan.' });
  }

  await prisma.cartItem.delete({ where: { id: itemId } });
  return res.json({ message: 'Item dihapus dari keranjang.' });
}

module.exports = { index, store, update, destroy, serializeCartItem };
