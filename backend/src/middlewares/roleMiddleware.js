import { Role } from "../generated/prisma/index.js";

function permitRoles(roles = []) {
  return (req, res, next) => {
    try {
      const user = req.user;
      if (!user || !roles.includes(user.role)) {
        return res.status(403).json({ message: "Bạn không có quyền truy cập" });
      }
      next();
    } catch (error) {
      res
        .status(500)
        .json({ message: "Lỗi xác thực quyền", error: error.message });
    }
  };
}

export default permitRoles;
