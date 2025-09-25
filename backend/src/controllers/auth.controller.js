const authService = require("../services/auth.service");
const userService = require("../services/user.service");

const authController = {
  register: async (req, res, next) => {
    try {
      const { fullName, username, email, password, phone, address, role } =
        req.body;

      if (!username && !email)
        throw new Error("Cần ít nhất username hoặc email để đăng ký");
      if (!password) throw new Error("Password không được để trống");

      // Kiểm tra tồn tại username/email
      const [usernameExist, emailExist] = await Promise.all([
        username ? userService.findByUsername(username) : null,
        email ? userService.findByEmail(email) : null,
      ]);
      if (usernameExist) throw new Error("Username đã được sử dụng");
      if (emailExist) throw new Error("Email đã được sử dụng");

      const user = await userService.createNewUser({
        fullName,
        username,
        email,
        password,
        role,
      });

      return res.status(201).json({
        data: user,
        message: "Đăng ký thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  login: async (req, res, next) => {
    try {
      console.log("👉 Body nhận được từ client:", req.body);

      const { identifier, password } = req.body;

      const user = await userService.findWithCredentials({
        identifier,
        password,
      });

      const deviceId = req.cookies["deviceId"];
      const isNewDevice = await authService.checkSessionIsNewDevice(
        user.id,
        deviceId
      );

      const session = await authService.generateSession(user.id, deviceId);

      return res.status(200).json({
        data: { user, session },
        message: "Đăng nhập thành công",
      });
    } catch (error) {
      console.error("👉 Lỗi trong login:", error.message);
      next(error);
    }
  },

  currentUser: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const user = await userService.findById(userId);
      return res
        .status(200)
        .json({ data: user, message: "Lấy thông tin thành công" });
    } catch (error) {
      next(error);
    }
  },

  logout: async (req, res, next) => {
    try {
      const token = req.token;
      await authService.expiredSession(token);
      return res.status(200).json({ message: "Đã đăng xuất tài khoản" });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = authController;
