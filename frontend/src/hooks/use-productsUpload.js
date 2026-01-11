"use client";

import { useState } from "react";
import { createProduct } from "../app/actions/product-actions";
import toast from "react-hot-toast";

export const useProductUpload = () => {
  const [loading, setLoading] = useState(false);

  const uploadProduct = async ({
    name,
    imageFile,
    description,
    price,
    categoryIds,
  }) => {
    if (!name) {
      toast.error("Vui lòng nhập tên sản phẩm");
      return false;
    }
    if (!imageFile) {
      toast.error("Vui lòng chọn ảnh sản phẩm");
      return false;
    }
    if (!price || isNaN(price)) {
      toast.error("Vui lòng nhập giá hợp lệ");
      return false;
    }

    // chỉ chấp nhận ảnh (jpg/png/webp)
    const isImage = ["image/jpeg", "image/png", "image/webp"].includes(
      imageFile.type
    );
    if (!isImage) {
      toast.error("Chỉ chấp nhận file ảnh (jpg, png, webp)");
      return false;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("imageFile", imageFile);
    formData.append("description", description || "");
    formData.append("price", price);
    if (categoryIds?.length) {
      categoryIds.forEach((id) => formData.append("categoryIds", id));
    }

    try {
      setLoading(true);
      const result = await createProduct(formData);
      setLoading(false);

      if (result.ok) {
        toast.success("Tạo sản phẩm thành công");
        return true;
      } else {
        toast.error(result.message || "Tạo sản phẩm thất bại");
        return false;
      }
    } catch (error) {
      setLoading(false);
      toast.error("Lỗi hệ thống, vui lòng thử lại sau");
      return false;
    }
  };

  return { uploadProduct, loading };
};
