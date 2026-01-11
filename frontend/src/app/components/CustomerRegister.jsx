"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { customerRegister } from "../actions/customer.action";

export default function CustomerRegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
    image: null, // thêm field ảnh
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null); // hiển thị preview ảnh

  // Xử lý khi thay đổi input
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setErrors((prev) => ({ ...prev, [name]: "" })); // reset lỗi khi sửa
    if (name === "image") {
      const file = files[0];
      setFormData((prev) => ({ ...prev, image: file }));
      if (file) setPreview(URL.createObjectURL(file)); // hiển thị preview
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

  // Gửi form
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, username, email, password, confirmPassword } = formData;

    // ✅ Validate frontend
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Họ và tên không được để trống";
    if (!username.trim())
      newErrors.username = "Tên đăng nhập không được để trống";
    if (!email.trim()) newErrors.email = "Email không được để trống";
    else if (!validateEmail(email)) newErrors.email = "Email không hợp lệ";
    if (!password.trim()) newErrors.password = "Mật khẩu không được để trống";
    if (password !== confirmPassword)
      newErrors.confirmPassword = "Mật khẩu không khớp";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);

      // Dùng FormData để gửi kèm file ảnh
      const formToSend = new FormData();
      for (const key in formData) {
        if (formData[key]) formToSend.append(key, formData[key]);
      }

      const res = await customerRegister(formToSend);

      if (res.success) {
        alert("Đăng ký thành công!");
        router.push("/home");
      } else if (res.errors) {
        // Backend trả về object { field: message }
        setErrors(res.errors);
      } else {
        setErrors({
          general: res.message || "Đăng ký thất bại. Vui lòng thử lại!",
        });
      }
    } catch (err) {
      setErrors({
        general: err.message || "Đăng ký thất bại. Vui lòng thử lại!",
      });
    } finally {
      setLoading(false);
    }
  };

  const fieldLabels = {
    name: "Họ và tên",
    username: "Tên đăng nhập",
    email: "Email",
    phone: "Số điện thoại",
    address: "Địa chỉ",
    password: "Mật khẩu",
    confirmPassword: "Xác nhận mật khẩu",
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFF8F0] font-sans">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">
        <h2 className="text-3xl font-bold text-center text-[#3E2723] mb-6">
          Đăng ký Customer
        </h2>

        {errors.general && (
          <p className="text-red-500 mb-4">{errors.general}</p>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* === Hàng đầu: Họ tên + Ảnh đại diện === */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Họ và tên */}
            <div>
              <label className="block text-[#5D4037] font-medium mb-1">
                {fieldLabels.name}
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Nhập họ và tên"
                className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            {/* Upload ảnh đại diện */}
            <div className="flex flex-col items-center justify-center border border-gray-300 rounded-lg p-4 bg-[#FFF8F0]">
              <label className="block text-[#5D4037] font-medium mb-2">
                Ảnh đại diện
              </label>
              <div className="relative">
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  className="absolute inset-0 opacity-0 cursor-pointer z-10"
                />
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#D7A86E] shadow-md flex items-center justify-center bg-white">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[#B07D53] text-sm">Chọn ảnh</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* === Các field khác === */}
          {Object.keys(fieldLabels)
            .filter((field) => field !== "name")
            .map((field) => (
              <div key={field}>
                <label className="block text-[#5D4037] font-medium mb-1">
                  {fieldLabels[field]}
                </label>
                <input
                  type={field.includes("password") ? "password" : "text"}
                  name={field}
                  value={formData[field]}
                  onChange={handleChange}
                  placeholder={`Nhập ${fieldLabels[field].toLowerCase()}`}
                  className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
                />
                {errors[field] && (
                  <p className="text-red-500 text-sm mt-1">{errors[field]}</p>
                )}
              </div>
            ))}

          {/* === Nút đăng ký === */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-[#D7A86E] hover:bg-[#B07D53] text-white font-semibold py-3 rounded-lg transition ${
              loading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Đang đăng ký..." : "Đăng ký"}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6">
          Đã có tài khoản?{" "}
          <a
            href="/login"
            className="text-[#D7A86E] font-semibold hover:underline"
          >
            Đăng nhập
          </a>
        </p>
      </div>
    </div>
  );
}
