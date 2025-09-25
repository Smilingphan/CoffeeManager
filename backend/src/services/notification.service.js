const mail = require("../config/mail.config");
const prisma = require("../config/prisma.config");
const moment = require("moment");
const userService = require("./user.service");

const LIMIT = 10;

const notificationService = {
  getToday: () => {
    return moment().format("DD-MM-YYYY HH:mm");
  },

  sendNotificationMail: async (userId, subject, message) => {
    const user = await userService.findById(userId);
    if (!user) return;

    try {
      await mail.sendMail({
        from: `<${process.env.GOOGLE_APP_ACCOUNT}>`,
        to: user.email,
        subject: `Thông báo từ hệ thống - ${subject}`, // đổi role => subject
        text: message,
      });
    } catch (error) {
      console.log("Lỗi gửi mail:", error);
    }
  },

  createNotification: async ({ userId, title, message }) => {
    return await prisma.notification.create({
      data: { userId, title, message },
    });
  },

  createNotificationAndSendMail: async ({ userId, title, message }) => {
    await notificationService.createNotification({ userId, title, message });
    await notificationService.sendNotificationMail(userId, title, message);
  },

  getNotificationPagination: async (userId, { page = 1 }) => {
    const [data, count, haveNotReadCount] = await prisma.$transaction([
      prisma.notification.findMany({
        where: { userId },
        take: LIMIT,
        skip: (page - 1) * LIMIT,
        orderBy: [{ isRead: "asc" }, { createdAt: "desc" }],
      }),
      prisma.notification.count({ where: { userId } }),
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    return {
      data,
      totalPage: Math.ceil(count / LIMIT),
      haveNotReadCount,
    };
  },

  setIsReadNotifications: async (userId) => {
    return await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  },

  notificationChangeMenu: async (userId, menuName) => {
    const title = "Thông báo thay đổi menu";
    const message = `Menu hôm nay đã được thay đổi thành ${menuName} vào lúc ${notificationService.getToday()}. Vui lòng kiểm tra lại.`;
    await notificationService.createNotificationAndSendMail({
      userId,
      title,
      message,
    });
  },

  notifyChangePassword: async (userId) => {
    const title = "Đổi mật khẩu thành công";
    const message = `Bạn đã đổi mật khẩu vào lúc ${notificationService.getToday()}. Nếu không phải bạn, vui lòng kiểm tra lại.`;
    await notificationService.createNotificationAndSendMail({
      userId,
      title,
      message,
    });
  },

  notifyNewOrder: async (userId, orderId, customerName) => {
    const title = "Đơn hàng mới";
    const message = `Bạn có một đơn hàng mới từ ${customerName} (ID: ${orderId}) vào lúc ${notificationService.getToday()}. Vui lòng kiểm tra hệ thống để xử lý.`;
    await notificationService.createNotificationAndSendMail({
      userId,
      title,
      message,
    });
  },
};

module.exports = notificationService;
