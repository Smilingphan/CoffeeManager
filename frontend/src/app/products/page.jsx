"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaPlus, FaEdit, FaTrash, FaSearch } from "react-icons/fa";
import ProductForm from "../components/product-form";
import EditProductForm from "../components/edit-product-form";
import Link from "next/link";

export default function ProductListPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  /* ===================== AUTH ===================== */
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [router]);

  /* ===================== DEBOUNCE SEARCH ===================== */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  /* ===================== FETCH PRODUCTS ===================== */
  const fetchProducts = async (page = 1, search = "", type = "") => {
    setLoading(true);
    try {
      let url = `http://localhost:5000/products?page=${page}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (type) url += `&type=${encodeURIComponent(type)}`;

      const res = await fetch(url);
      const data = await res.json();

      const normalizedProducts = (data.products || []).map((p) => ({
        ...p,
        imageUrl: p.imageUrl
          ? p.imageUrl.startsWith("http")
            ? p.imageUrl
            : `http://localhost:5000${p.imageUrl}`
          : null,
      }));

      setProducts(normalizedProducts);
      setTotalPage(data.totalPage || 1);
    } catch (err) {
      console.error("Fetch products error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page, debouncedSearch, typeFilter);
  }, [page, debouncedSearch, typeFilter]);

  /* ===================== ACTIONS ===================== */
  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này không?")) return;

    try {
      const res = await fetch(`http://localhost:5000/products/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();

      if (!res.ok) {
        alert(result.message || "Xóa thất bại");
        return;
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
      alert("Đã xóa sản phẩm!");
    } catch (err) {
      alert("Lỗi kết nối khi xóa sản phẩm.");
    }
  };

  /* ===================== RENDER ===================== */
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 to-rose-100 text-[#3E2723] antialiased">
      {/* ===================== HEADER ===================== */}
      <header className="sticky top-0 z-50 bg-[#3E2723]/70 backdrop-blur-xl text-white px-8 py-4 flex justify-between items-center shadow-lg">
        <h1 className="text-2xl font-bold tracking-wide">☕ Cafe Manager</h1>
        <nav className="flex items-center gap-6">
          <Link href="/homeManage" className="hover:text-[#FFDAB9]">
            Trang chủ
          </Link>
          <Link href="/contact" className="hover:text-[#FFDAB9]">
            Liên hệ
          </Link>
          {user && (
            <div className="flex items-center gap-4">
              <span className="font-semibold text-[#FFE0B2]">
                {user.username}
              </span>
              <button
                onClick={() => {
                  localStorage.removeItem("user");
                  router.push("/login");
                }}
                className="bg-[#D7A86E] px-4 py-2 rounded-full hover:bg-[#E0B77F]"
              >
                Đăng xuất
              </button>
            </div>
          )}
        </nav>
      </header>

      {/* ===================== MAIN ===================== */}
      <main className="flex-1 max-w-6xl mx-auto mt-6 p-6 bg-white rounded-2xl shadow-xl border">
        {/* TITLE */}
        <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold">📦 Quản lý sản phẩm</h2>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setEditingProduct(null);
                setShowForm(true);
              }}
              className="bg-rose-500 hover:bg-rose-600 text-white px-5 py-2 rounded-lg font-semibold flex items-center gap-2"
            >
              <FaPlus /> Thêm sản phẩm
            </button>
            <button
              onClick={() => router.push("/promocode")}
              className="bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-lg font-semibold flex items-center gap-2"
            >
              <FaPlus /> Tạo PromoCode
            </button>
          </div>
        </div>

        {/* SEARCH + FILTER */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex items-center border rounded-full px-4 py-2 w-full md:w-96 shadow-sm">
            <FaSearch className="mr-3 text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm sản phẩm..."
              className="flex-1 outline-none bg-transparent text-sm"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="border rounded-full px-4 py-2 shadow-sm w-full md:w-60"
          >
            <option value="">Tất cả loại</option>
            <option value="Cà phê">Cà phê</option>
            <option value="Trà">Trà</option>
            <option value="Latte">Latte</option>
            <option value="Sinh tố">Sinh tố</option>
            <option value="Nước ép">Nước ép</option>
            <option value="Bánh ngọt">Bánh ngọt</option>
            <option value="Món ăn">Món ăn</option>
            <option value="Khác">Khác</option>
          </select>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          {loading ? (
            <p className="text-center py-10">⏳ Đang tải...</p>
          ) : products.length === 0 ? (
            <p className="text-center py-10 italic text-gray-500">
              Không có sản phẩm
            </p>
          ) : (
            <table className="w-full border-collapse rounded-xl overflow-hidden shadow-md">
              <thead className="bg-[#3E2723] text-[#FFE082] text-sm">
                <tr>
                  <th className="p-3 border">STT</th>
                  <th className="p-3 border">Ảnh</th>
                  <th className="p-3 border text-left">Tên</th>
                  <th className="p-3 border text-left">Loại</th>
                  <th className="p-3 border text-right">Giá</th>
                  <th className="p-3 border text-left">Mô tả</th>
                  <th className="p-3 border">Ngày tạo</th>
                  <th className="p-3 border">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr
                    key={p.id}
                    className={`text-sm ${
                      i % 2 === 0 ? "bg-[#FFF8E1]" : "bg-white"
                    } hover:bg-[#FFE0B2]`}
                  >
                    <td className="p-3 border text-center">
                      {(page - 1) * 10 + i + 1}
                    </td>
                    <td className="p-2 border text-center">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-14 h-14 object-cover rounded mx-auto"
                        />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="p-3 border font-semibold">{p.name}</td>
                    <td className="p-3 border">{p.type}</td>
                    <td className="p-3 border text-right font-semibold tabular-nums">
                      {Number(p.price).toLocaleString("vi-VN")} ₫
                    </td>
                    <td className="p-3 border truncate max-w-[220px]">
                      {p.description || "—"}
                    </td>
                    <td className="p-3 border text-center">
                      {new Date(p.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="p-3 border text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEdit(p)}
                          className="bg-amber-500 text-white p-2 rounded"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="bg-red-600 text-white p-2 rounded"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* PAGINATION */}
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: totalPage }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`px-3 py-1 rounded ${
                page === i + 1 ? "bg-[#3E2723] text-white" : "bg-[#d7ccc8]"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </main>

      {/* FORMS */}
      {showForm && !editingProduct && (
        <ProductForm
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            fetchProducts(page, debouncedSearch, typeFilter);
            setShowForm(false);
          }}
        />
      )}

      {showForm && editingProduct && (
        <EditProductForm
          product={editingProduct}
          onClose={() => {
            setEditingProduct(null);
            setShowForm(false);
          }}
          onSuccess={() => {
            fetchProducts(page, debouncedSearch, typeFilter);
            setEditingProduct(null);
            setShowForm(false);
          }}
        />
      )}

      {/* FOOTER */}
      <footer className="bg-[#3E2723] text-gray-300 text-center py-6 mt-6">
        © 2025 Cafe Manager. All rights reserved.
      </footer>
    </div>
  );
}
