const prisma = require("../utils/prisma");
const { Role } = require("../generated/prisma");
const bcrypt = require("bcryptjs");
const LIMIT = 10;

const userSelect = {
  id: true,
  fullName: true,
  username: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  isActive: true,
};
const userService = {
  userSelect,
  findByUsername: async (username) => {
    return await prisma.user.findUnique({
      where: { username },
      select: {
        ...userSelect,
      },
    });
  },
  findByEmail: async (email) => {
    return await prisma.user.findUnique({
      where: { email },
      select: {
        ...userSelect,
      },
    });
  },
  findById: async (id) => {
    return await prisma.user.findUnique({
      where: { id },
      select: {
        ...userSelect,
      },
    });
  },
  findByIdWithPassword: async (id) => {
    return await prisma.user.findUnique({
      where: { id },
    });
  },

  createNewUser: async ({
    fullName,
    username,
    email,
    password,
    department,
    role,
  }) => {
    // Băm password trước khi lưu
    const hashedPassword = await bcrypt.hash(password, 10);

    const create = await prisma.user.create({
      data: {
        department,
        email,
        fullName,
        username,
        password: hashedPassword,
        role,
      },
      select: { ...userSelect },
    });

    return create;
  },
};

module.exports = userService;
