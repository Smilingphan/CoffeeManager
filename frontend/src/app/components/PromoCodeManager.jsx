"use client";

import { useEffect, useState } from "react";
import { FaPlus, FaEdit, FaTrash } from "react-icons/fa";
import { useRouter } from "next/navigation";

/* ================= FORM ================= */
function PromoCodeForm({ promo, onClose, onSuccess }) {
  const [code, setCode] = useState(promo?.code || "");
  const [discount, setDiscount] = useState(promo?.discount || 0);
  const [maxUsage, setMaxUsage] = useState(promo?.maxUsage || 1);
  const [validTo, setValidTo] = useState(
    promo?.validTo ? promo.validTo.slice(0, 10) : ""
  );

  const handleSubmit = async () => {
    if (!code) return alert("Nhập mã coupon");
    if (discount <= 0 || discount > 100) return alert("Giảm từ 1–100%");
    if (maxUsage <= 0) return alert("Số lượt > 0");
    if (!validTo) return alert("Chọn ngày hết hạn");

    const isEdit = !!promo;

    const url = isEdit
      ? `http://localhost:5000/promocodes/${promo.id}`
      : "http://localhost:5000/promocodes";

    const method = isEdit ? "PUT" : "POST";

    // 🔥 BODY CHUẨN
    const body = isEdit
      ? {
          description: null,
          discount: Number(discount),
          maxUsage: Number(maxUsage),
          validFrom: promo.validFrom || new Date().toISOString(),
          validTo: new Date(validTo).toISOString(),
        }
      : {
          code: code.toUpperCase().trim(),
          description: null,
          discount: Number(discount),
          maxUsage: Number(maxUsage),
          validFrom: new Date().toISOString(),
          validTo: new Date(validTo).toISOString(),
        };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.message || "Lỗi lưu mã");
      return;
    }

    alert(isEdit ? "✅ Cập nhật mã thành công" : "✅ Tạo mã thành công");
    onSuccess();
  };
  const handleDelete = async (id) => {
    if (!confirm("Bạn chắc chắn muốn xoá mã này?")) return;

    const res = await fetch(`http://localhost:5000/promocodes/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.message || "Lỗi xoá mã");
      return;
    }

    alert("🗑️ Đã xoá mã khuyến mãi");
    onSuccess(); // reload danh sách
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl w-[420px] shadow-2xl">
        <h2 className="text-2xl font-extrabold mb-6 text-[#3E2723] border-b pb-3">
          {promo ? "Sửa mã coupon" : "Tạo mã coupon"}
        </h2>

        {/* Mã */}
        <div className="mb-4">
          <label className="block mb-1 font-semibold text-gray-700">
            Mã coupon
          </label>
          <input
            className="w-full px-4 py-2 border rounded-lg font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Ví dụ: SALE10"
            value={code}
            disabled={!!promo}
            onChange={(e) =>
              setCode(e.target.value.toUpperCase().replace(/\s/g, ""))
            }
          />
        </div>

        {/* Giảm */}
        <div className="mb-4">
          <label className="block mb-1 font-semibold text-gray-700">
            Giảm (%)
          </label>
          <input
            type="number"
            className="w-full px-4 py-2 border rounded-lg font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Nhập % giảm (1–100)"
            value={discount}
            onChange={(e) => setDiscount(+e.target.value)}
          />
        </div>

        {/* Lượt dùng */}
        <div className="mb-4">
          <label className="block mb-1 font-semibold text-gray-700">
            Số lượt sử dụng
          </label>
          <input
            type="number"
            className="w-full px-4 py-2 border rounded-lg font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Ví dụ: 50"
            value={maxUsage}
            onChange={(e) => setMaxUsage(+e.target.value)}
          />
        </div>

        {/* Hết hạn */}
        <div className="mb-6">
          <label className="block mb-1 font-semibold text-gray-700">
            Ngày hết hạn
          </label>
          <input
            type="date"
            className="w-full px-4 py-2 border rounded-lg font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
            value={validTo}
            onChange={(e) => setValidTo(e.target.value)}
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-800 font-semibold rounded-lg hover:bg-gray-400"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700"
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= PAGE ================= */
export default function PromoCodePage() {
  const [promoCodes, setPromoCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const router = useRouter();

  const fetchPromoCodes = async () => {
    setLoading(true);
    const res = await fetch("http://localhost:5000/promocodes");
    const data = await res.json();
    setPromoCodes(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchPromoCodes();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Xóa mã này?")) return;
    await fetch(`http://localhost:5000/promocodes/${id}`, {
      method: "DELETE",
    });
    fetchPromoCodes();
  };

  return (
    <div className="p-6 min-h-screen bg-[#FFF8F0]">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg">
        <div className="flex justify-between items-center p-5 bg-[#3E2723] text-white">
          <h1 className="text-xl font-bold">Quản lý mã Coupon</h1>
          <div className="flex gap-2">
            <button
              onClick={() => router.push("/products")}
              className="bg-gray-500 px-4 py-2 rounded"
            >
              Quay lại
            </button>
            <button
              onClick={() => {
                setEditingPromo(null);
                setShowForm(true);
              }}
              className="bg-green-600 px-4 py-2 rounded flex items-center gap-1"
            >
              <FaPlus /> Tạo mã
            </button>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <p>Đang tải...</p>
          ) : (
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
              <thead className="bg-[#3E2723] text-[#FFE082]">
                <tr>
                  <th className="px-4 py-3 text-left font-bold tracking-wide">
                    Mã
                  </th>
                  <th className="px-4 py-3 text-center font-bold tracking-wide">
                    Giảm %
                  </th>
                  <th className="px-4 py-3 text-center font-bold tracking-wide">
                    Lượt dùng
                  </th>
                  <th className="px-4 py-3 text-center font-bold tracking-wide">
                    Ngày tạo
                  </th>
                  <th className="px-4 py-3 text-center font-bold tracking-wide">
                    Hết hạn
                  </th>
                  <th className="px-4 py-3 text-center font-bold tracking-wide">
                    Trạng thái
                  </th>
                  <th className="px-4 py-3 text-center font-bold tracking-wide">
                    Thao tác
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white">
                {promoCodes.map((p) => {
                  const expired = new Date() > new Date(p.validTo);

                  return (
                    <tr
                      key={p.id}
                      className="border-t border-gray-200 hover:bg-[#FFF3E0]"
                    >
                      <td className="px-4 py-3 text-[#3E2723] font-semibold text-left">
                        {p.code}
                      </td>

                      <td className="px-4 py-3 text-[#4E342E] font-medium text-center">
                        {p.discount}%
                      </td>

                      <td className="px-4 py-3 text-[#4E342E] font-medium text-center">
                        {p.maxUsage ?? "∞"}
                      </td>

                      <td className="px-4 py-3 text-[#5D4037] font-medium text-center">
                        {new Date(p.createdAt).toLocaleDateString("vi-VN")}
                      </td>

                      <td className="px-4 py-3 text-[#5D4037] font-medium text-center">
                        {new Date(p.validTo).toLocaleDateString("vi-VN")}
                      </td>

                      <td
                        className={`px-4 py-3 font-bold text-center ${
                          expired ? "text-red-600" : "text-green-700"
                        }`}
                      >
                        {expired ? "Hết hạn" : "Còn hiệu lực"}
                      </td>

                      <td className="px-4 py-3 flex justify-center gap-2">
                        <button
                          onClick={() => {
                            setEditingPromo(p);
                            setShowForm(true);
                          }}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded"
                        >
                          <FaEdit />
                        </button>

                        <button
                          onClick={() => handleDelete(p.id)}
                          className="bg-red-600 hover:bg-red-700 text-white p-2 rounded"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showForm && (
        <PromoCodeForm
          promo={editingPromo}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            fetchPromoCodes();
            setShowForm(false);
            setEditingPromo(null);
          }}
        />
      )}
    </div>
  );
}
