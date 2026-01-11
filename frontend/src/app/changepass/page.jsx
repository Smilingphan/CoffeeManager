"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(
        "http://localhost:5000/api/user/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Gửi email thất bại");
      } else {
        setMessage("Nếu email tồn tại, link đặt lại mật khẩu đã được gửi.");
      }
    } catch (err) {
      console.error(err);
      setMessage("Lỗi kết nối server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#FFF8F0] to-[#F3E5D8]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-8 flex flex-col gap-5 border border-gray-200"
      >
        <h2 className="text-3xl font-bold text-center text-[#5C4033]">
          Quên mật khẩu
        </h2>

        <p className="text-sm text-center text-gray-600">
          Nhập email để nhận link đặt lại mật khẩu
        </p>

        <input
          type="email"
          placeholder="Email đăng ký"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
          required
        />

        {message && (
          <p className="text-center text-sm text-[#8B4513]">{message}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#D7A86E] hover:bg-[#B07D53] text-white font-semibold py-3 rounded-xl shadow-md transition-transform hover:scale-105 disabled:opacity-70"
        >
          {loading ? "Đang gửi..." : "Gửi email"}
        </button>

        <p className="text-center text-sm text-gray-700">
          Quay lại{" "}
          <Link href="/login">
            <span className="font-semibold text-[#8B4513] hover:underline cursor-pointer">
              Đăng nhập
            </span>
          </Link>
        </p>
      </form>
    </div>
  );
}
