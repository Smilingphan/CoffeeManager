"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCustomer } from "@/hooks/use-Cus";
export default function CustomerRegister() {
  const router = useRouter();
  const { register } = useCustomer();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
      alert("Vui lòng điền đầy đủ họ tên, email và mật khẩu!");
      return;
    }

    if (!validateEmail(formData.email)) {
      alert("Email không hợp lệ!");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("Mật khẩu không khớp!");
      return;
    }

    try {
      setLoading(true);
      await register(formData);
      alert("Đăng ký thành công!");
      router.push("/customer/login");
    } catch (err) {
      setError(err.message || "Đăng ký thất bại. Vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFF8F0] font-sans">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">
        <h2 className="text-3xl font-bold text-center text-[#3E2723] mb-6">
          Đăng ký Customer
        </h2>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Name */}
          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Họ và tên
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Nhập họ và tên"
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Nhập email"
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
              required
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Số điện thoại
            </label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Nhập số điện thoại"
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
            />
          </div>

          {/* Address */}
          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Địa chỉ
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Nhập địa chỉ"
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Mật khẩu
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Nhập mật khẩu"
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
              required
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Xác nhận mật khẩu
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Nhập lại mật khẩu"
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#D7A86E] hover:bg-[#B07D53] text-white font-semibold py-3 rounded-lg transition"
          >
            {loading ? "Đang đăng ký..." : "Đăng ký"}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6">
          Đã có tài khoản?{" "}
          <a
            href="/customer/login"
            className="text-[#D7A86E] font-semibold hover:underline"
          >
            Đăng nhập
          </a>
        </p>
      </div>
    </div>
  );
}
