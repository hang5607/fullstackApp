import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import userReducer from "./userSlice";
import {
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import { persistStore } from "redux-persist";

export const rootReducer = combineReducers({
  user: userReducer,
});

const persistConfig = {
  key: "root",
  storage, // localStorage에 저장함.
  // whitelist: [""], // 여러 reducer 중에서 persist를 적용할 reducer를 지정함. (지정하지 않으면 모든 reducer에 persist 적용)
  // blacklist: [""], // persist를 적용하지 않을 reducer를 지정함.
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER], // persist/PERSIST 액션을 무시함.
      }, // serializableCheck를 false로 설정하여 경고를 무시함.
    }),
});

export const persistor = persistStore(store);
