const orderService = require("../services/order.service");

const orderController = {
  // Tạo order mới
  createOrder: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { items } = req.body; // [{ productId, quantity, price }]
      const order = await orderService.createOrder({ userId, items });
      return res.status(201).json({
        success: true,
        order,
      });
    } catch (error) {
      next(error);
    }
  },

  // Lấy order của user
  getOrdersByUser: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const page = Number(req.query.page) || 1;
      const result = await orderService.getOrdersByUser(userId, { page });
      return res.status(200).json({
        success: true,
        orders: result.orders,
        totalPage: result.totalPage,
      });
    } catch (error) {
      next(error);
    }
  },

  // Lấy tất cả order (admin/manager)
  getAllOrders: async ({ page = 1, pageSize = 10 }) => {
    const skip = (page - 1) * pageSize;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              fullname: true,
              email: true,
            },
          },
          orderItems: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  imageUrl: true,
                },
              },
            },
          },
        },
      }),
      prisma.order.count(),
    ]);

    return {
      orders,
      totalPage: Math.ceil(total / pageSize),
    };
  },

  // Cập nhật trạng thái order
  updateOrderStatus: async (req, res, next) => {
    try {
      const orderId = Number(req.params.id);
      const { status } = req.body; // PENDING, COMPLETED, CANCELLED
      const order = await orderService.updateOrderStatus(orderId, status);
      return res.status(200).json({
        success: true,
        order,
      });
    } catch (error) {
      next(error);
    }
  },
  getDailyRevenue: async (req, res, next) => {
    try {
      const data = await orderService.getDailyRevenue();
      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = orderController;
