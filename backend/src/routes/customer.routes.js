import express from "express";
import { CustomerController } from "../controllers/customer.controller.js";
import { authMiddleware } from "../middlewares/authMiddleware.js"; // middleware check JWT + role

const router = express.Router();

// Customer register/login
router.post("/register", CustomerController.register);
router.post("/login", CustomerController.login);

// Profile (cần JWT)
router.get(
  "/profile",
  authMiddleware("customer"),
  CustomerController.getProfile
);
router.put(
  "/profile",
  authMiddleware("customer"),
  CustomerController.updateProfile
);

export default router;
