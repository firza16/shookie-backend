const prisma = require('../lib/prisma');
const { serializeOrder } = require('./orderController');

function generateInvoiceNumber() {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `INV-${y}${m}${d}-${rand}`;
}

async function store(req, res) {
  const { shipping_address, phone, notes } = req.body;

  if (!shipping_address || !phone) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: {
        ...(!shipping_address ? { shipping_address: ['Alamat wajib diisi.'] } : {}),
        ...(!phone ? { phone: ['Nomor telepon wajib diisi.'] } : {}),
      },
    });
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: req.user.id },
    include: { product: true },
  });

  if (cartItems.length === 0) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: { cart: ['Keranjang kamu masih kosong.'] },
    });
  }

  for (const item of cartItems) {
    if (item.quantity > item.product.stock) {
      return res.status(422).json({
        message: 'The given data was invalid.',
        errors: { cart: [`Stok ${item.product.name} tidak mencukupi.`] },
      });
    }
  }

  const totalPrice = cartItems.reduce((sum, item) => sum + item.quantity * item.product.price, 0);

  const order = await prisma.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        userId: req.user.id,
        invoiceNumber: generateInvoiceNumber(),
        status: 'pending',
        totalPrice,
        shippingAddress: shipping_address,
        phone,
        notes: notes || null,
      },
    });

    for (const item of cartItems) {
      await tx.orderItem.create({
        data: {
          orderId: newOrder.id,
          productId: item.productId,
          productName: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          subtotal: item.quantity * item.product.price,
        },
      });

      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    await tx.cartItem.deleteMany({ where: { userId: req.user.id } });

    return tx.order.findUnique({ where: { id: newOrder.id }, include: { items: true } });
  });

  return res.status(201).json(await serializeOrder(order));
}

async function confirmPayment(req, res) {
  const order = await prisma.order.findFirst({
    where: { invoiceNumber: req.params.invoice, userId: req.user.id },
  });

  if (!order) {
    return res.status(404).json({ message: 'Order tidak ditemukan.' });
  }

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: { paymentConfirmedAt: new Date() },
    include: { items: true },
  });

  return res.json({
    message: 'Terima kasih, akan kami verifikasi terlebih dahulu ya.',
    order: await serializeOrder(updated),
  });
}

module.exports = { store, confirmPayment };
