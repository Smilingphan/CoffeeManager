"use client";

import { useState, useEffect } from "react";

export default function EditProductForm({ product, onClose, onSuccess }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState(""); // ✅ thêm loại sản phẩm
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // Gán dữ liệu cũ khi mở form sửa
  useEffect(() => {
    if (product) {
      setName(product.name || "");
      setPrice(product.price || "");
      setDescription(product.description || "");
      setType(product.type || ""); // ✅ load sẵn loại nếu có
      setPreview(product.imageUrl || null);
    }
  }, [product]);

  // Khi chọn ảnh mới
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  // Gửi form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!product) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("description", description);
      formData.append("type", type); // ✅ gửi type về backend
      if (image) formData.append("image", image);

      const res = await fetch(`http://localhost:5000/products/${product.id}`, {
        method: "PUT",
        body: formData,
      });

      const result = await res.json();
      if (res.ok) {
        alert("✅ Cập nhật sản phẩm thành công!");
        onSuccess?.();
      } else {
        alert("❌ Lỗi: " + (result.message || "Không rõ lỗi"));
      }
    } catch (err) {
      console.error(err);
      alert("❌ Không thể kết nối đến server!");
    } finally {
      setLoading(false);
    }
  };

  if (!product) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg border border-[#d7ccc8]">
        <h2 className="text-2xl font-bold mb-4 text-center text-[#3e2723]">
          ✏️ Chỉnh sửa sản phẩm
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Tên sản phẩm */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-[#5d4037]">
              Tên sản phẩm
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="border border-[#d7ccc8] rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-[#ffb300] focus:outline-none"
              placeholder="Nhập tên sản phẩm..."
            />
          </div>

          {/* Giá */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-[#5d4037]">
              Giá (₫)
            </label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="border border-[#d7ccc8] rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-[#ffb300] focus:outline-none"
              placeholder="Nhập giá sản phẩm..."
            />
          </div>

          {/* Loại sản phẩm */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-[#5d4037]">
              Loại sản phẩm
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
              className="border border-[#d7ccc8] rounded-lg px-3 py-2 w-full bg-white focus:ring-2 focus:ring-[#ffb300] focus:outline-none"
            >
              <option value="">Tất cả loại sản phẩm</option>
              <option value="Cà phê">Cà phê</option>
              <option value="Trà">Trà</option>
              <option value="Món ăn">Món ăn</option>
              <option value="Sinh tố">Sinh tố</option>
              <option value="Nước ép">Nước ép</option>
              <option value="Latte">Latte</option>
              <option value="Bánh ngọt">Bánh ngọt</option>
              <option value="Khác">Khác</option>
            </select>
          </div>

          {/* Mô tả */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-[#5d4037]">
              Mô tả
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="border border-[#d7ccc8] rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-[#ffb300] focus:outline-none"
              placeholder="Nhập mô tả..."
            />
          </div>

          {/* Ảnh sản phẩm */}
          <div>
            <label className="block text-sm font-semibold mb-1 text-[#5d4037]">
              Ảnh sản phẩm
            </label>

            {preview && (
              <div className="relative w-fit">
                <img
                  src={preview}
                  alt="preview"
                  className="w-32 h-32 object-cover rounded-lg border shadow"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPreview(null);
                    setImage(null);
                  }}
                  className="absolute top-1 right-1 bg-red-600 text-white text-xs px-2 py-1 rounded-full"
                >
                  ✕
                </button>
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="mt-2 text-sm"
            />
          </div>

          {/* Nút hành động */}
          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded-lg font-medium"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-[#ff9800] hover:bg-[#fb8c00] text-white rounded-lg font-semibold"
            >
              {loading ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
