const prisma = require("../lib/prisma");

const STATUS_LABELS = {
  pending: "Pending",
  processing: "Diproses",
  shipped: "Dikirim",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

async function serializeOrder(order) {
  const payment = await prisma.paymentSetting.findFirst();

  return {
    invoice_number: order.invoiceNumber,
    status: order.status,
    status_label: STATUS_LABELS[order.status] || order.status,
    total_price: order.totalPrice,
    shipping_address: order.shippingAddress,
    phone: order.phone,
    notes: order.notes,
    payment_confirmed_at: order.paymentConfirmedAt,
    created_at: order.createdAt,
    items: (order.items || []).map((item) => ({
      id: item.id,
      product_name: item.productName,
      price: item.price,
      quantity: item.quantity,
      subtotal: item.subtotal,
    })),
    payment: {
      qris_image_url: payment?.qrisImageUrl ? (payment.qrisImageUrl.startsWith("http") ? payment.qrisImageUrl : `${process.env.S3_PUBLIC_URL}/${payment.qrisImageUrl}`) : null,
      dana_number: payment?.danaNumber || null,
      account_name: payment?.accountName || null,
    },
  };
}

async function index(req, res) {
  const page = parseInt(req.query.page || "1", 10);
  const perPage = 10;

  const [total, orders] = await Promise.all([
    prisma.order.count({ where: { userId: req.user.id } }),
    prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
  ]);

  const data = await Promise.all(orders.map(serializeOrder));

  return res.json({
    data,
    meta: {
      current_page: page,
      last_page: Math.max(Math.ceil(total / perPage), 1),
      per_page: perPage,
      total,
    },
  });
}

async function show(req, res) {
  const order = await prisma.order.findFirst({
    where: { invoiceNumber: req.params.invoice, userId: req.user.id },
    include: { items: true },
  });

  if (!order) {
    return res.status(404).json({ message: "Order tidak ditemukan." });
  }

  return res.json(await serializeOrder(order));
}

module.exports = { index, show, serializeOrder, STATUS_LABELS };
