import express from "express";
import { PrismaClient } from "./src/generated/prisma/index.js";
import bcrypt from "bcryptjs";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import path from "path";
import { mail } from "./src/libs/mail.js";
import crypto from "crypto";
import qs from "qs";
import { v4 as uuidv4 } from "uuid";
import nodemailer from "nodemailer";

import moment from "moment-timezone";
function buildVNPayUrl({ amount, orderInfo, orderType, returnUrl, ipAddr }) {
  const vnpUrl = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
  const vnp_TmnCode = "FRBFN4FG";
  const vnp_HashSecret = "VXN8KSI4BLN3XOR0AX8J2CN4RHR07W5U";

  const createDate = moment().tz("Asia/Ho_Chi_Minh").format("YYYYMMDDHHmmss");

  const expireDate = moment()
    .tz("Asia/Ho_Chi_Minh")
    .add(15, "minutes")
    .format("YYYYMMDDHHmmss");

  const vnp_Params = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode,
    vnp_Locale: "vn",
    vnp_CurrCode: "VND",
    vnp_TxnRef: Date.now().toString(), // unique
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: orderType,
    vnp_Amount: amount * 100,
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: ipAddr || "127.0.0.1",
    vnp_CreateDate: createDate,
    vnp_ExpireDate: expireDate,
  };

  const sortedParams = Object.keys(vnp_Params)
    .sort()
    .reduce((acc, key) => {
      acc[key] = vnp_Params[key];
      return acc;
    }, {});

  const signData = qs.stringify(sortedParams, { encode: false });

  const secureHash = crypto
    .createHmac("sha512", vnp_HashSecret)
    .update(signData)
    .digest("hex");

  return vnpUrl + "?" + signData + "&vnp_SecureHash=" + secureHash;
}
const vnp_HashSecret = "VXN8KSI4BLN3XOR0AX8J2CN4RHR07W5U";

function verifyVNPay(vnp_Params) {
  const secureHash = vnp_Params.vnp_SecureHash;
  delete vnp_Params.vnp_SecureHash;
  delete vnp_Params.vnp_SecureHashType;

  const sortedParams = Object.keys(vnp_Params)
    .sort()
    .reduce((acc, key) => {
      acc[key] = vnp_Params[key];
      return acc;
    }, {});

  const signData = qs.stringify(sortedParams, { encode: false });
  const hmac = crypto.createHmac("sha512", vnp_HashSecret);
  const signed = hmac.update(signData).digest("hex");

  return secureHash === signed;
}
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, "uploads");

// Tạo thư mục uploads nếu chưa có
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Cấu hình multer upload ảnh
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safe = file.originalname
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9.\-_]/g, "");
    cb(null, `${Date.now()}-${safe}`);
  },
});
const upload = multer({ storage });

const prisma = new PrismaClient();
const app = express();
const PORT = 5000;

