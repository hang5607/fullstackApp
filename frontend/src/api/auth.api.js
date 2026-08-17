import axiosInstance from "../utils/axios";
import axios from "axios";

const BASE_URL = import.meta.env.PROD ? "" : "http://localhost:4000";

// 쿠키 읽기 헬퍼
const getCookie = (name) => {
  const m = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return m ? m[2] : null;
};

export const register = (body) => {
  return axiosInstance.post("/auth/register", body);
};

export const loginWithOAuth = (body) => {
  return axiosInstance.post("/auth/oauth", body);
};

export const getMe = (accessToken) => {
  return axiosInstance.get(`${BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    withCredentials: true, // 쿠키 자동 전송
  });
};

// refreshToken을 body로 안 보냄 → 쿠키 자동 전송 (withCredentials 필수)
export const refresh = () => {
  return axios.post(
    `${BASE_URL}/auth/refresh`,
    {},
    {
      withCredentials: true,
      headers: { "X-CSRF-Token": getCookie("csrfToken") },
    }, // 쿠키 자동 전송
  );
};

export const logout = () => {
  return axios.post(
    `${BASE_URL}/auth/logout`,
    {},
    {
      withCredentials: true,
      headers: { "X-CSRF-Token": getCookie("csrfToken") },
    }, // 쿠키 자동 전송
  );
};
