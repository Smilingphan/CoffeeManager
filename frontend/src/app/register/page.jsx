"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { register } from "../actions/auth.actions"; // hàm API đăng ký
import { useAction } from "@/hooks/use-action";

export default function Register() {
  const router = useRouter();
  const { action, isPending } = useAction();

  const [formData, setFormData] = useState({
    username: "",
    fullname: "",
    email: "",
    role: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateEmail = (email) => {
    const re = /\S+@\S+\.\S+/;
    return re.test(email);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateEmail(formData.email)) {
      alert("Email không hợp lệ!");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("Mật khẩu không khớp!");
      return;
    }

    const payload = {
      username: formData.username.trim(),
      fullname: formData.fullname.trim(),
      email: formData.email.trim(),
      role: formData.role,
      password: formData.password,
    };

    action(
      {
        fn: register,
        onSuccess: () => {
          alert("Đăng ký thành công!");
          router.push("/login");
        },
        onError: (err) => {
          alert(err?.message || "Đăng ký thất bại. Vui lòng thử lại!");
        },
      },
      payload
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFF8F0] font-sans">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">
        <h2 className="text-3xl font-bold text-center text-[#3E2723] mb-6">
          Đăng ký tài khoản
        </h2>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Username */}
          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Tên đăng nhập
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Nhập tên đăng nhập"
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
              required
            />
          </div>

          {/* Fullname */}
          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Họ và tên
            </label>
            <input
              type="text"
              name="fullname"
              value={formData.fullname}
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

          {/* Role */}
          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Vai trò
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
              required
            >
              <option value="" disabled>
                Chọn vai trò
              </option>
              <option value="ADMIN">Quản lý</option>
              <option value="MANAGER">Nhân viên</option>
              <option value="USER">Khách hàng</option>
            </select>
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

          {/* Confirm password */}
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
            disabled={isPending}
            className="w-full bg-[#D7A86E] hover:bg-[#B07D53] text-white font-semibold py-3 rounded-lg transition"
          >
            {isPending ? "Đang đăng ký..." : "Đăng ký"}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6">
          Đã có tài khoản?{" "}
          <Link
            href="/login"
            className="text-[#D7A86E] font-semibold hover:underline"
          >
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