// ===== CORS =====
// ===== Middleware =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===== CORS =====
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.post("/api/user/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Thiếu email" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Không tiết lộ email có tồn tại hay không
    if (!user) {
      return res.json({
        message: "Nếu email tồn tại, link đặt lại mật khẩu đã được gửi",
      });
    }

    // Xoá token cũ
    await prisma.forgotPassword.deleteMany({
      where: { userId: user.id },
    });

    // Tạo token
    const token = uuidv4();

    await prisma.forgotPassword.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 phút
      },
    });

    const resetLink = `http://localhost:3000/reset-password?token=${token}`;

    // Nội dung email
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6">
        <h2>Đặt lại mật khẩu</h2>
        <p>Xin chào ${user.name || "bạn"},</p>
        <p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản Coffee Manager.</p>
        <p>Nhấn vào nút bên dưới để đặt lại mật khẩu (link có hiệu lực 15 phút).</p>
        <a
          href="${resetLink}"
          style="
            display: inline-block;
            padding: 10px 16px;
            background-color: #8B4513;
            color: #ffffff;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
          "
        >
          Đặt lại mật khẩu
        </a>
        <p style="margin-top: 20px; font-size: 12px; color: #666">
          Nếu bạn không yêu cầu thao tác này, vui lòng bỏ qua email.
        </p>
      </div>
    `;

    // Gửi mail
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GOOGLE_APP_ACCOUNT,
        pass: process.env.GOOGLE_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: `"Coffee Manager" <${process.env.MAIL_OWNER}>`,
      to: user.email,
      subject: "Đặt lại mật khẩu",
      html: htmlContent,
    });

    res.json({
      message: "Nếu email tồn tại, link đặt lại mật khẩu đã được gửi",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

app.post("/api/user/reset-password", async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const record = await prisma.forgotPassword.findFirst({
      where: {
        token,
        expiresAt: { gt: new Date() },
      },
      include: { user: true },
    });

    if (!record) {
      return res
        .status(400)
        .json({ message: "Link không hợp lệ hoặc đã hết hạn" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: record.userId },
      data: { password: hashedPassword },
    });

    await prisma.forgotPassword.delete({
      where: { id: record.id },
    });

    res.json({ message: "Đặt lại mật khẩu thành công" });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});
// ===== Routes =====
app.post("/register", async (req, res) => {
  try {
    const { fullname, username, email, password, role, position } =
      req.body || {};

    if ((!username && !email) || !password || !fullname) {
      return res.status(400).json({
        message: "Thiếu fullname, password và ít nhất username/email",
      });
    }

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (existingUser)
      return res
        .status(400)
        .json({ message: "Email hoặc username đã tồn tại" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        fullname,
        username,
        email,
        password: hashedPassword,
        role: role?.toUpperCase() || "USER",
        position: position || null,
        isactive: true,
      },
    });

    res.status(201).json({ message: "Đăng ký thành công", user: newUser });
  } catch (error) {
    console.error(error);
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
    console.error(" Lỗi khi đăng nhập:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});
// user

// ===== GET danh sách user =====
app.get("/user", async (req, res) => {
  try {
    const allUsers = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ users: allUsers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server khi lấy danh sách user" });
  }
});

// ===== Middleware =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===== Static images =====
app.use("/uploads", express.static(uploadDir));
app.use("/images", express.static("images"));
app.use("/avatars", express.static("avatars"));

// ===== GET products =====
app.get("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: "ID sản phẩm không hợp lệ" });
    }

    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    // Trả về URL ảnh đầy đủ nếu có
    const fullProduct = {
      ...product,
      imageUrl: product.imageUrl
        ? `http://localhost:5000${product.imageUrl}`
        : null,
    };

    res.json(fullProduct);
  } catch (error) {
    console.error("Lỗi lấy sản phẩm theo ID:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});
// ===== GET products =====
app.get("/products", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = 10;
    const search = (req.query.search || "").trim();
    const type = (req.query.type || "").trim();

    const where = {};
    if (search) where.name = { contains: search, mode: "insensitive" };
    if (type) where.type = { equals: type }; // lọc theo loại nếu có

    const totalProducts = await prisma.product.count({ where });

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    const totalPage = Math.ceil(totalProducts / pageSize);

    res.json({ products, totalPage });
  } catch (err) {
    console.error("Lỗi khi lấy sản phẩm:", err);
    res.status(500).json({ error: "Lỗi khi lấy sản phẩm" });
  }
});

// ===== POST (thêm sản phẩm) =====
app.post("/products", upload.single("image"), async (req, res) => {
  try {
    const { name, description, price } = req.body;
    const imageUrl = req.file
      ? `/uploads/${req.file.filename}` // ✅ chỉ lưu path tương đối
      : null;

    const product = await prisma.product.create({
      data: {
        name,
        description,
        type: req.body.type,
        price: parseFloat(price),
        imageUrl,
      },
    });

    res.status(201).json({
      success: true,
      product: {
        ...product,
        imageUrl: imageUrl ? `http://localhost:${PORT}${imageUrl}` : null,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ===== DELETE (xóa sản phẩm) =====
app.delete("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
    });

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    // 🧹 Xóa ảnh vật lý nếu có
    if (product.imageUrl) {
      const localPath = path.join(
        __dirname,
        product.imageUrl.replace(/^\/+/, "")
      );
      if (fs.existsSync(localPath)) fs.unlinkSync(localPath);
    }

    await prisma.product.delete({ where: { id: Number(id) } });
    res.json({ message: "Đã xóa sản phẩm thành công" });
  } catch (err) {
    console.error("Lỗi khi xóa:", err);
    res.status(500).json({ error: "Xóa thất bại" });
  }
});
// ===== PUT (sửa sản phẩm) =====
app.put("/products/:id", upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, type } = req.body;

    // Tìm sản phẩm cũ
    const oldProduct = await prisma.product.findUnique({
      where: { id: Number(id) },
    });

    if (!oldProduct) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    let imageUrl = oldProduct.imageUrl;

    // Nếu có ảnh mới thì cập nhật ảnh và xóa ảnh cũ
    if (req.file) {
      const newPath = `/uploads/${req.file.filename}`;
      if (oldProduct.imageUrl) {
        const oldPath = path.join(
          __dirname,
          oldProduct.imageUrl.replace(/^\/+/, "")
        );
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      imageUrl = newPath;
    }

    // Cập nhật DB
    const updated = await prisma.product.update({
      where: { id: Number(id) },
      data: {
        name,
        description,
        type,
        price: parseFloat(price),
        imageUrl,
      },
    });

    // 📨 Gửi mail thông báo sản phẩm đã được cập nhật
    await mail.sendMail({
      from: process.env.GOOGLE_APP_ACCOUNT,
      to: process.env.MAIL_OWNER,
      subject: `Thông báo: Món ăn đã được cập nhật`,
      html: `
        <h2>Món ăn đã được chỉnh sửa</h2>

        <h3>Thông tin cũ:</h3>
        <p><b>Tên:</b> ${oldProduct.name}</p>
        <p><b>Mô tả:</b> ${oldProduct.description}</p>
        <p><b>Loại:</b> ${oldProduct.type}</p>
        <p><b>Giá:</b> ${oldProduct.price}</p>
        ${
          oldProduct.imageUrl
            ? `<p><b>Hình ảnh cũ:</b> <img src="http://localhost:${PORT}${oldProduct.imageUrl}" width="150"/></p>`
            : ""
        }

        <hr />

        <h3>Thông tin mới:</h3>
        <p><b>Tên:</b> ${updated.name}</p>
        <p><b>Mô tả:</b> ${updated.description}</p>
        <p><b>Loại:</b> ${updated.type}</p>
        <p><b>Giá:</b> ${updated.price}</p>
        ${
          imageUrl
            ? `<p><b>Hình ảnh mới:</b> <img src="http://localhost:${PORT}${imageUrl}" width="150"/></p>`
            : ""
        }
      `,
    });

    res.json({
      success: true,
      product: {
        ...updated,
        imageUrl: imageUrl ? `http://localhost:${PORT}${imageUrl}` : null,
      },
    });
  } catch (err) {
    console.error("Lỗi cập nhật sản phẩm:", err);
    res.status(500).json({ message: "Cập nhật thất bại", error: err.message });
  }
});

