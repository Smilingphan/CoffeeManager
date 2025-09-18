import authService from "../services/auth.service.js";
import notificationService from "../services/notification.service.js";
import userService from "../services/user.service.js";

const authController = {
  login: async (req, res, next) => {
    try {
      const { username, password } = req.body;

      const user = await authService.findWithCredentials({
        username,
        password,
      });
      const deviceId = req.cookies["deviceId"];

      const isNewDevice = await authService.checkSessionIsNewDevice(
        user.id,
        deviceId
      );
      if (isNewDevice) {
        // gửi thông báo đăng nhập thiết bị mới
        notificationService.notifyLoginNewDevice(user.id);
      }
      const session = await authService.generateSession(user.id, deviceId);
      return res.status(200).json({
        data: {
          user,
          session,
        },
        message: "Đã đăng nhập thành công",
      });
    } catch (error) {
      console.log(error);
      next(error);
    }
  },

  register: async (req, res, next) => {
    try {
      const { fullName, username, email, password, department, role } =
        req.body;
      // username exist and email exist?
      const [usernameExist, emailExist] = await Promise.all([
        userService.findByUsername(username),
        userService.findByEmail(email),
      ]);
      console.log(usernameExist);
      if (usernameExist) {
        throw new Error("username đã được sử dụng");
      } else if (emailExist) {
        throw new Error("Địa chỉ email đã được sử dụng");
      }

      const hashPassword = await authService.hashPassword(password);
      const user = await userService.createNewUser({
        fullName,
        username,
        email,
        password: hashPassword,
        role,
        department,
      });
      return res.status(201).json({
        data: user,
        message: "Đăng ký tài khoản thành công",
      });
    } catch (error) {
      next(error);
    }
  },
};
currentUser: async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await userService.findById(userId);
    return res.status(200).json({
      data: user,
      message: "Lấy thông tin người dùng thành công",
    });
  } catch (error) {
    next(error);
  }
};
logout: async (req, res, next) => {
  try {
    const token = req.token;
    await authService.expiredSession(token);
    return res.status(200).json({
      message: "Đã đăng xuất tài khoản",
    });
  } catch (error) {
    next(error);
  }
};
module.exports = authController;
