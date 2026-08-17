import { createSlice } from "@reduxjs/toolkit";
import {
  logoutUser,
  oauthLogin,
  registerUser,
  initializeAuth,
} from "./thunkFunction";
import { toast } from "react-toastify";

const initialState = {
  user: null,
  accessToken: null,
  isAuth: false,
  isLoading: false,
  error: "",
  authInitialized: false, // 초기 인증 확인 완료 여부
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuth = false;
      state.error = "";
    },

    setAccessToken: (state, action) => {
      state.accessToken = action.payload; // accessToken만 교체
    },
  },
  extraReducers: (builder) => {
    builder
      //회원가입
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false;
        toast.info("회원가입이 완료되었습니다. 로그인 페이지로 이동합니다.");
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
      //OAuth 로그인
      .addCase(oauthLogin.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(oauthLogin.fulfilled, (state, action) => {
        console.log("USERSLCICE: ", action.payload);
        state.isLoading = false;

        //REDUX에 정보 저장
        state.user = action.payload.user;

        state.accessToken = action.payload.accessToken;
        state.isAuth = true;
        state.error = "";

        toast.success("로그인 성공");
      })
      .addCase(oauthLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;

        toast.error(action.payload?.message || "로그인 실패");
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuth = false;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
        state.isAuth = true;
        state.authInitialized = true;
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuth = false;
        state.authInitialized = true; // 확인은 끝남 (그냥 비로그인)
      });
  },
});

export const { logout, setAccessToken } = userSlice.actions;

export default userSlice.reducer;
