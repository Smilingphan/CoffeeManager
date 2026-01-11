import { PrismaClient } from "../generated/prisma/index.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "secret_key";

export const CustomerService = {
  // Đăng ký Customer (tạo luôn User)
  register: async ({ name, email, password, phone, address }) => {
    // Kiểm tra email customer + email user trùng không
    const existingUser = await prisma.user.findUnique({ where: { email } });
    const existingCustomer = await prisma.customer.findUnique({
      where: { email },
    });
    if (existingUser || existingCustomer) throw new Error("Email đã tồn tại");

    // Tạo user
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        fullname: name,
        username: email,
        password: hashedPassword,
        role: "USER",
      },
    });

    // Tạo customer liên kết với user
    const customer = await prisma.customer.create({
      data: {
        name,
        email,
        phone,
        address,
        userId: user.id,
      },
    });

    // Tạo token
    const token = jwt.sign({ id: customer.id, role: "customer" }, JWT_SECRET, {
      expiresIn: "7d",
    });

    return { customer, token };
  },

  // Login Customer
  login: async ({ email, password }) => {
    const customer = await prisma.customer.findUnique({
      where: { email },
      include: { user: true },
    });
    if (!customer) throw new Error("Email hoặc mật khẩu không đúng");

    const valid = await bcrypt.compare(password, customer.user.password);
    if (!valid) throw new Error("Email hoặc mật khẩu không đúng");

    const token = jwt.sign({ id: customer.id, role: "customer" }, JWT_SECRET, {
      expiresIn: "7d",
    });

    return { customer, token };
  },

  // Lấy profile
  getProfile: async (customerId) => {
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      include: { user: true },
    });
    if (!customer) throw new Error("Customer không tồn tại");
    return customer;
  },

  // Cập nhật profile
  updateProfile: async (customerId, data) => {
    const customer = await prisma.customer.update({
      where: { id: customerId },
      data,
    });
    return customer;
  },
};
