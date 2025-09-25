"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user"); // Xoá user
    setUser(null);
    router.push("/login"); // Chuyển về login
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#FFF8F0] text-[#3E2723]">
      {/* Header */}
      <header className="w-full bg-[#3E2723] text-white py-4 px-8 flex justify-between items-center shadow-md">
        <h1 className="text-2xl font-bold">☕ Cafe Manager</h1>
        <nav className="flex items-center gap-6 text-lg">
          <a href="#" className="hover:text-[#D4A373] transition">
            Trang chủ
          </a>
          <a href="#" className="hover:text-[#D4A373] transition">
            Thực đơn
          </a>
          <a href="#" className="hover:text-[#D4A373] transition">
            Đặt bàn
          </a>
          <a href="#" className="hover:text-[#D4A373] transition">
            Liên hệ
          </a>

          {/* Nếu có user -> hiện avatar + menu, ngược lại hiện Đăng nhập */}
          {user ? (
            <div className="relative group">
              <Image
                src={user.avatar || "/default-avatar.png"}
                alt=""
                width={40}
                height={40}
                className="rounded-full cursor-pointer border-2 border-white object-cover"
              />

              {/* Dropdown */}
              <div className="absolute right-0 mt-2 w-40 bg-white text-[#3E2723] rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-50">
                <button
                  onClick={() => router.push("/profile")}
                  className="block w-full text-left px-4 py-2 hover:bg-[#F3E5AB]"
                >
                  Hồ sơ
                </button>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 hover:bg-[#F3E5AB]"
                >
                  Đăng xuất
                </button>
              </div>
            </div>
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
        {/* Overlay */}
        <div className="absolute inset-0 bg-[#3E2723]/60" />

        {/* Text trên banner */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-[#FFF8F0] px-6">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4 drop-shadow-xl tracking-wide">
            Chào mừng đến{" "}
            <span className="text-[#FFD54F] drop-shadow-md">
              Smiling Coffee
            </span>
          </h2>
          <p className="text-lg md:text-xl max-w-2xl drop-shadow-md leading-relaxed">
            Hệ thống quản lý quán cafe hiện đại – dễ dàng quản lý order, nhân
            viên và khách hàng.
          </p>
          <Link href="/login" passHref>
            <button className="mt-6 bg-gradient-to-r from-[#D7A86E] to-[#B07D53] hover:from-[#E0B77F] hover:to-[#C18C64] text-white font-semibold px-8 py-3 rounded-full shadow-lg transition-transform transform hover:scale-105">
              Bắt đầu ngay
            </button>
          </Link>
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
