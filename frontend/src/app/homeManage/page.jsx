"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function HomeManager() {
  const [user, setUser] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [summary, setSummary] = useState(null);
  const router = useRouter();

  // Kiểm tra user và tải dữ liệu
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(storedUser));
    fetchRevenueData();
    fetchSummary();
  }, []);

  // Lấy dữ liệu doanh thu theo ngày
  const fetchRevenueData = async () => {
    try {
      const res = await fetch(
        "http://localhost:5000/orders/stats/revenue/daily"
      );
      const json = await res.json();
      const formatted = (json.data || []).map((item) => ({
        name: item.date,
        value: Number(item.revenue),
      }));
      setChartData(formatted);
    } catch (error) {
      console.error("Lỗi tải dữ liệu biểu đồ:", error);
    }
  };

  // Lấy thống kê doanh thu ngày hôm nay
  const fetchSummary = async () => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const res = await fetch(
        `http://localhost:5000/orders/stats/revenue/summary?date=${today}`
      );
      const json = await res.json();
      setSummary(json);
    } catch (error) {
      console.error("Lỗi thống kê ngày:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  const allCards = [
    {
      icon: "📋",
      title: "Quản lý Order",
      desc: "Theo dõi đơn hàng theo thời gian thực, giảm nhầm lẫn và tăng hiệu suất.",
      href: "/ManageOrder",
    },
    {
      icon: "👨‍🍳",
      title: "Quản lý Nhân viên",
      desc: "Phân ca, chấm công và quản lý hiệu suất làm việc của nhân viên.",
      href: "/totalsCusAd",
    },
    {
      icon: "🍽️",
      title: "Quản lý món ăn",
      desc: "Thêm / sửa / xóa món và điều chỉnh giá.",
      href: "/products",
    },
    {
      icon: "🗂️",
      title: "Phân công công việc",
      desc: "Phân công nhiệm vụ cho nhân viên và theo dõi tiến độ hoàn thành.",
      href: "/assignment",
    },
    {
      icon: "📊",
      title: "Doanh thu theo tháng",
      desc: "Doanh thu của quán theo tháng",
      href: "/revenue",
    },
    {
      icon: "📈",
      title: "Order",
      desc: "Order của khách hàng",
      href: "/orderMn",
    },
  ];

  // Lọc card "Quản lý Nhân viên" nếu user không phải quản lý
  const cards = allCards.filter((c) => {
    if (c.title === "Quản lý Nhân viên") {
      return user?.position === "Quản_Lý";
    }
    return true;
  });

  const COLORS = ["#6D4C41", "#D7A86E", "#A1887F", "#8D6E63", "#BCAAA4"];

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#FFF8F0] text-[#3E2723]">
      {/* Header */}
      <header className="w-full sticky top-0 z-50 bg-[#3E2723]/65 backdrop-blur-xl text-white py-4 px-8 flex justify-between items-center border-b border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.25)]">
        <h1 className="text-2xl font-bold tracking-wide">☕ Cafe Manager</h1>
        <nav className="flex gap-6 text-lg items-center">
          <Link href="/homeManage" className="hover:text-[#FFDAB9] transition">
            Trang chủ
          </Link>
          <Link href="/contact" className="hover:text-[#FFDAB9] transition">
            Liên hệ
          </Link>
          {user ? (
            <div className="relative group flex items-center gap-4">
              <span className="cursor-pointer font-semibold text-[#FFE0B2]">
                {user.username}
              </span>
              <div className="absolute top-full left-0 mt-2 w-max bg-[#3E2723]/80 backdrop-blur-lg text-white text-sm rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="px-4 py-2">{user.position}</div>
              </div>
              <button
                onClick={handleLogout}
                className="bg-[#D7A86E]/80 backdrop-blur-md px-4 py-2 rounded-full hover:bg-[#E0B77F] transition shadow-md"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link href="/login" className="hover:text-[#FFDAB9] transition">
              Đăng nhập
            </Link>
          )}
        </nav>
      </header>

      {/* Biểu đồ doanh thu */}
      <section className="w-full px-8 py-10 flex flex-col items-center">
        <h2 className="text-3xl font-bold mb-6">Doanh thu của quán</h2>
        <div className="w-full h-[350px] max-w-3xl bg-white shadow-lg rounded-xl p-6">
          {chartData.length === 0 ? (
            <p className="text-center text-gray-500">
              Không có dữ liệu để hiển thị
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) =>
                    new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(value)
                  }
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {summary && (
          <div className="mt-6 bg-white px-6 py-4 rounded-xl shadow-md max-w-lg w-full text-center">
            <h3 className="text-xl font-semibold mb-3">
              📅 Thống kê ngày {summary.date}
            </h3>
            <p className="text-lg">
              💰 <b>Doanh thu:</b> {summary.revenue.toLocaleString("vi-VN")} đ
            </p>
            <p className="text-lg mt-1">
              📈 <b>Tiền lãi:</b> {summary.profit.toLocaleString("vi-VN")} đ
            </p>
          </div>
        )}
      </section>

      {/* Nội dung chính – Bong bóng */}
      <main className="flex-1 p-10 flex flex-wrap justify-center gap-12">
        {cards.map((item, idx) => (
          <Link key={idx} href={item.href} className="group">
            <div className="w-72 aspect-square rounded-full bg-white/80 backdrop-blur-lg shadow-[0_15px_40px_rgba(0,0,0,0.15)] flex flex-col items-center justify-center text-center p-8 cursor-pointer transition-all duration-300 hover:-translate-y-3 hover:shadow-[0_30px_70px_rgba(0,0,0,0.25)]">
              <div className="text-4xl mb-4">{item.icon}</div>
              <h3 className="text-lg font-semibold mb-2 text-[#3E2723]">
                {item.title}
              </h3>
              <p className="text-sm text-[#5D4037] leading-relaxed px-2">
                {item.desc}
              </p>
            </div>
          </Link>
        ))}
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#3E2723] text-gray-300 py-6 text-center">
        <p>© 2025 Cafe Manager. All rights reserved.</p>
      </footer>
    </div>
  );
}