// ===== CUSTOMER =====
// Đăng ký Customer
app.post("/customer/register", upload.single("image"), async (req, res) => {
  try {
    const { name, username, email, password, phone, address } = req.body || {};
    const imageFileName = req.file ? req.file.filename : null; // ✅ đúng tên biến
    const imageUrl = imageFileName ? `/uploads/${imageFileName}` : null;

    // Kiểm tra thông tin đầu vào
    if (!name || !email || !password || !username) {
      return res.status(400).json({
        success: false,
        message: "Thiếu fullname, username, email hoặc password",
      });
    }

    // Kiểm tra user có tồn tại không
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email hoặc username đã tồn tại",
      });
    }

    // Mã hoá password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Tạo user trước (vì customer cần userId)
    const newUser = await prisma.user.create({
      data: {
        fullname: name,
        username,
        email,
        password: hashedPassword,
        role: "CUSTOMER",
        position: null,
        isactive: true,
      },
    });

    //  Tạo customer gắn với user, lưu imageUrl đúng field Prisma
    const newCustomer = await prisma.customer.create({
      data: {
        userId: newUser.id,
        name,
        email,
        phone: phone || null,
        address: address || null,
        imageUrl, // 👈 Dùng đúng field trong Prisma schema
      },
    });

    res.status(201).json({
      success: true,
      message: "Đăng ký Customer thành công",
      data: {
        user: newUser,
        customer: {
          ...newCustomer,
          imageUrl: imageUrl ? `http://localhost:${PORT}${imageUrl}` : null, // ✅ Trả về URL đầy đủ
        },
      },
    });
  } catch (error) {
    console.error("Lỗi khi đăng ký Customer:", error);

    // Bắt lỗi email trùng ở bảng Customer
    if (error.code === "P2002" && error.meta?.target?.includes("email")) {
      return res.status(400).json({
        success: false,
        message: "Email đã được sử dụng",
      });
    }

    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
});

