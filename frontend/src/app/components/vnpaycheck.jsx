"use client";
import React from "react";

export default function VNPAYButton({
  userId,
  items,
  total,
  loading,
  setLoading,
}) {
  const handleVNPay = async () => {
    if (!userId || !items?.length) {
      alert("Thiếu thông tin đơn hàng hoặc người dùng chưa đăng nhập");
      return;
    }

    if (
      !confirm(
        `Bạn sẽ thanh toán ${total.toLocaleString(
          "vi-VN"
        )}₫ bằng VNPAY. Tiếp tục?`
      )
    )
      return;

    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/pay/vnpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, items, amount: total }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url; // Chuyển hướng sang VNPAY
      } else {
        alert("❌ Lỗi khi tạo thanh toán VNPAY");
      }
    } catch (err) {
      console.error("❌ Lỗi thanh toán VNPAY:", err);
      alert("❌ Có lỗi xảy ra khi thanh toán VNPAY");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleVNPay}
      disabled={loading}
      className={`bg-[#2196F3] text-white px-4 py-2 rounded-lg hover:bg-[#1976D2] transition 
                  ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {loading ? "Đang chuyển hướng..." : "Thanh toán bằng VNPAY"}
    </button>
  );
}
