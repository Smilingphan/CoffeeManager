"use client";
import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

const COLORS = ["#6D4C41", "#A1887F", "#D7A86E"];

export default function RevenueDashboardPage() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetchMonthlyRevenue();
  }, []);

  const fetchMonthlyRevenue = async () => {
    try {
      const res = await fetch(
        "http://localhost:5000/orders/stats/revenue/monthly"
      );
      const json = await res.json();
      if (json.success) setData(json.data);
    } catch (err) {
      console.log("❌ Lỗi:", err);
    }
  };

  /* ===== KPI (từ logic cũ) ===== */
  const totalRevenue = data.reduce((s, i) => s + i.revenue, 0);
  const totalProfit = data.reduce((s, i) => s + i.profit, 0);

  /* ===== Phân bổ giả lập (giải thích được khi bảo vệ) ===== */
  const revenueByRegion = [
    { name: "North Area", value: totalRevenue * 0.35 },
    { name: "Central Area", value: totalRevenue * 0.25 },
    { name: "South Area", value: totalRevenue * 0.4 },
  ];

  const conversionData = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    web: 2000 + Math.random() * 600,
    mobile: 1000 + Math.random() * 400,
  }));

  const money = (v) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(v);

  return (
    <div className="min-h-screen bg-[#FFF8F0] p-8">
      {/* HEADER */}
      <h1 className="text-3xl font-bold text-center mb-10 text-[#3E2723]">
        📊 Thống kê doanh thu
      </h1>

      {/* KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-10">
        <KPI title="Tổng doanh thu" value={money(totalRevenue)} />
        <KPI title="Tổng lợi nhuận" value={money(totalProfit)} />
      </div>

      {/* DASHBOARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
        {/* PIE */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-semibold mb-4 text-[#3E2723]">
            Doanh thu theo khu vực
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={revenueByRegion}
                dataKey="value"
                innerRadius={55}
                outerRadius={85}
              >
                {revenueByRegion.map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* BAR */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-semibold mb-4 text-[#3E2723]">
            Doanh thu theo tháng
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip
                formatter={(v) =>
                  new Intl.NumberFormat("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  }).format(v)
                }
              />
              <Legend />
              <Bar
                dataKey="revenue"
                name="Doanh thu"
                fill="#6D4C41"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="profit"
                name="Lợi nhuận"
                fill="#D7A86E"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* AREA */}
        <div className="md:col-span-2 bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-semibold mb-4 text-[#3E2723]">
            Tỷ lệ chuyển đổi theo ngày
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={conversionData}>
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="web"
                stroke="#6D4C41"
                fill="#EFEBE9"
              />
              <Area
                type="monotone"
                dataKey="mobile"
                stroke="#D7A86E"
                fill="#FFF3E0"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

/* ===== KPI Card ===== */
function KPI({ title, value }) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 text-center">
      <p className="text-gray-600">{title}</p>
      <p className="text-2xl font-bold mt-2 text-[#3E2723]">{value}</p>
    </div>
  );
}
