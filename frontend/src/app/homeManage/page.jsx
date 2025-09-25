"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function HomeManager() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user"); // Xóa user khỏi localStorage
    router.push("/login"); // Quay lại trang login
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#FFF8F0] text-[#3E2723]">
      {/* Header */}
      <header className="w-full bg-[#3E2723] text-white py-4 px-8 flex justify-between items-center shadow-md">
        <h1 className="text-2xl font-bold">☕ Cafe Manager</h1>
        <nav className="flex gap-6 text-lg items-center">
          <Link href="/homeManage" className="hover:text-[#D4A373] transition">
            Trang chủ
          </Link>
          <Link href="/menu" className="hover:text-[#D4A373] transition">
            Thực đơn
          </Link>
          <Link href="/booking" className="hover:text-[#D4A373] transition">
            Đặt bàn
          </Link>
          <Link href="/contact" className="hover:text-[#D4A373] transition">
            Liên hệ
          </Link>

          {/* Nếu có user thì hiện nút đăng xuất */}
          {user ? (
            <button
              onClick={handleLogout}
              className="bg-[#D7A86E] px-4 py-2 rounded-lg hover:bg-[#B07D53] transition"
            >
              Đăng xuất
            </button>
          ) : (
            <Link href="/login" className="hover:text-[#D4A373] transition">
              Đăng nhập
            </Link>
          )}
        </nav>
      </header>

      {/* Banner */}
      <section className="relative w-full h-[450px] overflow-hidden">
        <Image
          src="/cafe-banner.png"
          alt="Cafe Banner"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[#3E2723]/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-[#FFF8F0] px-6">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4 drop-shadow-xl tracking-wide">
            Chào mừng đến{" "}
            <span className="text-[#FFD54F] drop-shadow-md">Cafe Manager</span>
          </h2>
          <p className="text-lg md:text-xl max-w-2xl drop-shadow-md leading-relaxed">
            Hệ thống quản lý quán cafe hiện đại – dễ dàng quản lý order, nhân
            viên và khách hàng.
          </p>
        </div>
      </section>

      {/* Nội dung chính */}
      <main className="flex-1 p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            icon: "📋",
            title: "Quản lý Order",
            desc: "Theo dõi đơn hàng theo thời gian thực, giảm nhầm lẫn và tăng hiệu suất.",
          },
          {
            icon: "👨‍🍳",
            title: "Quản lý Nhân viên",
            desc: "Phân ca, chấm công và quản lý hiệu suất làm việc của nhân viên.",
          },
          {
            icon: "📊",
            title: "Thống kê Doanh thu",
            desc: "Xem báo cáo chi tiết theo ngày, tuần, tháng giúp tối ưu kinh doanh.",
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className="p-6 bg-white shadow-lg rounded-xl hover:shadow-2xl hover:scale-105 transition-transform"
          >
            <div className="text-3xl mb-3">{item.icon}</div>
            <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
            <p className="text-[#5D4037]">{item.desc}</p>
          </div>
        ))}
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#3E2723] text-gray-300 py-6 text-center">
        <p>© 2025 Cafe Manager. All rights reserved.</p>
      </footer>
    </div>
  );
}
