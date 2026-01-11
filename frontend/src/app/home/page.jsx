"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaShoppingCart, FaHeart } from "react-icons/fa";
import ProductList from "../components/productlist";

export default function Home() {
  const [user, setUser] = useState({ avatar: "/default-avatar.png" });
  const [cartCount, setCartCount] = useState(0);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const router = useRouter();

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    router.push("/login");
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    const userData = JSON.parse(storedUser);
    setUser(userData);

    const updateCounts = () => {
      const cartKey = `cart_${userData.email}`;
      const favKey = `favorites_${userData.email}`;

      const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
      const fav = JSON.parse(localStorage.getItem(favKey)) || [];

      setCartCount(cart.reduce((s, i) => s + (i.quantity || 1), 0));
      setFavoriteCount(fav.length);
    };

    updateCounts();

    window.addEventListener("cartUpdated", updateCounts);
    window.addEventListener("storage", updateCounts);

    return () => {
      window.removeEventListener("cartUpdated", updateCounts);
      window.removeEventListener("storage", updateCounts);
    };
  }, []);

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-[#EDE0D4] text-[#3E2723]">
      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-50 bg-[#3E2723]/80 backdrop-blur-md border-b border-white/10 px-8 py-4 flex justify-between items-center shadow">
        <h1 className="text-[20px] font-semibold tracking-tight text-white">
          ☕ SmilingCoffee
        </h1>

        <nav className="flex items-center gap-6 text-[14.5px] font-medium text-white">
          <Link href="/home" className="hover:text-[#FFD54F] transition">
            Trang chủ
          </Link>

          <Link
            href="/cart"
            className="relative hover:text-[#FFD54F] transition"
          >
            <FaShoppingCart size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-yellow-500 text-xs px-1.5 rounded-full">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href="/favorites"
            className="relative hover:text-[#FF8A80] transition"
          >
            <FaHeart size={18} />
            {favoriteCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-pink-500 text-xs px-1.5 rounded-full">
                {favoriteCount}
              </span>
            )}
          </Link>

          {/* Avatar + Logout */}
          <div className="flex items-center gap-2">
            <Image
              src={
                user.avatar && user.avatar !== ""
                  ? user.avatar
                  : "/default-avatar.png"
              }
              alt={user.name || "Avatar"}
              width={40}
              height={40}
              className="rounded-full object-cover border border-white/30"
            />
            <button
              onClick={handleLogout}
              className="px-3 py-1 bg-[#F8BBD0] text-[#3E2723] rounded-lg hover:bg-[#F48FB1] transition font-medium"
            >
              Đăng xuất
            </button>
          </div>
        </nav>
      </header>

      {/* ===== MAIN ===== */}
      <main className="flex-1 px-8 py-10">
        <h2 className="text-3xl font-bold mb-6 text-[#5D4037] text-center">
          ☕ Best Seller
        </h2>

        <div className="max-w-6xl mx-auto">
          <ProductList />
        </div>
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="bg-[#3E2723]/90 backdrop-blur-sm text-gray-300 py-6 text-center text-sm">
        © 2025 SmilingCoffee. All rights reserved.
      </footer>
    </div>
  );
}
