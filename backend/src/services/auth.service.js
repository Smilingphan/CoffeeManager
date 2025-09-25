const prisma = require("../utils/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const moment = require("moment");
const userService = require("./user.service");

const TOKEN_EXPIRED_IN = 60 * 60; // 1h

const authService = {
  hashPassword: async (password) => bcrypt.hash(password, 10),
  matchPassword: async (password, hash) => bcrypt.compare(password, hash),

  generateSession: async (userId, deviceId) => {
    const token = jwt.sign({ userId }, process.env.JWT_KEY, {
      expiresIn: TOKEN_EXPIRED_IN,
    });

    const session = await prisma.session.create({
      data: {
        userId,
        token,
        expiredAt: moment().add(TOKEN_EXPIRED_IN, "seconds").toDate(),
        deviceId: deviceId || null,
      },
    });

    return session;
  },

  checkSessionIsNewDevice: async (userId, deviceId) => {
    if (!deviceId) return true;
    const session = await prisma.session.findFirst({
      where: { userId, deviceId },
    });
    return !session;
  },

  verifySession: async (token) => {
    const data = jwt.verify(token, process.env.JWT_KEY);

    const session = await prisma.session.findFirst({
      where: {
        token,
        isExpired: false,
        expiredAt: { gt: new Date() },
        userId: data.userId,
      },
      include: { user: { select: { ...userService.userSelect } } },
    });

    return session?.user;
  },

  expiredAllSession: async (userId) => {
    await prisma.session.updateMany({
      where: { userId, isExpired: false },
      data: { isExpired: true },
    });
  },

  expiredSession: async (token) => {
    await prisma.session.updateMany({
      where: { token },
      data: { isExpired: true },
    });
  },
};

module.exports = authService;
