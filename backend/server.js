import express from "express";
import { PrismaClient } from "./src/generated/prisma/index.js";
import bcrypt from "bcryptjs";
import cors from "cors";

const prisma = new PrismaClient();
const app = express();
const PORT = 5000;

// ===== BẬT CORS =====
app.use(
  cors({
    origin: "http://localhost:3000", // domain frontend Next.js
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true, // cho phép gửi cookie/session
  })
);

// Middleware parse body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===== REGISTER =====
app.post("/register", async (req, res) => {
  try {
    const { fullName, username, email, password, role } = req.body || {};

    if ((!username && !email) || !password || !fullName) {
      return res
        .status(400)
        .json({
          message: "Thiếu fullName, password và ít nhất username/email",
        });
    }

    // Check trùng username hoặc email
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

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        fullName,
        username,
        email,
        password: hashedPassword,
        role: role?.toUpperCase() || "CUSTOMER",
        isActive: true,
      },
    });

    res.status(201).json({ message: "Đăng ký thành công", user: newUser });
  } catch (error) {
    console.error("👉 Lỗi khi tạo user:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// ===== LOGIN =====
app.post("/login", async (req, res) => {
  try {
    console.log("👉 Body nhận được:", req.body);

    const { identifier, password } = req.body || {};

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ message: "Thiếu identifier hoặc password" });
    }

    // Xác định login bằng email hay username
    const user = identifier.includes("@")
      ? await prisma.user.findUnique({ where: { email: identifier } })
      : await prisma.user.findUnique({ where: { username: identifier } });

    if (!user) {
      return res
        .status(401)
        .json({ message: "Sai tên đăng nhập hoặc mật khẩu" });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "Tài khoản đã bị khóa" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: "Sai tên đăng nhập hoặc mật khẩu" });
    }

    // Loại bỏ password trước khi trả về
    const { password: _, ...safeUser } = user;

    res.json({ message: "Đăng nhập thành công", user: safeUser });
  } catch (error) {
    console.error("👉 Lỗi khi đăng nhập:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// ===== ERROR HANDLER =====
app.use((err, req, res, next) => {
  console.error("👉 Error handler:", err.message);
  res.status(400).json({
    success: false,
    message: err.message || "Có lỗi xảy ra",
  });
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});
