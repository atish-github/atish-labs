import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { signedIn, signedOut, type authSlice } from "../../features/auth/authSlice";
import { refreshSession } from "../../features/auth/session";

type WithAuth = { auth: ReturnType<typeof authSlice.getInitialState> };

const origin = typeof window === "undefined" ? "" : window.location.origin;

const rawQuery = fetchBaseQuery({
  baseUrl: `${origin}/api`,
  prepareHeaders: (headers, { getState }) => {
    const { accessToken } = (getState() as WithAuth).auth;
    if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  },
});

/** Access tokens are short-lived: after a 401, get a new one and try once more. */
const queryWithRefresh: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extra,
) => {
  const usedToken = (api.getState() as WithAuth).auth.accessToken;
  const result = await rawQuery(args, api, extra);
  if (result.error?.status !== 401 || !usedToken) return result;

  const token = await refreshSession();
  if (!token) {
    api.dispatch(signedOut());
    return result;
  }
  api.dispatch(signedIn(token));
  return rawQuery(args, api, extra);
};

/** One API slice for the app; each feature injects its own endpoints. */
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: queryWithRefresh,
  tagTypes: ["Post", "Feedback", "UnreadCount"],
  endpoints: () => ({}),
});
