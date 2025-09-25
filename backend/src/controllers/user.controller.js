const { Role } = require("../generated/prisma");
const authService = require("../services/auth.service");
const notificationService = require("../services/notification.service");
const userService = require("../services/user.service");

const userController = {
  // Chỉnh sửa thông tin profile cá nhân
  editProfile: async (req, res, next) => {
    try {
      const { username, fullname } = req.body; // đổi lại fullname cho khớp Prisma

      if (username && req.user.username !== username) {
        const usernameExist = await userService.findByUsername(username);
        if (usernameExist) {
          throw new Error("Username đã được sử dụng");
        }
      }

      const user = await userService.updateUserProfile(req.user.id, {
        fullname,
        username,
      });

      return res.status(200).json({
        success: true,
        data: { user },
        message: "Đã cập nhật thông tin người dùng thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  // Chỉnh sửa thông tin user (admin mới dùng)
  editUser: async (req, res, next) => {
    try {
      const userId = Number(req.params.id);
      const { role, email } = req.body;

      const user = await userService.findById(userId);
      if (!user) throw new Error("Người dùng không tồn tại");

      // Chỉ cho phép đổi role trong phạm vi enum (ADMIN, USER, MANAGER)
      if (role && !Object.values(Role).includes(role)) {
        throw new Error("Vai trò không hợp lệ");
      }

      await userService.updateUser(userId, { email, role });

      return res.status(200).json({
        success: true,
        message: "Đã cập nhật thông tin cho người dùng thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  // Đổi mật khẩu
  resetPassword: async (req, res, next) => {
    try {
      const { password, newPassword } = req.body;

      const user = await userService.findByIdWithPassword(req.user.id);
      if (!user) throw new Error("Người dùng không tồn tại");

      const isMatch = await authService.matchPassword(password, user.password);
      if (!isMatch) throw new Error("Mật khẩu cũ không chính xác");

      const passwordHash = await authService.hashPassword(newPassword);

      await userService.updateNewPassword(req.user.id, passwordHash);
      await authService.expiredAllSession(user.id);

      // Gửi thông báo email
      await notificationService.notifyChangePassword(user.id);

      return res.status(200).json({
        success: true,
        message: "Đã đổi mật khẩu thành công. Vui lòng đăng nhập lại",
      });
    } catch (error) {
      next(error);
    }
  },

  // Lấy danh sách user phân trang
  getUsersPagination: async (req, res, next) => {
    try {
      const { query, group } = req.query;
      const page = Number(req.query.page) || 1;

      let result;
      if (group) {
        result = await userService.getUsersByRoleGroup(group, { page });
        return res.status(200).json({
          success: true,
          users: result.users,
          totalPage: result.totalPage,
        });
      }

      result = await userService.getUsers({ page, query });
      return res.status(200).json({
        success: true,
        users: result.data,
        totalPage: result.totalPage,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = userController;