// Đăng nhập Customer
app.post("/customer/login", async (req, res) => {
  try {
    const { identifier, password } = req.body || {};
    if (!identifier || !password)
      return res
        .status(400)
        .json({ message: "Thiếu identifier hoặc password" });

    const user = identifier.includes("@")
      ? await prisma.user.findUnique({ where: { email: identifier } })
      : await prisma.user.findUnique({ where: { username: identifier } });

    if (!user || user.role !== "CUSTOMER")
      return res
        .status(401)
        .json({ message: "Tài khoản Customer không tồn tại" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Sai mật khẩu" });

    // Tìm thông tin Customer
    const customer = await prisma.customer.findUnique({
      where: { userId: user.id },
    });

    const { password: _, ...safeUser } = user;
    res.json({
      message: "Đăng nhập Customer thành công",
      data: { session: { token: "fake_token_demo" }, user: safeUser, customer },
    });
  } catch (error) {
    console.error("❌ Lỗi khi đăng nhập Customer:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// Đăng xuất Customer
app.post("/customer/logout", (req, res) => {
  res.json({ message: "Đăng xuất Customer thành công" });
});

// Lấy thông tin Customer hiện tại (giả lập)
app.get("/customer/currentUser", async (req, res) => {
  try {
    // (Sau này sẽ thay bằng xác thực token)
    res.json({
      message: "Lấy thông tin Customer thành công",
      data: { name: "Guest", email: "guest@example.com" },
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
});
// Tổng số lượng khách hàng và nhân viên
app.get("/stats/totals", async (req, res) => {
  try {
    // Đếm số user có role CUSTOMER
    const totalCustomers = await prisma.user.count({
      where: { role: "CUSTOMER" },
    });

    // Đếm số user có role ADMIN hoặc MANAGER
    const totalEmployees = await prisma.user.count({
      where: {
        role: {
          in: ["ADMIN", "MANAGER"],
        },
      },
    });

    res.json({
      success: true,
      data: {
        totalCustomers,
        totalEmployees,
      },
      message: "Lấy thống kê tổng thành công",
    });
  } catch (error) {
    console.error("❌ Lỗi khi lấy thống kê:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy thống kê",
      error: error.message,
    });
  }
});

// 👥 Danh sách khách hàng (role = CUSTOMER)
app.get("/stats/customers", async (req, res) => {
  try {
    const customers = await prisma.user.findMany({
      where: { role: "CUSTOMER" },
      select: {
        id: true,
        fullname: true,
        email: true,
        createdAt: true,
        customer: {
          select: {
            phone: true,
            address: true,
          },
        },
      },
    });

    // Gộp dữ liệu cho frontend dễ dùng
    const formatted = customers.map((u) => ({
      id: u.id,
      fullname: u.fullname,
      email: u.email,
      phone: u.customer?.phone || null,
      address: u.customer?.address || null,
      createdAt: u.createdAt,
    }));

    res.json({
      success: true,
      data: formatted,
      message: "Lấy danh sách khách hàng thành công",
    });
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách khách hàng:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách khách hàng",
      error: error.message,
    });
  }
});

// 🧑‍💼 Danh sách nhân viên (ADMIN + MANAGER)
app.get("/stats/employees", async (req, res) => {
  try {
    const employees = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "MANAGER"] } },
      select: {
        id: true,
        fullname: true,
        email: true,
        role: true,
        position: true, // <-- thêm dòng này
        createdAt: true,
      },
    });

    res.json({
      success: true,
      data: employees,
      message: "Lấy danh sách nhân viên thành công",
    });
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách nhân viên:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách nhân viên",
      error: error.message,
    });
  }
});

