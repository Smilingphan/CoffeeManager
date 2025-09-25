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
  getAllOrders: async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const result = await orderService.getAllOrders({ page });
      return res.status(200).json({
        success: true,
        orders: result.orders,
        totalPage: result.totalPage,
      });
    } catch (error) {
      next(error);
    }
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
};

module.exports = orderController;
