"use client";
import { useState } from "react";
import { FaGoogle, FaFacebook } from "react-icons/fa";
import Link from "next/link";
import React from "react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Email:", email, "Password:", password);
    // Gọi API đăng nhập tại đây
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#FFF8F0] to-[#F3E5D8]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-8 flex flex-col gap-5 border border-gray-200"
      >
        {/* Tiêu đề */}
        <h2 className="text-3xl font-bold text-center text-[#5C4033]">
          Đăng nhập
        </h2>

        {/* Input Email */}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#8B4513] placeholder-gray-500 text-gray-900"
          required
        />

        {/* Input Password */}
        <input
          type="password"
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#8B4513] placeholder-gray-500 text-gray-900"
          required
        />

        {/* Quên mật khẩu */}
        <div className="text-right">
          <Link href="/forgot-password">
            <span className="text-sm text-[#8B4513] hover:underline cursor-pointer">
              Quên mật khẩu?
            </span>
          </Link>
        </div>

        {/* Nút đăng nhập */}
        <button
          type="submit"
          className="w-full bg-[#D7A86E] hover:bg-[#B07D53] text-white font-semibold py-3 rounded-xl shadow-md transition-transform hover:scale-105"
        >
          Đăng nhập
        </button>

        {/* Hoặc đăng nhập bằng */}
        <div className="flex items-center my-2">
          <div className="flex-1 h-px bg-gray-300"></div>
          <span className="px-3 text-gray-500 text-sm">Hoặc</span>
          <div className="flex-1 h-px bg-gray-300"></div>
        </div>

        {/* Nút Google + Facebook */}
        <div className="flex gap-4">
          <button className="flex-1 flex items-center justify-center gap-2 border border-[#A0522D] text-[#A0522D] font-medium rounded-xl py-2 hover:bg-[#A0522D] hover:text-white transition">
            <FaGoogle /> Google
          </button>

          <button className="flex-1 flex items-center justify-center gap-2 border border-[#1877F2] text-[#1877F2] font-medium rounded-xl py-2 hover:bg-[#1877F2] hover:text-white transition">
            <FaFacebook /> Facebook
          </button>
        </div>

        {/* Đăng ký */}
        <p className="text-center text-sm text-gray-700">
          Chưa có tài khoản?{" "}
          <Link href="/register" passHref>
            <span className="font-semibold text-[#8B4513] hover:underline cursor-pointer">
              Đăng ký ngay
            </span>
          </Link>
        </p>

        {/* Điều khoản */}
        <p className="text-xs text-center text-gray-500">
          Bằng việc đăng nhập, bạn đồng ý với{" "}
          <span className="underline cursor-pointer">Điều khoản dịch vụ</span>{" "}
          và{" "}
          <span className="underline cursor-pointer">Chính sách bảo mật</span>.
        </p>
      </form>
    </div>
  );
}
