const prisma = require("../utils/prisma");
const bcrypt = require("bcryptjs");
const { Role } = require("../generated/prisma"); // lấy enum Role từ Prisma

const LIMIT = 10;

const userSelect = {
  id: true,
  fullname: true, // sửa lại cho đúng schema
  username: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

const userService = {
  userSelect,

  findByUsername: async (username) => {
    if (!username) return null;
    return prisma.user.findUnique({
      where: { username },
      select: { ...userSelect },
    });
  },

  findByEmail: async (email) => {
    if (!email) return null;
    return prisma.user.findUnique({
      where: { email },
      select: { ...userSelect },
    });
  },

  findById: async (id) => {
    return prisma.user.findUnique({
      where: { id },
      select: { ...userSelect },
    });
  },

  findByIdWithPassword: async (id) => {
    return prisma.user.findUnique({ where: { id } }); // có password
  },

  createNewUser: async ({
    fullname,
    username,
    email,
    password,
    role,
    phone,
    address,
  }) => {
    if (!password) throw new Error("Password không được để trống");

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Tạo User
    const user = await prisma.user.create({
      data: {
        fullname,
        username,
        email,
        password: hashedPassword,
        role: role && Object.values(Role).includes(role) ? role : Role.USER,
      },
      select: { ...userSelect },
    });

    // Nếu role là USER thì tạo Customer record
    if (!role || role.toUpperCase() === "USER") {
      await prisma.customer.create({
        data: {
          userId: user.id,
          name: user.fullname,
          email: user.email,
          phone: phone || null,
          address: address || null,
        },
      });
    }

    return user;
  },

  findWithCredentials: async ({ identifier, password }) => {
    if (!identifier || !password) {
      throw new Error("Thiếu username hoặc password");
    }

    let user;
    if (identifier.includes("@")) {
      user = await prisma.user.findUnique({ where: { email: identifier } });
    } else {
      user = await prisma.user.findUnique({ where: { username: identifier } });
    }

    if (!user) throw new Error("Sai tên đăng nhập hoặc mật khẩu");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error("Sai tên đăng nhập hoặc mật khẩu");

    const { password: _, ...other } = user;
    return other;
  },

  getUsersByRoleGroup: async (group = "USER", { page = 1, limit = LIMIT }) => {
    let roles = [];
    if (group === "ADMIN_GROUP") roles = [Role.ADMIN, Role.MANAGER];
    else if (group === "USER_GROUP") roles = [Role.USER];

    const [users, totalCount] = await prisma.$transaction([
      prisma.user.findMany({
        where: { role: { in: roles } },
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { createdAt: "desc" },
        select: { ...userSelect },
      }),
      prisma.user.count({ where: { role: { in: roles } } }),
    ]);

    return { users, totalPage: Math.ceil(totalCount / limit) };
  },
};

module.exports = userService;
