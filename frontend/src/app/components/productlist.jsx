"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  // 🔹 Load products + cart + favorites
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:5000/products");
        const data = await res.json();
        if (data.products) {
          const processed = data.products.map((p) => ({
            ...p,
            imageUrl: p.imageUrl
              ? p.imageUrl.startsWith("http")
                ? p.imageUrl
                : `http://localhost:5000${p.imageUrl}`
              : "/default-product.png",
          }));
          setProducts(processed);
        }
      } catch (err) {
        console.error("❌ Lỗi tải sản phẩm:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      const cartKey = `cart_${user.email}`;
      const favKey = `favorites_${user.email}`;
      setCart(JSON.parse(localStorage.getItem(cartKey)) || []);
      setFavorites(JSON.parse(localStorage.getItem(favKey)) || []);
    }
  }, []);

  // 🔹 Filter + Search + Sort
  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (search.trim()) {
      list = list.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "name-asc":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    return list;
  }, [products, search, sort]);

  // 🔹 Cart, Favorite, Order handlers
  const handleAddToCart = (product) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return alert("⚠️ Vui lòng đăng nhập để thêm vào giỏ hàng!");

    const cartKey = `cart_${user.email}`;
    const savedCart = JSON.parse(localStorage.getItem(cartKey)) || [];

    const updatedCart = savedCart.some((p) => p.id === product.id)
      ? savedCart.map((p) =>
          p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
        )
      : [...savedCart, { ...product, quantity: 1 }];

    localStorage.setItem(cartKey, JSON.stringify(updatedCart));
    setCart(updatedCart);
    window.dispatchEvent(new Event("cartUpdated"));
    alert("🛒 Đã thêm vào giỏ hàng!");
  };

  const handleAddToFavorite = (product) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return alert("⚠️ Vui lòng đăng nhập để thêm vào yêu thích!");

    const favKey = `favorites_${user.email}`;
    const savedFav = JSON.parse(localStorage.getItem(favKey)) || [];

    if (savedFav.some((p) => p.id === product.id)) {
      return alert("❤️ Sản phẩm đã có trong mục yêu thích!");
    }

    const updatedFav = [...savedFav, product];
    localStorage.setItem(favKey, JSON.stringify(updatedFav));
    setFavorites(updatedFav);
    window.dispatchEvent(new Event("favoritesUpdated"));
    alert("💖 Đã thêm vào mục yêu thích!");
  };

  const handleOrderNow = (product) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return alert("⚠️ Vui lòng đăng nhập để đặt hàng!");

    localStorage.setItem(
      "checkoutSingle",
      JSON.stringify({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        imageUrl: product.imageUrl,
      })
    );
    localStorage.removeItem("checkoutCart");
    window.location.href = "/checkout";
  };

  if (loading)
    return <p className="text-center text-[#5D4037]">⏳ Đang tải menu...</p>;

  return (
    <div className="px-6 py-4">
      {/* Search + Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="🔍 Tìm món ăn..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-1/2 px-4 py-2 rounded-full border border-black/10 focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="w-full md:w-1/4 px-4 py-2 rounded-full border border-black/10 bg-white"
        >
          <option value="default">Mặc định</option>
          <option value="price-asc">💰 Giá tăng dần</option>
          <option value="price-desc">💰 Giá giảm dần</option>
          <option value="name-asc">Tên A → Z</option>
        </select>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="bg-white/90 rounded-2xl border border-black/5 shadow-sm hover:shadow-md transition overflow-hidden"
          >
            <Link href={`/products/${product.id}`}>
              <div className="cursor-pointer">
                <div className="w-full aspect-[4/5] bg-[#FFF8F0] flex items-center justify-center">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain p-4"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-[15px] font-semibold text-[#3E2723] line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-[13px] text-[#5D4037] line-clamp-2 mt-1">
                    {product.description || "Không có mô tả."}
                  </p>
                  <p className="mt-2 text-[15px] font-mono font-semibold text-[#B07D53]">
                    {Number(product.price).toLocaleString("vi-VN")} ₫
                  </p>
                </div>
              </div>
            </Link>

            {/* Action Buttons */}
            <div className="px-4 pb-4 flex gap-2">
              <button
                onClick={() => handleAddToCart(product)}
                className="flex-1 py-1.5 text-[12.5px] rounded-full bg-[#FFD54F]/90 hover:bg-[#FFD54F]"
              >
                🛒
              </button>
              <button
                onClick={() => handleAddToFavorite(product)}
                className="flex-1 py-1.5 text-[12.5px] rounded-full bg-[#F8BBD0]/90 hover:bg-[#F48FB1]"
              >
                ❤️
              </button>
              <button
                onClick={() => handleOrderNow(product)}
                className="flex-1 py-1.5 text-[12.5px] rounded-full bg-[#8D6E63]/90 text-white hover:bg-[#6D4C41]"
              >
                Đặt
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <p className="text-center text-gray-500 mt-10 italic">
          Không tìm thấy món phù hợp.
        </p>
      )}
    </div>
  );
}
