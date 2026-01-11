import { useState, useEffect } from "react";

export const useCustomer = () => {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);

  // Load token từ localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem("customerToken");
    if (savedToken) {
      setToken(savedToken);
      fetchProfile(savedToken);
    }
  }, []);

  const fetchProfile = async (token) => {
    try {
      const res = await fetch("http://localhost:5000/api/customer/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Không lấy được profile");
      const data = await res.json();
      setCustomer(data);
    } catch (err) {
      console.error(err);
      logout();
    }
  };

  const register = async (data) => {
    const res = await fetch("http://localhost:5000/api/customer/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (res.ok) {
      localStorage.setItem("customerToken", result.token);
      setToken(result.token);
      setCustomer(result.customer);
    } else {
      throw new Error(result.error);
    }
  };

  const login = async (data) => {
    const res = await fetch("http://localhost:5000/api/customer/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (res.ok) {
      localStorage.setItem("customerToken", result.token);
      setToken(result.token);
      setCustomer(result.customer);
    } else {
      throw new Error(result.error);
    }
  };

  const logout = () => {
    localStorage.removeItem("customerToken");
    setToken(null);
    setCustomer(null);
  };

  return { customer, token, register, login, logout };
};
