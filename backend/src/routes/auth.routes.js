import express from "express";
import authController from "../controllers/auth.controller.js";
import authMiddleware from "../middlewares/auth.js";

const router = express.Router();

router.post("/login", authController.login);
router.post("/register", authController.register);
router.get("/me", authMiddleware.verifyToken, authController.currentUser);
router.post("/logout", authMiddleware.verifyToken, authController.logout);
router.get("/totals", authController.getTotals);
export default router;
