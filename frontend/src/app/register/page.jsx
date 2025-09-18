import Link from "next/link";

export default function Register() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFF8F0] font-sans">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">
        {/* Tiêu đề */}
        <h2 className="text-3xl font-bold text-center text-[#3E2723] mb-6">
          Đăng ký tài khoản
        </h2>

        {/* Form */}
        <form className="space-y-4">
          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Họ và tên
            </label>
            <input
              type="text"
              placeholder="Nhập họ và tên"
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
            />
          </div>

          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Email
            </label>
            <input
              type="email"
              placeholder="Nhập email"
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
            />
          </div>

          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Mật khẩu
            </label>
            <input
              type="password"
              placeholder="Nhập mật khẩu"
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
            />
          </div>

          <div>
            <label className="block text-[#5D4037] font-medium mb-1">
              Xác nhận mật khẩu
            </label>
            <input
              type="password"
              placeholder="Nhập lại mật khẩu"
              className="w-full px-4 py-2 border border-gray-700 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D7A86E]"
            />
          </div>

          {/* Nút đăng ký */}
          <button
            type="submit"
            className="w-full bg-[#D7A86E] hover:bg-[#B07D53] text-white font-semibold py-3 rounded-lg transition"
          >
            Đăng ký
          </button>
        </form>

        {/* Chuyển sang đăng nhập */}
        <p className="text-center text-gray-600 mt-6">
          <Link
            href="/login"
            className="text-[#D7A86E] font-semibold hover:underline"
          >
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
