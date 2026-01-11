"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FaPlus, FaUpload } from "react-icons/fa";

export default function ProductForm({ onClose, onSuccess }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("");
  const [image, setImage] = useState(null); // ✅ FIX: thiếu state
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!type) {
      toast.error("Vui lòng chọn loại sản phẩm");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("description", description);
      formData.append("type", type); // ✅ gửi đúng loại
      if (image) formData.append("image", image);

      const res = await fetch("http://localhost:5000/products", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Lỗi khi thêm sản phẩm");

      const data = await res.json();
      toast.success("Thêm sản phẩm thành công");

      // ✅ Reset form
      setName("");
      setPrice("");
      setDescription("");
      setType("");
      setImage(null);
      setPreview("");

      onSuccess?.(data.product);
      onClose?.();
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi xảy ra khi thêm sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-lg">
        <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-800 mb-6">
          <FaPlus className="text-rose-500" />
          Thêm sản phẩm mới
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Tên sản phẩm */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên sản phẩm
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-rose-400"
            />
          </div>

          {/* Ảnh */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ảnh sản phẩm
            </label>
            <label className="flex flex-col items-center justify-center h-40 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="h-full w-full object-cover rounded-lg"
                />
              ) : (
                <div className="text-gray-500 flex flex-col items-center">
                  <FaUpload className="text-2xl mb-2" />
                  <span>Nhấp để chọn ảnh</span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Loại */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Loại sản phẩm
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
              className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-rose-400"
            >
              <option value="">-- Chọn loại sản phẩm --</option>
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

          {/* Giá */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Giá (₫)
            </label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-rose-400"
            />
          </div>

          {/* Mô tả */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mô tả
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-rose-400"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 border rounded-lg"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-rose-500 text-white rounded-lg disabled:opacity-50"
            >
              {loading ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
