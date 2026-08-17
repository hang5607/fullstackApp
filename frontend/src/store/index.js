import { configureStore, combineReducers } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage";
import userReducer from "./userSlice";
import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

// user 슬라이스 전용 persist 설정
const userPersistConfig = {
  key: "user",
  storage, // localStorage에 저장함.
  whitelist: ["user"], // user 정보만 저장. accessToken 제외(메모리만), refreshToken은 state에 없음(쿠키)
};

export const rootReducer = combineReducers({
  // user 슬라이스를 persist로 감쌈 (root 전체가 아니라 슬라이스별)
  user: persistReducer(userPersistConfig, userReducer),
});

export const store = configureStore({
  reducer: rootReducer, // ← 기존 persistedReducer 대신 rootReducer 직접
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER], // persist/PERSIST 액션을 무시함.
      },
    }),
});

export const persistor = persistStore(store);
