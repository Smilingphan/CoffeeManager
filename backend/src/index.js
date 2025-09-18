require("dotenv").config();

const express = require("express");
const { json, urlencoded } = require("express");
const cors = require("cors");

const authRoute = require("./routes/auth.routes");
const userRoute = require("./routes/user.router");
const examRouter = require("./routes/exam.router");
const signRoute = require("./routes/sign.router");
const secretaryRoute = require("./routes/secretary.router");
const checkPrismaHealth = require("./middlewares/prismaHealthMiddleware");
const cookieParser = require("cookie-parser");

require("./libs/prisma");

const port = process.env.PORT || 5000;
const app = express();
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);
app.use(json());
app.use(
  urlencoded({
    extended: true,
  })
);

app.use("/", authRoute);
app.use("/users", userRoute);
app.use((err, req, res, next) => {
  console.error("Global error handler:", err);
  console.error("Error stack:", err.stack);
  if (res.headersSent) {
    return next(err);
  }
  if (err?.message) {
    return res.status(400).json({
      error: err.message,
    });
  }
  res.status(500).json({
    error: "Lỗi hệ thống, vui lòng thử lại sau",
  });
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
});
