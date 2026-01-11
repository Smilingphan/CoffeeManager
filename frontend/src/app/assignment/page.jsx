"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const days = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ Nhật"];
const weeks = [1, 2, 3, 4];

export default function AssignmentPage() {
  const [user, setUser] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(storedUser));
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch("http://localhost:5000/stats/employees");
      const json = await res.json();
      const list = json.data || [];
      setEmployees(list);

      setSchedule(
        weeks.map(() =>
          list.map(() => days.map(() => ({ vao: false, ra: false })))
        )
      );
    } catch (err) {
      console.error("❌ Lỗi khi fetch nhân viên:", err);
    } finally {
      setLoading(false);
    }
  };

  // Kiểm tra ngày đã qua chưa
  const isPastDay = (weekIdx, dayIdx) => {
    const today = new Date();
    const dayNumber = today.getDay(); // 0 = CN, 1 = Thứ 2 ...
    // Giả sử tuần 1 = tuần hiện tại
    if (weekIdx === 0 && dayIdx < (dayNumber === 0 ? 6 : dayNumber - 1)) {
      return true;
    }
    if (weekIdx < 0) return true;
    return false;
  };

  const toggleCell = (weekIdx, empIdx, dayIdx, type) => {
    if (isPastDay(weekIdx, dayIdx)) return; // chặn tick ngày đã qua
    setSchedule((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      copy[weekIdx][empIdx][dayIdx][type] =
        !copy[weekIdx][empIdx][dayIdx][type];
      return copy;
    });
  };

  // Tính tổng tuần theo từng buổi
  const totalWeek = (weekIdx, empIdx) => {
    return (
      schedule[weekIdx]?.[empIdx]?.reduce((sum, day) => {
        return sum + (day.vao ? 1 : 0) + (day.ra ? 1 : 0);
      }, 0) || 0
    );
  };

  const totalMonth = (empIdx) =>
    schedule.reduce((sum, week, wIdx) => sum + totalWeek(wIdx, empIdx), 0);

  const calculateWeeklySalary = (weekIdx, empIdx) => {
    const total = totalWeek(weekIdx, empIdx);
    const emp = visibleEmployees[empIdx];
    return emp.position?.toLowerCase() === "quản lý"
      ? total * 200000
      : total * 100000;
  };

  const calculateMonthlySalary = (empIdx) => {
    const total = totalMonth(empIdx);
    const emp = visibleEmployees[empIdx];
    return emp.position?.toLowerCase() === "quản lý"
      ? total * 200000
      : total * 100000;
  };

  if (loading) return <div>Đang tải dữ liệu nhân viên...</div>;
  if (employees.length === 0) return <div>Chưa có nhân viên nào.</div>;

  const visibleEmployees =
    user?.position?.toLowerCase() === "quản lý"
      ? employees
      : employees.filter((e) => e.id === user.id);

  return (
    <div className="p-4 min-h-screen bg-[#FFF8F0] text-[#3E2723]">
      <h1 className="text-3xl font-bold mb-6">📋 Phân công công việc</h1>

      {weeks.map((week, wIdx) => (
        <div key={wIdx} className="mb-8">
          <h2 className="font-bold mb-2">Tuần {week}</h2>
          <table className="table-auto border-collapse border border-gray-300 w-full text-center">
            <thead>
              <tr className="bg-[#3E2723] text-white">
                <th rowSpan={2} className="border p-2">
                  Họ tên
                </th>
                <th rowSpan={2} className="border p-2">
                  Vị trí
                </th>
                {days.map((day) => (
                  <th key={day} colSpan={3} className="border p-2">
                    {day}
                  </th>
                ))}
                <th rowSpan={2} className="border p-2">
                  Tổng tuần
                </th>
                <th rowSpan={2} className="border p-2">
                  Lương tuần
                </th>
              </tr>
              <tr className="bg-orange-300">
                {days.map((day, idx) => (
                  <React.Fragment key={idx}>
                    <th className="border p-1">Sáng</th>
                    <th className="border p-1">Chiều</th>
                    <th className="border p-1">Tổng</th>
                  </React.Fragment>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleEmployees.map((emp, empIdx) => (
                <tr key={emp.id} className="hover:bg-[#FFF3E0]">
                  <td className="border p-2">{emp.fullname}</td>
                  <td className="border p-2">{emp.position}</td>
                  {days.map((day, dayIdx) => (
                    <React.Fragment key={dayIdx}>
                      <td
                        className={`border p-1 cursor-pointer ${
                          schedule[wIdx]?.[empIdx]?.[dayIdx]?.vao
                            ? "bg-green-200"
                            : ""
                        } ${
                          isPastDay(wIdx, dayIdx)
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                        onClick={() => toggleCell(wIdx, empIdx, dayIdx, "vao")}
                      >
                        {schedule[wIdx]?.[empIdx]?.[dayIdx]?.vao ? "✓" : ""}
                      </td>
                      <td
                        className={`border p-1 cursor-pointer ${
                          schedule[wIdx]?.[empIdx]?.[dayIdx]?.ra
                            ? "bg-red-200"
                            : ""
                        } ${
                          isPastDay(wIdx, dayIdx)
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                        onClick={() => toggleCell(wIdx, empIdx, dayIdx, "ra")}
                      >
                        {schedule[wIdx]?.[empIdx]?.[dayIdx]?.ra ? "✓" : ""}
                      </td>
                      <td className="border p-1">
                        {(schedule[wIdx]?.[empIdx]?.[dayIdx]?.vao ? 1 : 0) +
                          (schedule[wIdx]?.[empIdx]?.[dayIdx]?.ra ? 1 : 0)}
                      </td>
                    </React.Fragment>
                  ))}
                  <td className="border p-1">{totalWeek(wIdx, empIdx)}</td>
                  <td className="border p-1">
                    {calculateWeeklySalary(wIdx, empIdx).toLocaleString()}₫
                  </td>
                </tr>
              ))}
            </tbody>

            {wIdx === weeks.length - 1 && (
              <tfoot>
                {visibleEmployees.map((emp, empIdx) => (
                  <tr key={emp.id} className="bg-orange-100 font-bold">
                    <td className="border p-2">{emp.fullname}</td>
                    <td className="border p-2">{emp.position}</td>
                    <td className="border p-1" colSpan={days.length * 3}></td>
                    <td className="border p-1">{totalMonth(empIdx)}</td>
                    <td className="border p-1">
                      {calculateMonthlySalary(empIdx).toLocaleString()}₫
                    </td>
                  </tr>
                ))}
              </tfoot>
            )}
          </table>
        </div>
      ))}
    </div>
  );
}
