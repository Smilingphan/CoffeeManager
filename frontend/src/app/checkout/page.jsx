"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [loading, setLoading] = useState(false);

  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    const userRaw = localStorage.getItem("user");
    if (!userRaw) {
      router.replace("/login");
      return;
    }

    const parsedUser = JSON.parse(userRaw);
    setUser(parsedUser);

    const singleRaw = localStorage.getItem("checkoutSingle");
    const cartRaw = localStorage.getItem("checkoutCart");

    let loadedItems = [];

    if (singleRaw) {
      loadedItems = [JSON.parse(singleRaw)];
    } else if (cartRaw) {
      const cart = JSON.parse(cartRaw);
      loadedItems = cart.map((i) => ({
        id: i.id,
        name: i.name,
        imageUrl: i.imageUrl,
        price: Number(i.price),
        quantity: Number(i.quantity),
      }));
    }

    if (!loadedItems.length) {
      router.replace("/home");
      return;
    }

    setItems(loadedItems);

    return () => {
      localStorage.removeItem("checkoutSingle");
    };
  }, [router]);

  /* ================= TOTAL ================= */
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const finalTotal = Math.max(total - discountAmount, 0);

  /* ================= PROMO ================= */
  const applyPromo = async () => {
    if (!promoCode) return alert("Nhập mã khuyến mãi");

    const res = await fetch("http://localhost:5000/promocodes/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: promoCode, total }),
    });

    const data = await res.json();
    if (!res.ok) return alert(data.message || "Mã không hợp lệ");

    setAppliedPromo(data.code);
    setDiscountAmount(data.discountAmount);
  };

  /* ================= REDIRECT ================= */
  const redirectAfterPayment = () => {
    if (!user) return;

    const to =
      user.role === "STAFF" || user.role === "ADMIN" ? "/orderMn" : "/home";

    router.replace(to);
  };

  /* ================= COD PAYMENT ================= */
  const handlePayment = async () => {
    if (!user || !items.length) return;
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          items: items.map((i) => ({
            productId: i.id,
            quantity: i.quantity,
            price: i.price,
          })),
          paymentMethod,
          paymentStatus: "PENDING",
          promoCode: appliedPromo,
          discountAmount,
          totalAmount: finalTotal,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        alert("Thanh toán thất bại");
        return;
      }

      localStorage.removeItem("checkoutCart");
      localStorage.removeItem("checkoutSingle");

      redirectAfterPayment();
    } catch (err) {
      alert("Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  /* ================= VNPAY ================= */
  const handleVNPay = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/pay/vnpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          items,
          amount: finalTotal,
          promoCode: appliedPromo,
          discountAmount,
        }),
      });

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } finally {
      setLoading(false);
    }
  };

  if (!items.length || !user) return null;

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col">
      <header className="bg-[#6D4C41] text-white px-6 py-4 text-2xl font-bold">
        Xác nhận đơn hàng
      </header>

      <main className="flex-1 px-6 py-5 space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white p-4 rounded-xl shadow flex gap-4"
          >
            <img
              src={item.imageUrl}
              className="w-24 h-24 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h4 className="font-semibold">{item.name}</h4>
              <p className="text-sm">SL: {item.quantity}</p>
              <p className="font-bold mt-1">
                {(item.price * item.quantity).toLocaleString("vi-VN")}₫
              </p>
            </div>
          </div>
        ))}

        {/* PROMO */}
        <div className="bg-white p-5 rounded-xl shadow space-y-2">
          <h3 className="font-semibold">Mã khuyến mãi</h3>
          <div className="flex gap-2">
            <input
              value={promoCode}
              disabled={!!appliedPromo}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              className="flex-1 border rounded-lg p-3"
              placeholder="SALE10"
            />
            <button
              disabled={!!appliedPromo}
              onClick={applyPromo}
              className="bg-emerald-600 text-white px-4 rounded-lg"
            >
              Áp dụng
            </button>
          </div>
          {discountAmount > 0 && (
            <p className="text-emerald-700">
              Giảm: -{discountAmount.toLocaleString("vi-VN")}₫
            </p>
          )}
        </div>

        {/* PAYMENT */}
        <div className="bg-white p-5 rounded-xl shadow space-y-3">
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full border rounded-lg p-3"
          >
            <option value="CASH">Thanh toán khi nhận hàng</option>
            <option value="BANK_TRANSFER">Thanh toán VNPAY</option>
          </select>

          {paymentMethod === "BANK_TRANSFER" && (
            <button
              onClick={handleVNPay}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold"
            >
              Thanh toán VNPAY
            </button>
          )}
        </div>
      </main>

      {paymentMethod !== "BANK_TRANSFER" && (
        <footer className="bg-white border-t px-6 py-4 flex justify-between items-center">
          <div className="text-xl font-bold text-emerald-600">
            Tổng: {finalTotal.toLocaleString("vi-VN")}₫
          </div>
          <button
            onClick={handlePayment}
            disabled={loading}
            className="bg-[#8D6E63] text-white px-6 py-3 rounded-lg font-semibold"
          >
            Thanh toán
          </button>
        </footer>
      )}
    </div>
  );
}