app.post("/orders", async (req, res) => {
  try {
    const { userId, items, paymentMethod, paymentStatus } = req.body;

    if (!userId || !items?.length) {
      return res.json({ success: false, message: "Thiếu thông tin đơn hàng" });
    }

    const total = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await prisma.order.create({
      data: {
        userId,
        total,
        paymentMethod,
        paymentStatus,
        orderItems: {
          create: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            price: i.price,
          })),
        },
      },
    });

    res.json({ success: true, order });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Lỗi server" });
  }
});
app.post("/orders/staff", async (req, res) => {
  try {
    const { items, paymentMethod, paymentStatus, status } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Đơn hàng không có sản phẩm",
      });
    }

    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await prisma.order.create({
      data: {
        userId: null, // 👈 STAFF order
        total,
        paymentMethod: paymentMethod || "CASH",
        paymentStatus: paymentStatus || "COMPLETED",
        status: status || "PAID",
        orderItems: {
          create: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            price: i.price,
          })),
        },
      },
    });

    res.status(201).json({
      success: true,
      message: "Tạo đơn STAFF thành công",
      order,
    });
  } catch (err) {
    console.error("STAFF ORDER ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
    });
  }
});
// ===== GET danh sách đơn hàng =====
app.get("/orders", async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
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
    });

    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error("❌ Lỗi lấy danh sách đơn hàng:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách đơn hàng",
      error: error.message,
    });
  }
});
app.get("/orders/stats/revenue/daily", async (req, res) => {
  try {
    const result = await prisma.order.groupBy({
      by: ["createdAt"],
      _sum: { total: true },
      orderBy: { createdAt: "asc" },
    });

    const data = result.map((item) => ({
      date: item.createdAt.toISOString().split("T")[0], // yyyy-mm-dd
      revenue: item._sum.total || 0,
    }));

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error(" Lỗi lấy thống kê doanh thu hằng ngày:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy doanh thu theo ngày",
      error: error.message,
    });
  }
});
app.get("/orders/stats/revenue/summary", async (req, res) => {
  try {
    const { date } = req.query;

    const start = new Date(date + "T00:00:00");
    const end = new Date(date + "T23:59:59");

    const stats = await prisma.order.aggregate({
      where: {
        createdAt: { gte: start, lte: end },
      },
      _sum: {
        total: true,
      },
    });

    const revenue = stats._sum.total ?? 0;

    const profit = revenue * 0.2;

    res.json({
      success: true,
      date,
      revenue,
      profit,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
app.get("/orders/stats/revenue/monthly", async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      select: {
        total: true,
        createdAt: true,
      },
    });

    const grouped = {};

    orders.forEach((o) => {
      const month = o.createdAt.toISOString().slice(0, 7); // yyyy-mm

      if (!grouped[month]) {
        grouped[month] = { revenue: 0 };
      }

      grouped[month].revenue += Number(o.total) || 0;
    });

    const result = Object.keys(grouped)
      .sort()
      .map((month) => ({
        month,
        revenue: grouped[month].revenue,
      }));

    res.json({ success: true, data: result });
  } catch (error) {
    console.log("Lỗi doanh thu theo tháng:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});
app.put("/orders/:id/status", async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Thiếu status" });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: {
            email: true,
            fullname: true,
          },
        },
        orderItems: {
          include: {
            product: {
              select: {
                name: true,
                price: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    // ===== CHỈ GỬI MAIL KHI HOÀN THÀNH =====
    if (status === "COMPLETED" && order.user?.email) {
      try {
        const itemsHtml = order.orderItems
          .map(
            (i) => `
              <tr>
                <td>${i.product.name}</td>
                <td align="center">${i.quantity}</td>
                <td align="right">${i.product.price.toLocaleString()} đ</td>
              </tr>
            `
          )
          .join("");

        const total = order.orderItems.reduce(
          (sum, i) => sum + i.product.price * i.quantity,
          0
        );

        await mail.sendMail({
          from: process.env.GOOGLE_APP_ACCOUNT,
          to: order.user.email,
          subject: "☕ Đơn hàng của bạn đã hoàn thành",
          html: `
            <h2>Xin chào ${order.user.fullname || "Quý khách"},</h2>

            <p>Đơn hàng <b>#${
              order.id
            }</b> của bạn đã được <b>hoàn thành</b>.</p>

            <table border="1" cellpadding="8" cellspacing="0" width="100%">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Số lượng</th>
                  <th>Giá</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <h3>Tổng tiền: ${total.toLocaleString()} đ</h3>

            <p>Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi.</p>
            <p>☕ Coffee Manager</p>
          `,
        });
      } catch (mailErr) {
        console.error("❌ Gửi email khách hàng thất bại:", mailErr.message);
      }
    }

    return res.json({
      success: true,
      message: "Cập nhật trạng thái đơn hàng thành công",
      order: updated,
    });
  } catch (error) {
    console.error("❌ Lỗi update order status:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật trạng thái đơn hàng",
      error: error.message,
    });
  }
});

// Cập nhật nhân viên
app.put("/employee/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id); // chuyển sang Int
    const { fullname, email, position } = req.body;

    const employee = await prisma.user.findUnique({ where: { id } });

    if (!employee) {
      return res.status(404).json({ message: "Nhân viên không tồn tại" });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { fullname, email, position },
    });

    await mail.sendMail({
      from: process.env.GOOGLE_APP_ACCOUNT,
      to: process.env.MAIL_OWNER,
      subject: "Thông báo: Nhân viên đã được cập nhật",
      html: `
        <h2>Thông tin nhân viên đã được chỉnh sửa</h2>

        <h3>Thông tin cũ:</h3>
        <p><b>Tên:</b> ${employee.fullname}</p>
        <p><b>Email:</b> ${employee.email}</p>
        <p><b>Chức vụ:</b> ${employee.position}</p>
  

        <hr />

        <h3>Thông tin mới:</h3>
        <p><b>Tên:</b> ${updated.fullname}</p>
        <p><b>Email:</b> ${updated.email}</p>
        <p><b>Chức vụ:</b> ${updated.position}</p>
    
      `,
    });

    return res.json({
      message: "Cập nhật nhân viên thành công",
      employee: updated,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Cập nhật thất bại", error: err.message });
  }
});

app.delete("/employee/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const employee = await prisma.user.findUnique({ where: { id } });

    if (!employee || !["ADMIN", "MANAGER"].includes(employee.role)) {
      return res.status(404).json({ message: "Nhân viên không tồn tại" });
    }

    await prisma.user.delete({ where: { id } });

    // 📩 Gửi email báo xóa
    await mail.sendMail({
      from: process.env.GOOGLE_APP_ACCOUNT,
      to: process.env.MAIL_OWNER,
      subject: "Thông báo: Một nhân viên đã bị xóa",
      html: `
    <h2>Nhân viên đã bị xóa</h2>
    <p><b>Họ tên:</b> ${employee.fullname}</p>
    <p><b>Email:</b> ${employee.email}</p>
    <p><b>Chức vụ:</b> ${employee.position || "Không có"}</p>
    <p><b>Role:</b> ${employee.role}</p>
  `,
    });

    res.json({ message: "Xóa nhân viên thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Xóa thất bại", error: err.message });
  }
});
// Thêm nhân viên
app.post("/employee", async (req, res) => {
  try {
    const { fullname, email, username, password, role, position } = req.body;

    if (!fullname || !email || !username || !password || !role) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
    }

    // Kiểm tra email hoặc username đã tồn tại chưa
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Email hoặc username đã tồn tại" });
    }

    // Mã hóa password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newEmployee = await prisma.user.create({
      data: {
        fullname,
        email,
        username,
        password: hashedPassword,
        role: role.toUpperCase(), // ADMIN hoặc MANAGER
        position: position || null,
        isactive: true,
      },
    });

    await mail.sendMail({
      from: process.env.GOOGLE_APP_ACCOUNT,
      to: process.env.MAIL_OWNER,
      subject: "Thông báo: Đã thêm nhân viên mới",
      html: `
    <h2>Nhân viên mới vừa được thêm</h2>
    <p><b>Họ tên:</b> ${newEmployee.fullname}</p>
    <p><b>Email:</b> ${newEmployee.email}</p>
    <p><b>Chức vụ:</b> ${newEmployee.position || "Không có"}</p>
    <p><b>Role:</b> ${newEmployee.role}</p>
  `,
    });

    res.status(201).json({
      message: "Thêm nhân viên thành công",
      employee: newEmployee,
    });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Thêm nhân viên thất bại", error: err.message });
  }
});
// phân công nhân viên
app.post("/assignments", async (req, res) => {
  try {
    const { employeeId, task, startDate, endDate } = req.body;

    if (!employeeId || !task || !startDate) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
    }

    const assignment = await prisma.assignment.create({
      data: {
        employeeId,
        task,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
      },
    });

    // Gửi thông báo email cho nhân viên được phân công
    const employee = await prisma.user.findUnique({
      where: { id: employeeId },
    });
    if (employee && employee.email) {
      await mail.sendMail({
        from: process.env.GOOGLE_APP_ACCOUNT,
        to: employee.email,
        subject: "Bạn vừa được phân công công việc mới",
        html: `
          <h2>Thông báo phân công</h2>
          <p><b>Công việc:</b> ${task}</p>
          <p><b>Thời gian bắt đầu:</b> ${startDate}</p>
          <p><b>Thời gian kết thúc:</b> ${endDate || "Chưa xác định"}</p>
        `,
      });
    }

    res.status(201).json({ success: true, assignment });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Tạo phân công thất bại",
      error: err.message,
    });
  }
});
app.get("/assignments", async (req, res) => {
  try {
    const assignments = await prisma.assignment.findMany({
      include: {
        employee: {
          select: { id: true, fullname: true, email: true, position: true },
        },
      },
      orderBy: { startDate: "asc" },
    });
    res.json({ success: true, assignments });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Lấy danh sách phân công thất bại",
      error: err.message,
    });
  }
});
app.put("/assignments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { task, startDate, endDate } = req.body;

    const updated = await prisma.assignment.update({
      where: { id },
      data: {
        task,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
      },
    });

    res.json({ success: true, updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Cập nhật phân công thất bại",
      error: err.message,
    });
  }
});
app.delete("/assignments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.assignment.delete({ where: { id } });
    res.json({ success: true, message: "Xóa phân công thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Xóa phân công thất bại",
      error: err.message,
    });
  }
});
// ==================== SHIFTS / CHẤM CÔNG ====================
app.post("/shifts/checkin", async (req, res) => {
  try {
    const { employeeId } = req.body;
    if (!employeeId)
      return res.status(400).json({ message: "Thiếu employeeId" });

    const today = new Date();
    const dateOnly = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    // Kiểm tra xem đã có record cho hôm nay chưa
    let shift = await prisma.shift.findFirst({
      where: { employeeId, date: dateOnly },
    });

    if (!shift) {
      shift = await prisma.shift.create({
        data: {
          employeeId,
          date: dateOnly,
          checkIn: new Date(),
        },
      });
    } else if (!shift.checkIn) {
      shift = await prisma.shift.update({
        where: { id: shift.id },
        data: { checkIn: new Date() },
      });
    } else {
      return res
        .status(400)
        .json({ message: "Bạn đã chấm công vào rồi hôm nay" });
    }

    res.json({ success: true, shift });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi chấm công vào", error: err.message });
  }
});

