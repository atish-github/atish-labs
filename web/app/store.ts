import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./shared/api/baseApi";

export function makeStore() {
  return configureStore({
    reducer: { [baseApi.reducerPath]: baseApi.reducer },
    middleware: (getDefault) => getDefault().concat(baseApi.middleware),
  });
}
