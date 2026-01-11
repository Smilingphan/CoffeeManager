import Image from "next/image";
import Link from "next/link";
import React from "react";
import LoginForm from "./components/login-form";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#FFF8F0] text-[#3E2723]">
      {/* Header */}
      <header className="w-full bg-[#3E2723] text-white py-4 px-8 flex justify-between items-center shadow-md">
        <h1 className="text-2xl font-bold">☕ Cafe Manager</h1>
        <nav className="flex gap-6 text-lg">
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
            <span className="text-[#FFD54F] drop-shadow-md">Cafe Manager</span>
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

      <main className="flex-1 p-10 flex flex-wrap justify-center gap-12">
        {[
          {
            icon: "📋",
            title: "Quản lý Order",
            desc: "Theo dõi đơn hàng theo thời gian thực.",
          },
          {
            icon: "👨‍🍳",
            title: "Quản lý Nhân viên",
            desc: "Phân ca, chấm công và hiệu suất.",
          },
          {
            icon: "📊",
            title: "Thống kê Doanh thu",
            desc: "Báo cáo chi tiết theo thời gian.",
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className="
        w-72
        aspect-square
        rounded-full
        bg-white/80
        backdrop-blur-lg
        shadow-[0_15px_40px_rgba(0,0,0,0.15)]
        flex
        flex-col
        items-center
        justify-center
        text-center
        p-8
        hover:-translate-y-3
        hover:shadow-[0_25px_60px_rgba(0,0,0,0.2)]
        transition-all
        duration-300
      "
          >
            <div className="text-4xl mb-4">{item.icon}</div>

            <h3 className="text-lg font-semibold mb-2 text-[#3E2723]">
              {item.title}
            </h3>

            <p className="text-sm text-[#5D4037] leading-relaxed">
              {item.desc}
            </p>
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
