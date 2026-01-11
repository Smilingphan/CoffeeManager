"use server";

import { createSession, deleteSession } from "@/lib/session";
import instanceAPI, { successResponse, errorResponse } from "@/lib/axios";

// Đăng nhập Customer
export const customerLogin = async (values) => {
  try {
    const res = await instanceAPI.post("/customer/login", values);
    const token = res.data?.data?.session?.token;
    if (token) await createSession(token);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Đăng ký Customer
export const customerRegister = async (values) => {
  try {
    const res = await instanceAPI.post("/customer/register", values);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Đăng xuất Customer
export const customerLogout = async () => {
  try {
    const res = await instanceAPI.post("/customer/logout");
    await deleteSession();
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Lấy thông tin Customer hiện tại
export const currentCustomer = async () => {
  try {
    const res = await instanceAPI.get("/customer/currentUser");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Gửi OTP quên mật khẩu Customer
export const createCustomerForgotPasswordOtp = async (values) => {
  try {
    const res = await instanceAPI.post(
      "/customer/forgotPassword/createOtp",
      values
    );
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Xác minh token OTP Customer
export const verifyCustomerForgotPasswordToken = async (token) => {
  try {
    const res = await instanceAPI.get("/customer/forgotPassword/verifyToken", {
      params: { token },
    });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Reset mật khẩu Customer
export const resetCustomerForgotPasswordOtp = async (token, values) => {
  try {
    const payload = { ...values, token };
    const res = await instanceAPI.post(
      "/customer/forgotPassword/verifyOtp",
      payload
    );
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
