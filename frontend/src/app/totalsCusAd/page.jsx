"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function TotalsCusAdPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState(null);
  const [list, setList] = useState([]);

  // Form sửa
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ fullname: "", email: "", position: "" });

  // Form thêm (ĐÃ FIX DEFAULT)
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmployeeForm, setNewEmployeeForm] = useState({
    fullname: "",
    email: "",
    username: "",
    password: "",
    role: "MANAGER",
    position: "Nhân_Viên",
  });

  // 🔹 Lấy thống kê tổng
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("http://localhost:5000/stats/totals");
        const data = await res.json();
        setStats(data.data);
      } catch (err) {
        console.error(" Lỗi khi lấy thống kê:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // 🔹 Lấy danh sách khách hàng / nhân viên
  const fetchList = async (type) => {
    try {
      const endpoint =
        type === "customers"
          ? "http://localhost:5000/stats/customers"
          : "http://localhost:5000/stats/employees";

      const res = await fetch(endpoint);
      const data = await res.json();

      setList(data.data || []);
      setView(type);

      setEditing(null);
      setShowAddForm(false);
    } catch (err) {
      console.error("Lỗi:", err);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  // 🔹 Bấm sửa
  const handleEdit = (emp) => {
    setEditing(emp.id);
    setShowAddForm(false);
    setForm({
      fullname: emp.fullname,
      email: emp.email,
      position: emp.position || "Nhân_Viên",
    });
  };

  // 🔹 Lưu khi sửa
  const handleSave = async () => {
    try {
      const res = await fetch(`http://localhost:5000/employee/${editing}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      alert("Cập nhật thành công!");
      fetchList("employees");
      setEditing(null);
    } catch (err) {
      alert(err.message);
    }
  };

  // 🔹 Xóa nhân viên
  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa?")) return;
    try {
      const res = await fetch(`http://localhost:5000/employee/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      fetchList("employees");
    } catch (err) {
      alert(err.message);
    }
  };

  // 🔹 Form thêm nhân viên
  const openAddForm = () => {
    setEditing(null);
    setShowAddForm(true);
    setNewEmployeeForm({
      fullname: "",
      email: "",
      username: "",
      password: "",
      role: "MANAGER",
      position: "Nhân_Viên",
    });
  };

  // 🔹 Gửi API thêm nhân viên
  const handleAddEmployee = async () => {
    if (
      !newEmployeeForm.fullname ||
      !newEmployeeForm.email ||
      !newEmployeeForm.username ||
      !newEmployeeForm.password
    ) {
      alert("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/employee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEmployeeForm),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      alert("Thêm nhân viên thành công!");
      fetchList("employees");

      setShowAddForm(false);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8F0] text-[#3E2723] p-8">
      <header className="flex justify-between mb-8">
        <h1 className="text-3xl font-bold">Thống kê nhân viên</h1>
        <Link href="/homeManage" className="text-[#D7A86E] font-semibold">
          Quay lại
        </Link>
      </header>

      {/* ================== TRANG THỐNG KÊ ================== */}
      {loading ? (
        <p>Đang tải...</p>
      ) : !view ? (
        <div className="grid grid-cols-2 gap-6">
          <div
            onClick={() => fetchList("customers")}
            className="p-6 bg-white rounded-xl shadow-lg cursor-pointer"
          >
            <h2 className="text-2xl font-bold mb-2">👥 Khách hàng</h2>
            <p className="text-4xl">{stats?.totalCustomers ?? 0}</p>
          </div>

          <div
            onClick={() => fetchList("employees")}
            className="p-6 bg-white rounded-xl shadow-lg cursor-pointer"
          >
            <h2 className="text-2xl font-bold mb-2">🧑‍💼 Nhân viên</h2>
            <p className="text-4xl">{stats?.totalEmployees ?? 0}</p>
          </div>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-xl shadow-lg">
          {/* ================== DANH SÁCH ================== */}
          <button
            onClick={() => setView(null)}
            className="mb-4 text-[#D7A86E] font-semibold"
          >
            ⬅️ Quay lại
          </button>

          <h2 className="text-2xl font-bold mb-4">
            {view === "customers"
              ? "👥 Danh sách khách hàng"
              : "🧑‍💼 Danh sách nhân viên"}
          </h2>

          {/* ================== FORM THÊM ================== */}
          {view === "employees" && !editing && (
            <div className="mb-4 p-4 bg-[#FFF3E0] rounded-lg">
              {!showAddForm ? (
                <button
                  onClick={openAddForm}
                  className="bg-green-600 text-white px-4 py-2 rounded"
                >
                  ➕ Thêm nhân viên
                </button>
              ) : (
                <div>
                  <h3 className="text-xl font-bold mb-2">
                    ➕ Thêm nhân viên mới
                  </h3>

                  <input
                    className="border p-2 rounded w-full mb-2"
                    placeholder="Tên nhân viên"
                    value={newEmployeeForm.fullname}
                    onChange={(e) =>
                      setNewEmployeeForm({
                        ...newEmployeeForm,
                        fullname: e.target.value,
                      })
                    }
                  />

                  <input
                    className="border p-2 rounded w-full mb-2"
                    placeholder="Email"
                    value={newEmployeeForm.email}
                    onChange={(e) =>
                      setNewEmployeeForm({
                        ...newEmployeeForm,
                        email: e.target.value,
                      })
                    }
                  />

                  <input
                    className="border p-2 rounded w-full mb-2"
                    placeholder="Username"
                    value={newEmployeeForm.username}
                    onChange={(e) =>
                      setNewEmployeeForm({
                        ...newEmployeeForm,
                        username: e.target.value,
                      })
                    }
                  />

                  <input
                    className="border p-2 rounded w-full mb-2"
                    type="password"
                    placeholder="Password"
                    value={newEmployeeForm.password}
                    onChange={(e) =>
                      setNewEmployeeForm({
                        ...newEmployeeForm,
                        password: e.target.value,
                      })
                    }
                  />

                  {/* ROLE */}
                  <select
                    className="border p-2 rounded w-full mb-2"
                    value={newEmployeeForm.role}
                    onChange={(e) =>
                      setNewEmployeeForm({
                        ...newEmployeeForm,
                        role: e.target.value,
                      })
                    }
                  >
                    <option value="MANAGER">MANAGER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>

                  {/* POSITION */}
                  <select
                    className="border p-2 rounded w-full mb-2"
                    value={newEmployeeForm.position}
                    onChange={(e) =>
                      setNewEmployeeForm({
                        ...newEmployeeForm,
                        position: e.target.value,
                      })
                    }
                  >
                    <option value="Nhân_Viên">Nhân Viên</option>
                    <option value="Quản_Lý">Quản Lý</option>
                    <option value="Thu_Ngân">Thu Ngân</option>
                  </select>

                  <div className="flex gap-2">
                    <button
                      onClick={handleAddEmployee}
                      className="bg-green-600 text-white px-4 py-2 rounded"
                    >
                      Thêm
                    </button>

                    <button
                      onClick={() => setShowAddForm(false)}
                      className="bg-gray-500 text-white px-4 py-2 rounded"
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================== FORM SỬA ================== */}
          {editing && (
            <div className="mb-4 p-4 bg-[#FFF3E0] rounded-lg">
              <h3 className="text-xl font-bold mb-2">✏️ Sửa nhân viên</h3>

              <input
                className="border p-2 rounded w-full mb-2"
                value={form.fullname}
                onChange={(e) => setForm({ ...form, fullname: e.target.value })}
              />

              <input
                className="border p-2 rounded w-full mb-2"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />

              <select
                className="border p-2 rounded w-full mb-2"
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
              >
                <option value="Nhân_Viên">Nhân Viên</option>
                <option value="Quản_Lý">Quản Lý</option>
                <option value="Thu_Ngân">Thu Ngân</option>
              </select>

              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Lưu
                </button>

                <button
                  onClick={() => setEditing(null)}
                  className="bg-gray-500 text-white px-4 py-2 rounded"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}

          {/* ================== BẢNG DANH SÁCH ================== */}
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300">
              <thead className="bg-[#F5DEB3]">
                <tr>
                  <th className="p-3 border">#</th>
                  <th className="p-3 border">Tên</th>
                  <th className="p-3 border">Email</th>
                  {view === "employees" && (
                    <th className="p-3 border">Chức vụ</th>
                  )}
                  <th className="p-3 border">Ngày tạo</th>
                  {view === "employees" && (
                    <th className="p-3 border">Hành động</th>
                  )}
                </tr>
              </thead>

              <tbody>
                {list.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-[#FFF3E0]">
                    <td className="p-3 border">{idx + 1}</td>
                    <td className="p-3 border">{item.fullname}</td>
                    <td className="p-3 border">{item.email}</td>

                    {view === "employees" && (
                      <td className="p-3 border">{item.position}</td>
                    )}

                    <td className="p-3 border">{formatDate(item.createdAt)}</td>

                    {view === "employees" && (
                      <td className="p-3 border space-x-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="px-3 py-1 bg-blue-600 text-white rounded"
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded"
                        >
                          Xóa
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
