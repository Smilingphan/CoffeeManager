"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export default function StaffOrderPage() {
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  /* ================= AUTH + LOAD ================= */
  useEffect(() => {
    const raw = localStorage.getItem("user");
    if (!raw) {
      router.replace("/login");
      return;
    }

    const user = JSON.parse(raw);
    const role = user.role?.toUpperCase();

    if (!["STAFF", "ADMIN"].includes(role)) {
      router.replace("/home");
      return;
    }

    // mỗi lần vào trang → cart trống (chuẩn POS)
    setCart([]);
    fetchProducts();
  }, [router]);

  const fetchProducts = async () => {
    try {
      const res = await fetch("http://localhost:5000/products");
      const data = await res.json();

      const list = (data.products || []).map((p) => ({
        id: p.id,
        name: p.name,
        price: Number(p.price),
        imageUrl: p.imageUrl
          ? p.imageUrl.startsWith("http")
            ? p.imageUrl
            : `http://localhost:5000${p.imageUrl}`
          : "/default-product.png",
      }));

      setProducts(list);
    } catch (err) {
      console.error("Load products error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= FILTER + SORT ================= */
  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (search.trim()) {
      list = list.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name));

    return list;
  }, [products, search, sort]);

  /* ================= CART ================= */
  const addToCart = (product) => {
    setCart((prev) => {
      const exist = prev.find((i) => i.id === product.id);
      if (exist) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  /* ================= CHECKOUT ================= */
  const goCheckout = () => {
    if (cart.length === 0) {
      alert("Chưa có sản phẩm");
      return;
    }

    // lưu cart cho trang checkout
    localStorage.setItem("checkoutCart", JSON.stringify(cart));

    // ✅ RESET GIỎ HÀNG
    setCart([]);
    setSearch("");
    setSort("default");

    router.push("/checkout");
  };

  if (loading) return <p className="p-6">Đang tải...</p>;

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-[#FFF8F0] text-[#3E2723]">
      <header className="bg-[#3E2723] text-white px-6 py-4 font-bold text-lg">
        ☕ Staff Order
      </header>

      <div className="grid grid-cols-3 gap-6 p-6">
        {/* PRODUCTS */}
        <div className="col-span-2">
          <div className="flex gap-3 mb-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 Tìm món..."
              className="flex-1 px-4 py-2 rounded-full border"
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3 py-2 rounded-full border"
            >
              <option value="default">Mặc định</option>
              <option value="price-asc">Giá ↑</option>
              <option value="price-desc">Giá ↓</option>
              <option value="name-asc">Tên A–Z</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {filteredProducts.map((p) => (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                className="bg-white rounded-xl border p-3 hover:bg-[#FCEFE6]"
              >
                <img src={p.imageUrl} className="h-28 mx-auto object-contain" />
                <p className="mt-2 font-semibold">{p.name}</p>
                <p>{p.price.toLocaleString("vi-VN")} ₫</p>
              </button>
            ))}
          </div>
        </div>

        {/* CART */}
        <div className="bg-white rounded-xl p-4 border">
          <h3 className="font-bold mb-3">Đơn hàng</h3>

          {cart.length === 0 && (
            <p className="text-gray-500 italic">Chưa có sản phẩm</p>
          )}

          {cart.map((i) => (
            <div key={i.id} className="flex justify-between mb-2">
              <span>
                {i.name} × {i.quantity}
              </span>
              <span>{(i.price * i.quantity).toLocaleString("vi-VN")} ₫</span>
            </div>
          ))}

          <hr className="my-3" />
          <b>Tổng: {total.toLocaleString("vi-VN")} ₫</b>

          <button
            onClick={goCheckout}
            className="mt-4 w-full bg-green-600 text-white py-2 rounded font-semibold"
          >
            Thanh toán
          </button>
        </div>
      </div>
    </div>
  );
}
