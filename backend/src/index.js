import express from "express";
import { PrismaClient } from "./src/generated/prisma/index.js";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const app = express();
const PORT = 5000;
const cors = require("cors");
const productRoute = require("./src/routes/product.routes.js");
const { json, urlencoded } = require("express");
// Middleware parse body
app.use(express.json()); // JSON
app.use(express.urlencoded({ extended: true })); // form-urlencoded

// ===== REGISTER =====
app.post("/register", async (req, res) => {
  try {
    const { email, fullname, username, password, role } = req.body || {};

    if (!email || !fullname || !username || !password) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
    }

    // Kiểm tra email hoặc username đã tồn tại
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Email hoặc username đã tồn tại" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Tạo user mới
    const newUser = await prisma.user.create({
      data: {
        email,
        fullname,
        username,
        password: hashedPassword,
        role: role || "USER",
      },
    });

    res.status(201).json({ message: "Đăng ký thành công", user: newUser });
  } catch (error) {
    console.error("Lỗi khi tạo user:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// ===== LOGIN =====
app.post("/login", async (req, res) => {
  try {
    console.log("Request body:", req.body); // Debug

    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ message: "Thiếu username hoặc password" });
    }

    const user = await prisma.user.findUnique({ where: { username } });

    if (!user) {
      return res
        .status(401)
        .json({ message: "Sai tên đăng nhập hoặc mật khẩu" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: "Sai tên đăng nhập hoặc mật khẩu" });
    }

    res.json({ message: "Đăng nhập thành công", user });
  } catch (error) {
    console.error("Lỗi khi đăng nhập:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
