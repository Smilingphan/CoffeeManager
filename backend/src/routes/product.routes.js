const [Router] = require("express");
const productController = require("../controllers/product.controller");
const requireLogin = require("../middlewares/authMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");

const productRoute = Router();

productRoute.get("/", productController.getProducts);
productRoute.get("/:id", productController.getProductById);
productRoute.post(
  "/",
  requireLogin,
  permitRoles([Role.ADMIN, Role.MANAGER]),
  productController.createProduct
);

productRoute.put(
  "/:id",
  requireLogin,
  permitRoles([Role.ADMIN, Role.MANAGER]),
  productController.updateProduct
);

productRoute.delete(
  "/:id",
  requireLogin,
  permitRoles([Role.ADMIN]),
  productController.deleteProduct
);
module.exports = productRoute;
