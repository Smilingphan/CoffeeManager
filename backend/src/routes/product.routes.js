import { Router } from "express";
import productController from "../controllers/product.controller.js";
import requireLogin from "../middlewares/authMiddleware.js";
import permitRoles from "../middlewares/roleMiddleware.js";
import { Role } from "../generated/prisma/index.js";
import { upload } from "../middlewares/upload.js";

const productRoute = Router();

productRoute.get("/", productController.getProducts);
productRoute.get("/:id", productController.getProductById);

// POST có upload ảnh
productRoute.post(
  "/",
  requireLogin,
  permitRoles([Role.ADMIN, Role.MANAGER]),
  upload.single("image"), // ← thêm multer
  productController.createProduct
);

// PUT có thể update ảnh
productRoute.put(
  "/:id",
  requireLogin,
  permitRoles([Role.ADMIN, Role.MANAGER]),
  upload.single("image"), // ← nếu muốn update ảnh
  productController.updateProduct
);

productRoute.delete(
  "/:id",
  requireLogin,
  permitRoles([Role.ADMIN]),
  productController.deleteProduct
);

export default productRoute;