app.post("/shifts/checkout", async (req, res) => {
  try {
    const { employeeId } = req.body;
    if (!employeeId)
      return res.status(400).json({ message: "Thiếu employeeId" });

    const today = new Date();
    const dateOnly = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const shift = await prisma.shift.findFirst({
      where: { employeeId, date: dateOnly },
    });
    if (!shift || !shift.checkIn)
      return res
        .status(400)
        .json({ message: "Bạn chưa chấm công vào hôm nay" });

    if (shift.checkOut)
      return res
        .status(400)
        .json({ message: "Bạn đã chấm công ra rồi hôm nay" });

    // Tính tổng giờ làm
    const totalHours = (new Date() - new Date(shift.checkIn)) / 1000 / 3600; // đơn vị giờ

    const updated = await prisma.shift.update({
      where: { id: shift.id },
      data: { checkOut: new Date(), totalHours: totalHours },
    });

    res.json({ success: true, shift: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi chấm công ra", error: err.message });
  }
});

// Lấy danh sách chấm công của 1 nhân viên theo tháng
app.get("/shifts/:employeeId", async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { month, year } = req.query;
    if (!month || !year)
      return res.status(400).json({ message: "Thiếu tháng hoặc năm" });

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    const shifts = await prisma.shift.findMany({
      where: { employeeId: Number(employeeId), date: { gte: start, lte: end } },
      orderBy: { date: "asc" },
    });

    res.json({ success: true, shifts });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Lỗi lấy danh sách chấm công", error: err.message });
  }
});

