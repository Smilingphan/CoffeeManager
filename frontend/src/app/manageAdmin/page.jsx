"use client";

import { useEffect, useState } from "react";

export default function EmployeeListPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);

  // ==== Lấy danh sách nhân viên ====
  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/user");
      const data = await res.json();

      const staff = data.users.filter(
        (u) =>
          u.role === "ADMIN" &&
          ["Nhân Viên", "Thu Ngân", "Quản Lý"].includes(u.position)
      );

      setEmployees(staff);
    } catch (err) {
      console.error("Lỗi lấy danh sách nhân viên:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-orange-50 to-rose-100 font-sans text-[#3e2723]">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl border border-[#e0d7d3] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#d7ccc8] bg-[#3e2723]">
          <h1 className="text-xl font-bold text-[#ffe082] tracking-wide">
            👥 Danh sách nhân viên
          </h1>
        </div>

        <div className="overflow-x-auto p-6">
          {loading ? (
            <p className="text-center text-[#6d4c41] text-lg animate-pulse">
              ⏳ Đang tải nhân viên...
            </p>
          ) : employees.length === 0 ? (
            <p className="text-center text-gray-500 italic text-lg">
              Chưa có nhân viên nào
            </p>
          ) : (
            <table className="w-full text-sm border border-[#d7ccc8] rounded-lg">
              <thead>
                <tr className="bg-[#5d4037] text-white uppercase text-xs">
                  <th className="border p-3">STT</th>
                  <th className="border p-3 text-left">Họ và tên</th>
                  <th className="border p-3">Username</th>
                  <th className="border p-3">Email</th>
                  <th className="border p-3">Vị trí</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((u, i) => (
                  <tr
                    key={u.id}
                    className="text-center hover:bg-[#fff3e0] transition-colors text-[#3e2723] font-medium"
                  >
                    <td className="border p-2">{i + 1}</td>
                    <td className="border p-2 text-left font-semibold">
                      {u.fullname}
                    </td>
                    <td className="border p-2">{u.username}</td>
                    <td className="border p-2">{u.email}</td>
                    <td className="border p-2">{u.position || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
