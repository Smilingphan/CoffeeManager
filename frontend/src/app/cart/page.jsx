"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaTrash, FaShoppingCart, FaHeart } from "react-icons/fa";
import Image from "next/image";

export default function CartPage() {
  const [cart, setCart] = useState([]);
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

    const storedCart = JSON.parse(localStorage.getItem(cartKey)) || [];
    setCart(storedCart);
    setCartCount(storedCart.reduce((s, i) => s + (i.quantity || 1), 0));

    const storedFav = JSON.parse(localStorage.getItem(favKey)) || [];
    setFavoriteCount(storedFav.length);

    const updateCounts = () => {
      const updatedCart = JSON.parse(localStorage.getItem(cartKey)) || [];
      const updatedFav = JSON.parse(localStorage.getItem(favKey)) || [];
      setCart(updatedCart);
      setCartCount(updatedCart.reduce((s, i) => s + (i.quantity || 1), 0));
      setFavoriteCount(updatedFav.length);
    };

    window.addEventListener("cartUpdated", updateCounts);
    return () => window.removeEventListener("cartUpdated", updateCounts);
  }, []);

  const handleRemove = (id) => {
    if (!user) return;
    const cartKey = `cart_${user.email}`;
    const updated = cart.filter((item) => item.id !== id);
    setCart(updated);
    localStorage.setItem(cartKey, JSON.stringify(updated));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const handleOrder = () => {
    if (!user) {
      alert("Vui lòng đăng nhập để đặt hàng!");
      router.push("/login");
      return;
    }
    localStorage.setItem("checkoutCart", JSON.stringify(cart));
    router.push("/checkout");
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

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
              <span className="absolute -top-2 -right-3 bg-red-500 text-xs px-1.5 rounded-full">
                {favoriteCount}
              </span>
            )}
          </Link>

          <div className="w-9 h-9 rounded-full overflow-hidden border border-white/30">
            <Image
              src={user.avatar || "/default-avatar.png"}
              alt="avatar"
              width={36}
              height={36}
              className="object-cover w-full h-full"
              unoptimized // tránh lỗi localhost
            />
          </div>
        </nav>
      </header>

      {/* CART CONTENT */}
      {cart.length === 0 ? (
        <div className="text-center mt-20 flex flex-col items-center justify-center gap-4 flex-1">
          <FaShoppingCart size={60} className="text-[#8D6E63]" />
          <p className="text-xl font-medium">Giỏ hàng của bạn đang trống ☕</p>
          <button
            onClick={() => router.push("/products")}
            className="mt-4 px-6 py-2 bg-[#B07D53] hover:bg-[#8D6E63] text-white rounded-lg font-medium transition"
          >
            Xem sản phẩm
          </button>
        </div>
      ) : (
        <main className="flex-1 p-8">
          <h2 className="text-3xl font-bold mb-6 text-[#5D4037] flex items-center gap-3">
            <FaShoppingCart /> Giỏ hàng của bạn
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex flex-col bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-all"
              >
                <div className="relative w-full h-52 bg-gray-100 flex items-center justify-center">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    width={300}
                    height={200}
                    className="object-contain max-h-full max-w-full p-4"
                    unoptimized // tránh lỗi localhost
                  />
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-semibold text-lg line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-sm text-[#6D4C41] mt-1">
                    {Number(item.price).toLocaleString("vi-VN")}₫ ×{" "}
                    {item.quantity}
                  </p>
                  <p className="font-medium text-[#8D6E63] mt-1">
                    ={" "}
                    {Number(item.price * item.quantity).toLocaleString("vi-VN")}
                    ₫
                  </p>

                  <button
                    onClick={() => handleRemove(item.id)}
                    className="mt-3 self-end text-[#C65353] hover:text-red-600 transition-colors text-xl"
                    title="Xóa khỏi giỏ"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col md:flex-row md:justify-between items-center bg-white p-6 rounded-2xl shadow-md">
            <p className="text-xl font-semibold text-[#5D4037]">
              Tổng cộng:{" "}
              <span className="text-[#8D6E63] text-2xl font-bold">
                {total.toLocaleString("vi-VN")}₫
              </span>
            </p>
            <button
              onClick={handleOrder}
              className="mt-4 md:mt-0 px-6 py-3 bg-[#B07D53] hover:bg-[#8D6E63] text-white rounded-xl font-semibold shadow-md hover:shadow-lg transition"
            >
              ☕ Đặt hàng
            </button>
          </div>
        </main>
      )}
    </div>
  );
}