// Tính lương cuối tháng cho tất cả nhân viên
app.get("/salary", async (req, res) => {
  try {
    const { month, year } = req.query;
    if (!month || !year)
      return res.status(400).json({ message: "Thiếu tháng hoặc năm" });

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    const shifts = await prisma.shift.findMany({
      where: { date: { gte: start, lte: end } },
      include: { employee: true },
    });

    // Tính lương
    const salaryMap = {};
    shifts.forEach((s) => {
      if (!salaryMap[s.employeeId])
        salaryMap[s.employeeId] = {
          name: s.employee.fullname,
          position: s.employee.position,
          wage: s.employee.wage || 0,
          totalHours: 0,
        };
      salaryMap[s.employeeId].totalHours += s.totalHours || 0;
    });

    const salaries = Object.values(salaryMap).map((emp) => ({
      ...emp,
      salary: emp.totalHours * emp.wage,
    }));

    res.json({ success: true, salaries });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi tính lương", error: err.message });
  }
});
//pay vnpay
app.post("/pay/vnpay", async (req, res) => {
  try {
    const { amount } = req.body;

    const tmnCode = process.env.VNP_TMNCODE;
    const secretKey = process.env.VNP_HASHSECRET;
    const vnpUrl = process.env.VNP_API_URL;
    const returnUrl = process.env.VNP_RETURN_URL;

    if (!tmnCode || !secretKey) {
      return res.status(500).json({ message: "Thiếu cấu hình VNPAY" });
    }

    const date = new Date();
    const createDate = date
      .toISOString()
      .replace(/[-:TZ.]/g, "")
      .slice(0, 14);

    const orderId = Date.now();

    let vnp_Params = {
      vnp_Version: "2.1.0",
      vnp_Command: "pay",
      vnp_TmnCode: tmnCode,
      vnp_Locale: "vn",
      vnp_CurrCode: "VND",
      vnp_TxnRef: orderId,
      vnp_OrderInfo: `Thanh toan don hang ${orderId}`,
      vnp_OrderType: "other",
      vnp_Amount: amount * 100,
      vnp_ReturnUrl: returnUrl,
      vnp_IpAddr: req.ip || "127.0.0.1",
      vnp_CreateDate: createDate,
    };

    vnp_Params = Object.keys(vnp_Params)
      .sort()
      .reduce((acc, key) => {
        acc[key] = vnp_Params[key];
        return acc;
      }, {});

    const signData = qs.stringify(vnp_Params, { encode: false });

    const secureHash = crypto
      .createHmac("sha512", secretKey)
      .update(signData)
      .digest("hex");

    vnp_Params.vnp_SecureHash = secureHash;

    const paymentUrl =
      vnpUrl + "?" + qs.stringify(vnp_Params, { encode: true });

    res.json({ url: paymentUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi tạo thanh toán VNPAY" });
  }
});

app.get("/vnpay-return", async (req, res) => {
  let vnp_Params = { ...req.query };
  const secureHash = vnp_Params.vnp_SecureHash;

  delete vnp_Params.vnp_SecureHash;
  delete vnp_Params.vnp_SecureHashType;

  vnp_Params = Object.keys(vnp_Params)
    .sort()
    .reduce((acc, key) => {
      acc[key] = vnp_Params[key];
      return acc;
    }, {});

  const signData = qs.stringify(vnp_Params, { encode: false });

  const checkHash = crypto
    .createHmac("sha512", process.env.VNP_HASHSECRET)
    .update(signData)
    .digest("hex");

  let status = "failed";

  if (secureHash === checkHash) {
    if (vnp_Params.vnp_ResponseCode === "00") {
      status = "success";

      // ✅ UPDATE ORDER
      await prisma.order.update({
        where: { id: Number(vnp_Params.vnp_TxnRef) },
        data: {
          paymentStatus: "PAID",
          vnp_TransactionNo: vnp_Params.vnp_TransactionNo,
          vnp_BankCode: vnp_Params.vnp_BankCode,
          vnp_PayDate: vnp_Params.vnp_PayDate,
        },
      });
    } else {
      await prisma.order.update({
        where: { id: Number(vnp_Params.vnp_TxnRef) },
        data: { paymentStatus: "FAILED" },
      });
    }
  } else {
    status = "invalid";
  }

  return res.redirect(`http://localhost:3000/payment-result?status=${status}`);
});

//coupon
app.post("/promocodes", async (req, res) => {
  try {
    const { code, description, discount, maxUsage, validFrom, validTo } =
      req.body;

    if (!code || !discount || !validFrom || !validTo) {
      return res.status(400).json({ message: "Thiếu dữ liệu bắt buộc" });
    }

    const promo = await prisma.promoCode.create({
      data: {
        code: code.toUpperCase().trim(),
        description: description || null,
        discount: Number(discount),
        type: "percentage",
        maxUsage: maxUsage ? Number(maxUsage) : null,
        validFrom: new Date(validFrom),
        validTo: new Date(validTo),
      },
    });

    res.status(201).json(promo);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(400).json({ message: "Mã khuyến mãi đã tồn tại" });
    }
    res.status(500).json({ message: "Lỗi tạo mã khuyến mãi" });
  }
});
app.get("/promocodes", async (req, res) => {
  try {
    const promos = await prisma.promoCode.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.json(promos); // ⚠️ PHẢI trả mảng
  } catch (err) {
    res.status(500).json({ message: "Lỗi lấy danh sách coupon" });
  }
});
app.put("/promocodes/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { description, discount, maxUsage, validFrom, validTo } = req.body;

    if (!id || isNaN(id)) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }

    if (!discount || !validTo) {
      return res.status(400).json({ message: "Thiếu dữ liệu bắt buộc" });
    }

    const existed = await prisma.promoCode.findUnique({
      where: { id },
    });

    if (!existed) {
      return res.status(404).json({ message: "Không tìm thấy mã khuyến mãi" });
    }

    const updatedPromo = await prisma.promoCode.update({
      where: { id },
      data: {
        description: description ?? existed.description,
        discount: Number(discount),
        maxUsage: maxUsage ? Number(maxUsage) : existed.maxUsage,
        validFrom: validFrom ? new Date(validFrom) : existed.validFrom,
        validTo: new Date(validTo),
      },
    });

    res.json(updatedPromo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi cập nhật mã khuyến mãi" });
  }
});
app.delete("/promocodes/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }

    // Kiểm tra tồn tại
    const existed = await prisma.promoCode.findUnique({
      where: { id },
    });

    if (!existed) {
      return res.status(404).json({ message: "Mã khuyến mãi không tồn tại" });
    }

    await prisma.promoCode.delete({
      where: { id },
    });

    res.json({ message: "Đã xoá mã khuyến mãi thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi xoá mã khuyến mãi" });
  }
});
app.post("/promocodes/apply", async (req, res) => {
  try {
    const { code, total } = req.body;

    if (!code) return res.status(400).json({ message: "Thiếu mã khuyến mãi" });

    const promo = await prisma.promoCode.findUnique({
      where: { code: code.toUpperCase().trim() },
    });

    if (!promo) return res.status(404).json({ message: "Mã không tồn tại" });

    if (promo.usedCount >= (promo.maxUsage ?? Infinity))
      return res.status(400).json({ message: "Mã đã hết lượt sử dụng" });

    const now = new Date();
    if (now < promo.validFrom || now > promo.validTo)
      return res.status(400).json({ message: "Mã đã hết hạn" });

    const discountAmount =
      promo.type === "percentage"
        ? (total * promo.discount) / 100
        : promo.discount;

    res.json({
      promoId: promo.id,
      code: promo.code,
      discount: promo.discount,
      discountAmount,
      finalTotal: Math.max(total - discountAmount, 0),
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi áp dụng mã khuyến mãi" });
  }
});

// ===== START =====
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
