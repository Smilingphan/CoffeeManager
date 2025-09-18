const prisma = require("../libs/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const moment = require("moment");
const userService = require("./user.service");
const mail = require("../libs/mail");
const {
  findWithCredentials,
} = require("../../../../TTTT/TTTT2425/backend/src/services/auth.service");

const TOKEN_EXPIRED_IN = 60 * 60;
const MAX_ATTEMPT_COUNT = 5;

const authService = {
  hashPassword: async (password) => {
    return await bcrypt.hash(password, 10);
  },
  matchPassword: async (password, hashPassword) => {
    return await bcrypt.compare(password, hashPassword);
  },
  generateSession: async (userId, deviceId) => {
    const token = jwt.sign({ userId }, process.env.JWT_KEY, {
      expiresIn: TOKEN_EXPIRED_IN,
    });
    const session = await prisma.session.create({
      data: {
        userId,
        token,
        expiredAt: moment().add(TOKEN_EXPIRED_IN, "seconds"),
        deviceId,
      },
    });
    return session;
  },
  checkSessionIsNewDevice: async (userId, deviceId) => {
    if (!deviceId) {
      // thiết bị không xác định → xem như mới
      return true;
    }
    const session = await prisma.session.findFirst({
      where: {
        deviceId,
        userId,
      },
    });
    return session ? false : true;
  },
  verifySession: async (token) => {
    const data = jwt.verify(token, process.env.JWT_KEY);

    const session = await prisma.session.findUnique({
      where: {
        isExpired: false,
        token,
        expiredAt: {
          gt: new Date(),
        },
        userId: data.userId,
      },
      include: {
        user: {
          select: {
            ...userService.userSelect,
          },
        },
      },
    });
    return session?.user;
  },

  findWithCredentials: async function ({ username, password }) {
    let user = await prisma.user.findUnique({
      where: { username },
    });
    if (!user) {
      throw new Error("Sai tên đăng nhập hoặc mật khẩu");
    }
    if (!user.isActive) {
      throw new Error("Tài khoản đã bị khóa");
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error("Sai tên đăng nhập hoặc mật khẩu");
    }
    const { password: _, ...other } = user;
    return other;
  },
  expiredAllSession: async (userId) => {
    await prisma.session.updateMany({
      where: {
        userId,
        isExpired: false,
      },
      data: {
        isExpired: true,
      },
    });
  },
};

module.exports = authService;
