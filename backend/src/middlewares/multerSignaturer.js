const uploadDir = path.join(__dirname, "../uploads/signature");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;
  const isValidMime = allowedTypes.test(file.mimetype);
  const isValidExt = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  if (isValidMime && isValidExt) {
    cb(null, true);
  } else {
    cb(new Error("Chỉ chấp nhận file ảnh (jpeg, jpg, png)"));
  }
};
const uploadSignature = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // Giới hạn 5MB
});

module.exports = uploadSignature;
