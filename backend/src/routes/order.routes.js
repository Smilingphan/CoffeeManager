const router = require("express").Router();
const orderController = require("../controllers/order.controller");

router.post("/", orderController.createOrder);
router.get("/", orderController.getOrdersByUser);
router.get("/all", orderController.getAllOrders);
router.put("/:id/status", orderController.updateOrderStatus);

router.get("/stats/revenue/daily", orderController.getDailyRevenue);

module.exports = router;
