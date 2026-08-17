//http 비동기 통신라이브러리
//백엔드와 프론트엔드 통신을 쉽게하기위해 AJax와 더불어 사용

import axios from "axios";
import { refresh } from "../api/auth.api";
import { setAccessToken, logout } from "../store/userSlice";

let store;

export const injectStore = (_store) => {
  store = _store;
};

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // ← 쿠키 자동 전송
});

//JWT를 자동으로 넣기 위해 인터셉터를 추가
axiosInstance.interceptors.request.use(
  (config) => {
    if (store) {
      const token = store.getState().user.accessToken;
      // console.log("USER정보: ", store.getState());

      if (token) {
        config.headers = config.headers || {};

        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

let isRefreshing = false;
let queue = [];

const processQueue = (error, token = null) => {
  queue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  queue = [];
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // 401이 아니거나, 이미 재시도한 요청이면 그대로 실패
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // 이미 refresh 진행 중이면 → 큐에서 대기
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        queue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return axiosInstance(originalRequest);
      });
    }

    isRefreshing = true;

    try {
      // refreshToken은 쿠키에 있음 → 인자 없이 호출 (withCredentials가 쿠키 전송)
      const { data } = await refresh();
      const newAccessToken = data.accessToken;

      // accessToken만 갱신 (새 refreshToken은 서버가 쿠키로 갱신함)
      store.dispatch(setAccessToken(newAccessToken));

      // 대기중이던 요청들 깨우기
      processQueue(null, newAccessToken);

      // 원래 요청에 새 토큰 달아서 다시 보내기
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return axiosInstance(originalRequest);
    } catch (error) {
      // refresh 자체가 실패 → 로그아웃
      processQueue(error, null);
      store.dispatch(logout());
      return Promise.reject(error);
    } finally {
      isRefreshing = false;
    }
  },
);

// axiosInstance.interceptors.request.use((config) => {
//   const token = localStorage.getItem("accessToken");

//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

export default axiosInstance;
