const [Router] = require("express");
const userController = require("../controllers/user.controller");
const requireLogin = require("../middlewares/authMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");
const { use } = require("../libs/mail");
const userRoute = Router();

userRoute.get(
  "/",
  requireLogin,
  permitRoles([Role.ADMIN, Role.MANAGER]),
  userController.getUsers
);

userRoute.get("/profile", requireLogin, userController.getProfile);

userRoute.put("/profile", requireLogin, userController.updateProfile);
userRoute.put(
  "/:id/role",
  requireLogin,
  permitRoles([Role.ADMIN, Role.MANAGER]),
  userController.updateUserRole
);

userRoute.delete(
  "/:id",
  requireLogin,
  permitRoles([Role.ADMIN]),
  userController.deleteUser
);
userRoute.post(
  "/",
  requireLogin,
  permitRoles([Role.ADMIN]),
  userController.createUser
);
module.exports = userRoute;
