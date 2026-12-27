import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { portfolioApi } from "@/services/api";
import chat from "@/features/chat/chatSlice";

export function makeStore() {
  return configureStore({
    reducer: { chat, [portfolioApi.reducerPath]: portfolioApi.reducer },
    middleware: getDefault => getDefault().concat(portfolioApi.middleware),
    devTools: process.env.NODE_ENV !== "production",
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export const useAppDispatch = useDispatch.withTypes<AppStore["dispatch"]>();
export const useAppSelector = useSelector.withTypes<RootState>();
