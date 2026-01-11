"use server";

import { createSession, deleteSession } from "@/lib/session";
import instanceAPI, { successResponse, errorResponse } from "@/lib/axios";

// Đăng nhập
export const login = async (values) => {
  try {
    const res = await instanceAPI.post("/login", values);
    const token = res.data?.data?.session?.token;
    if (token) await createSession(token);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Đăng ký
export const register = async (values) => {
  try {
    const res = await instanceAPI.post("/register", values);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Đăng xuất
export const logout = async () => {
  try {
    const res = await instanceAPI.post("/logout");
    await deleteSession();
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Lấy thông tin user hiện tại
export const currentUser = async () => {
  try {
    const res = await instanceAPI.get("/currentUser");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Tạo OTP quên mật khẩu
export const createForgotPasswordOtp = async (values) => {
  try {
    const res = await instanceAPI.post("forgotPassword/createOtp", values);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Xác minh token OTP
export const verifyForgotPasswordToken = async (token) => {
  try {
    const res = await instanceAPI.get("forgotPassword/verifyToken", {
      params: { token },
    });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Reset mật khẩu
export const resetForgotPasswordOtp = async (token, values) => {
  try {
    const payload = { ...values, token };
    const res = await instanceAPI.post("forgotPassword/verifyOtp", payload);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
