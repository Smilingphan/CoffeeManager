"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      try {
        const res = await fetch(`http://localhost:5000/products/${id}`);
        if (!res.ok) {
          setProduct(null);
          return;
        }

        const data = await res.json();

        if (!data || !data.id) {
          setProduct(null);
          return;
        }

        setProduct({
          ...data,
          imageUrl: data.imageUrl
            ? data.imageUrl.startsWith("http")
              ? data.imageUrl
              : `http://localhost:5000${data.imageUrl}`
            : "/default-product.png",
        });
      } catch (err) {
        console.error("Lỗi load sản phẩm:", err);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      alert("⚠️ Vui lòng đăng nhập để thêm vào giỏ hàng!");
      return;
    }

    const cartKey = `cart_${user.email}`;
    const savedCart = JSON.parse(localStorage.getItem(cartKey)) || [];

    const existing = savedCart.find((item) => item.id === product.id);
    const updated = existing
      ? savedCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [...savedCart, { ...product, quantity: 1 }];

    localStorage.setItem(cartKey, JSON.stringify(updated));
    window.dispatchEvent(new Event("cartUpdated"));
    alert("🛒 Đã thêm vào giỏ hàng!");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg">Đang tải sản phẩm...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-xl font-semibold">❌ Không tìm thấy sản phẩm</p>
        <button
          onClick={() => router.push("/home")}
          className="px-4 py-2 bg-[#3E2723] text-white rounded"
        >
          Quay lại trang chủ
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF8F0] p-8">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* IMAGE */}
        <div className="w-full aspect-[4/5] relative rounded-lg overflow-hidden">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-contain"
            priority
            unoptimized // tránh lỗi localhost
          />
        </div>

        {/* INFO */}
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold text-[#3E2723]">{product.name}</h1>

          <p className="text-sm text-gray-500">
            Loại: {product.type || "Không xác định"}
          </p>

          <p className="text-lg text-gray-700">
            {product.description || "Không có mô tả."}
          </p>

          <p className="text-2xl font-semibold text-[#D84315]">
            {Number(product.price).toLocaleString("vi-VN")} ₫
          </p>

          <button
            onClick={handleAddToCart}
            className="mt-4 px-6 py-3 bg-[#3E2723] text-white rounded-lg hover:opacity-90 transition"
          >
            🛒 Thêm vào giỏ hàng
          </button>
        </div>
      </div>
    </div>
  );
}
