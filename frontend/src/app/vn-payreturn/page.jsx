"use client";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function VNPayReturnPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const params = Object.fromEntries(searchParams.entries());

    const verifyPayment = async () => {
      try {
        const res = await fetch("http://localhost:5000/pay/vnpay-return", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params),
        });

        const data = await res.json();
        setStatus(data.status);
        // success | failed | invalid | error
      } catch (err) {
        console.error(err);
        setStatus("error");
      }
    };

    verifyPayment();
  }, [searchParams]);

  const config = {
    loading: {
      title: "⏳ Đang xác nhận thanh toán...",
      desc: "Vui lòng chờ trong giây lát",
      color: "text-gray-600",
    },
    success: {
      title: "✅ Thanh toán thành công",
      desc: "Đơn hàng của bạn đã được ghi nhận",
      color: "text-green-600",
    },
    failed: {
      title: "❌ Thanh toán thất bại",
      desc: "Giao dịch không thành công hoặc bị hủy",
      color: "text-red-600",
    },
    invalid: {
      title: "⚠️ Giao dịch không hợp lệ",
      desc: "Chữ ký không hợp lệ",
      color: "text-yellow-600",
    },
    error: {
      title: "❌ Có lỗi xảy ra",
      desc: "Vui lòng liên hệ hỗ trợ",
      color: "text-red-600",
    },
  };

  const current = config[status] || config.error;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
        <h1 className={`text-2xl font-bold ${current.color}`}>
          {current.title}
        </h1>
        <p className="mt-4 text-gray-600">{current.desc}</p>

        {status !== "loading" && (
          <button
            onClick={() => router.push("/home")}
            className="mt-6 bg-[#8D6E63] text-white px-6 py-3 rounded-lg hover:bg-[#6D4C41] transition"
          >
            Về trang chủ
          </button>
        )}
      </div>
    </div>
  );
}
