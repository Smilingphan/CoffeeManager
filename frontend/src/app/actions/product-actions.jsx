"use server";

export async function createProduct(formData) {
  try {
    const res = await fetch("/products", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const error = await res.json();
      return { ok: false, message: error.message || "Tạo sản phẩm thất bại" };
    }

    const data = await res.json();
    return { ok: true, data };
  } catch (error) {
    return { ok: false, message: "Lỗi kết nối đến server" };
  }
}
