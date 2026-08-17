import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  refresh,
  register,
  loginWithOAuth,
  logout as logoutApi,
  getMe,
} from "../api/auth.api";

export const registerUser = createAsyncThunk(
  "user/registerUser",
  async (body, thunkAPI) => {
    try {
      const reponse = await register(body);

      return reponse.data;
    } catch (error) {
      console.log(error);
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const initializeAuth = createAsyncThunk(
  "user/initializeAuth",
  async (_, thunkAPI) => {
    try {
      const { data } = await refresh(); // 쿠키 → 새 accessToken
      const accessToken = data.accessToken;

      const me = await getMe(accessToken); // 그 토큰으로 내 정보 조회

      return { accessToken, user: me.data.user };
    } catch (e) {
      // 쿠키 없음/만료 → 비로그인 상태
      return thunkAPI.rejectWithValue("no-session");
    }
  },
);

export const oauthLogin = createAsyncThunk(
  "user/oauthLogin",
  async (body, thunkAPI) => {
    try {
      const response = await loginWithOAuth(body);

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const logoutUser = createAsyncThunk(
  "user/logoutUser",
  async (_, thunkAPI) => {
    try {
      await logoutApi(); // 인자 없음 — 쿠키로 처리
    } catch (error) {
      // 서버가 실패해도 로컬 정리는 진행해야 하므로 무시
      console.log("logout api error(무시):", error);
    }
    // rejectWithValue 안 함 → 항상 fulfilled → userSlice에서 상태 초기화
  },
);
