"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
export default function OrdersAdminPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [user, setUser] = useState({ avatar: "/default-avatar.png" });
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(storedUser));
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/orders?page=1", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      setOrders(data.data || []);
    } catch (error) {
      console.error("❌ Lỗi lấy đơn hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId) => {
    const ok = window.confirm("Xác nhận đơn này đã hoàn thành?");
    if (!ok) return;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:5000/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: "COMPLETED" }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update thất bại");

      // THÔNG BÁO
      if (data.emailSent === true) {
        alert(" Đơn đã hoàn thành.\n📧 Email đã gửi cho khách hàng.");
      } else if (data.emailSent === false && data.order?.userId) {
        alert("⚠ Đơn đã hoàn thành.\nEmail KHÔNG gửi được cho khách hàng.");
      } else {
        alert(" Đơn STAFF đã hoàn thành.");
      }

      await fetchOrders();
      setSelectedOrder(null);
    } catch (error) {
      console.error("❌ Lỗi cập nhật trạng thái:", error);
      alert("Cập nhật trạng thái thất bại");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    router.push("/login");
  };

  const workingOrders = orders.filter(
    (o) => o.status === "PENDING" || o.status === "PAID"
  );
  const completedOrders = orders.filter((o) => o.status === "COMPLETED");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF8F0] text-[#3E2723] text-lg">
        ☕ Đang tải đơn hàng...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#FFF8F0] text-[#3E2723]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#3E2723]/65 backdrop-blur-xl text-white py-4 px-8 flex justify-between items-center border-b border-white/10 shadow-lg">
        <h1 className="text-2xl font-bold tracking-wide">☕ Cafe Manager</h1>

        <nav className="flex gap-6 items-center text-lg">
          <Link href="/homeManage" className="hover:text-[#FFDAB9] transition">
            Trang chủ
          </Link>

          {user ? (
            <div className="relative group flex items-center gap-4">
              <Image
                src={
                  user.avatar && user.avatar !== ""
                    ? user.avatar
                    : "/default-avatar.png"
                }
                alt={user.username || "Avatar"}
                width={40}
                height={40}
                className="rounded-full object-cover border border-white/30"
              />
              <span className="cursor-pointer font-semibold text-[#FFE0B2]">
                {user.username}
              </span>
              {/* Tooltip */}
              <div className="absolute top-full left-0 mt-2 w-max bg-[#3E2723]/80 backdrop-blur-lg text-white text-sm rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2">
                {user.position}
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

      {/* Main content */}
      <main className="flex-1 p-10">
        <h2 className="text-3xl font-bold mb-6 text-center text-[#5D4037]">
          Đơn đang làm
        </h2>
        <CardTable
          orders={workingOrders}
          showComplete
          onView={setSelectedOrder}
          onComplete={updateOrderStatus}
        />

        <h2 className="text-3xl font-bold mt-10 mb-6 text-center text-[#5D4037]">
          Đơn đã hoàn thành
        </h2>
        <CardTable orders={completedOrders} onView={setSelectedOrder} />
      </main>

      {/* Modal chi tiết */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-2xl shadow-lg">
            <h2 className="text-xl font-bold mb-3">
              🧾 Đơn #{selectedOrder.id}
            </h2>
            <p>
              <b>Khách:</b> {selectedOrder.user?.fullname || "Khách lẻ"}
            </p>
            <p>
              <b>Ngày:</b>{" "}
              {new Date(selectedOrder.createdAt).toLocaleDateString("vi-VN")}
            </p>
            <p className="mb-3">
              <b>Tổng:</b> {selectedOrder.total.toLocaleString("vi-VN")} đ
            </p>

            <div className="border rounded p-3 mb-4">
              {selectedOrder.orderItems?.map((item, i) => (
                <div key={i} className="flex justify-between mb-2">
                  <span>
                    {item.product?.name} x {item.quantity}
                  </span>
                  <span>
                    {(item.price * item.quantity).toLocaleString("vi-VN")} đ
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3">
              {selectedOrder.status !== "COMPLETED" && (
                <button
                  onClick={() => updateOrderStatus(selectedOrder.id)}
                  className="bg-green-600 text-white px-4 py-2 rounded"
                >
                  ✔ Hoàn thành
                </button>
              )}
              <button
                onClick={() => setSelectedOrder(null)}
                className="bg-gray-600 text-white px-4 py-2 rounded"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="w-full bg-[#3E2723] text-gray-300 py-6 text-center">
        © 2025 Cafe Manager. All rights reserved.
      </footer>
    </div>
  );
}

/* ================= TABLE =============== */
function CardTable({ orders, showComplete, onView, onComplete }) {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-[#3E2723] text-white">
          <tr>
            <th className="p-3 text-left">Mã</th>
            <th className="p-3 text-left">Khách</th>
            <th className="p-3 text-right">Tổng</th>
            <th className="p-3 text-center">Trạng thái</th>
            <th className="p-3 text-center">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr
              key={o.id}
              className="border-b hover:bg-[#FCEFE6] transition-colors"
            >
              <td className="p-3 font-semibold">#{o.id}</td>
              <td className="p-3">{o.user?.fullname || "Khách lẻ"}</td>
              <td className="p-3 text-right">
                {o.total.toLocaleString("vi-VN")} ₫
              </td>
              <td className="p-3 text-center font-semibold">
                {o.status === "COMPLETED" ? (
                  <span className="text-green-700">Đã hoàn thành</span>
                ) : (
                  <span className="text-yellow-700">Đang làm</span>
                )}
              </td>
              <td className="p-3 text-center space-x-2">
                <button
                  onClick={() => onView(o)}
                  className="bg-[#3E2723] text-white px-3 py-1 rounded hover:bg-[#5D4037] transition"
                >
                  Xem
                </button>
                {showComplete && o.status !== "COMPLETED" && (
                  <button
                    onClick={() => onComplete(o.id)}
                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-500 transition"
                  >
                    Hoàn thành
                  </button>
                )}
              </td>
            </tr>
          ))}
          {orders.length === 0 && (
            <tr>
              <td colSpan="5" className="text-center py-6 italic text-gray-500">
                Không có đơn
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
