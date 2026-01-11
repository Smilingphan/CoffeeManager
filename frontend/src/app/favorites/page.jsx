"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaShoppingCart, FaHeart, FaTrash } from "react-icons/fa";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [user, setUser] = useState({ avatar: "/default-avatar.png" });
  const [cartCount, setCartCount] = useState(0);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    const userData = JSON.parse(storedUser);
    setUser(userData);

    const cartKey = `cart_${userData.email}`;
    const favKey = `favorites_${userData.email}`;

    const savedCart = JSON.parse(localStorage.getItem(cartKey)) || [];
    const savedFav = JSON.parse(localStorage.getItem(favKey)) || [];

    setFavorites(savedFav);
    updateCounts(savedCart, savedFav);

    const handleStorageChange = () => {
      const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
      const fav = JSON.parse(localStorage.getItem(favKey)) || [];
      setFavorites(fav);
      updateCounts(cart, fav);
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const updateCounts = (cart, fav) => {
    setCartCount(cart.reduce((sum, i) => sum + (i.quantity || 1), 0));
    setFavoriteCount(fav.length);
  };

  const handleRemove = (id) => {
    const updated = favorites.filter((item) => item.id !== id);
    setFavorites(updated);
    const favKey = `favorites_${user.email}`;
    localStorage.setItem(favKey, JSON.stringify(updated));
    window.dispatchEvent(new Event("storage"));
  };

  const handleAddToCart = (item) => {
    const cartKey = `cart_${user.email}`;
    const favKey = `favorites_${user.email}`;

    // 1️⃣ Thêm vào giỏ
    const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
    const exist = cart.find((i) => i.id === item.id);
    if (exist) {
      exist.quantity = (exist.quantity || 1) + 1;
    } else {
      cart.push({ ...item, quantity: 1 });
    }
    localStorage.setItem(cartKey, JSON.stringify(cart));
    window.dispatchEvent(new Event("cartUpdated"));

    // 2️⃣ Tự động xóa khỏi favorite
    const updatedFav = favorites.filter((i) => i.id !== item.id);
    setFavorites(updatedFav);
    localStorage.setItem(favKey, JSON.stringify(updatedFav));
    window.dispatchEvent(new Event("storage"));

    alert("Đã thêm vào giỏ hàng và xóa khỏi yêu thích!");
  };
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    router.push("/login");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#EDE0D4] text-[#3E2723] flex flex-col">
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-[#3E2723]/80 backdrop-blur-md border-b border-white/10 px-8 py-4 flex justify-between items-center shadow">
        <h1 className="text-[20px] font-semibold tracking-tight text-white">
          ☕ SmilingCoffee
        </h1>

        <nav className="flex items-center gap-6 text-[14.5px] font-medium text-white">
          <Link href="/home" className="hover:text-[#FFD54F]">
            Trang chủ
          </Link>

          <Link href="/cart" className="relative">
            <FaShoppingCart size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-yellow-500 text-xs px-1.5 rounded-full">
                {cartCount}
              </span>
            )}
          </Link>

          <Link href="/favorites" className="relative">
            <FaHeart size={18} />
            {favoriteCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-pink-500 text-xs px-1.5 rounded-full">
                {favoriteCount}
              </span>
            )}
          </Link>

          <div className="w-9 h-9 rounded-full overflow-hidden border border-white/30">
            <img
              src={user.avatar || "/default-avatar.png"}
              alt="avatar"
              className="w-full h-full object-contain"
            />
          </div>
        </nav>
      </header>

      <main className="flex-1 p-8">
        <h2 className="text-3xl font-bold mb-6 text-[#5D4037] flex items-center gap-3">
          <FaHeart /> Danh sách yêu thích
        </h2>

        {favorites.length === 0 ? (
          <div className="text-center mt-20 flex flex-col items-center justify-center gap-4 flex-1">
            <FaHeart size={60} className="text-[#FF8A80]" />
            <p className="text-xl font-medium">Bạn chưa có sản phẩm nào.</p>
            <button
              onClick={() => router.push("/products")}
              className="mt-4 px-6 py-2 bg-[#B07D53] hover:bg-[#8D6E63] text-white rounded-lg font-medium transition"
            >
              Xem sản phẩm
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((item) => (
              <div
                key={item.id}
                className="flex flex-col bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-all"
              >
                <div className="relative w-full h-52 bg-gray-100 flex items-center justify-center">
                  <img
                    src={item.imageUrl || "/default-product.png"}
                    alt={item.name}
                    className="object-contain max-h-full max-w-full p-4"
                  />
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-semibold text-lg line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-sm text-[#6D4C41] mt-1">
                    {Number(item.price).toLocaleString("vi-VN")}₫
                  </p>

                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="flex-1 px-4 py-2 bg-[#B07D53] hover:bg-[#8D6E63] text-white rounded-lg font-medium transition"
                    >
                      Thêm vào giỏ
                    </button>
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="px-3 py-2 bg-[#F8BBD0] text-[#3E2723] rounded-lg hover:bg-[#F48FB1] transition flex items-center gap-1"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
