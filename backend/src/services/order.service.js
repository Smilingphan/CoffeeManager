const prisma = require("../lib/prisma");
const moment = require("moment");
const mail = require("../lib/mail");
const userService = require("./user.service");

const LIMIT = 10;

const orderService = {
  createOrder: async ({ userId, items, totalPrice }) => {
    const order = await prisma.order.create({
      data: {
        userId,
        totalPrice,
        items: {
          create: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: {
        items: true,
      },
    });
    // Gửi email xác nhận đơn hàng
    const user = await userService.findById(userId);
    if (user) {
      const subject = "Xác nhận đơn hàng của bạn";
      const message = `Cảm ơn bạn đã đặt hàng. Tổng giá trị đơn hàng của bạn là ${totalPrice}.`;
      await mail.sendMail({
        to: user.email,
        subject,
        text: message,
      });
    }
    return order;
  },
  getOrdersByUserId: async (userId, { page = 1 }) => {
    const [orders, totalCount] = await prisma.$transaction([
      prisma.order.findMany({
        where: { userId },
        take: LIMIT,
        skip: (page - 1) * LIMIT,
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      prisma.order.count({ where: { userId } }),
    ]);
    const totalPage = Math.ceil(totalCount / LIMIT);
    return { orders, totalPage };
  },
  getAllOrders: async ({ page = 1 }) => {
    const [orders, totalCount] = await prisma.$transaction([
      prisma.order.findMany({
        take: LIMIT,
        skip: (page - 1) * LIMIT,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { fullname: true }, // ✅ lấy fullname để hiển thị
          },
        },
      }),
      prisma.order.count(),
    ]);

    const totalPage = Math.ceil(totalCount / LIMIT);
    return { orders, totalPage };
  },
  getDailyRevenue: async () => {
    const result = await prisma.order.groupBy({
      by: ["createdAt"],
      _sum: { total: true },
      orderBy: { createdAt: "asc" },
    });

    return result.map((item) => ({
      date: item.createdAt.toISOString().split("T")[0], // yyyy-mm-dd
      revenue: item._sum.total || 0,
    }));
  },
};

module.exports = orderService;
