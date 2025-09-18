import express from "express";
import { PrismaClient } from "./src/generated/prisma/index.js"; // đường dẫn do bạn cấu hình output trong schema

const prisma = new PrismaClient();
const app = express();
const PORT = 5000;

app.use(express.json());

// API đăng ký user
app.post("/register", async (req, res) => {
  try {
    const { email, name, username, password, role } = req.body;

    // Kiểm tra email đã tồn tại chưa
    const existing = await prisma.user.findUnique({
      where: { email },
    });
    if (existing) {
      return res.status(400).json({ message: "Email đã tồn tại" });
    }

    // Lưu user mới
    const newUser = await prisma.user.create({
      data: {
        email,
        name,
        password, // 🚨 Thực tế nên hash mật khẩu trước khi lưu
        role: role || "USER",
      },
    });

    res.status(201).json({ message: "Đăng ký thành công", user: newUser });
  } catch (error) {
    console.error("❌ Lỗi khi tạo user:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
