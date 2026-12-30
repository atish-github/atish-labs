import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const origin = typeof window === "undefined" ? "" : window.location.origin;

/** One API slice for the app; each feature injects its own endpoints. */
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: `${origin}/api` }),
  tagTypes: ["Post"],
  endpoints: () => ({}),
});
