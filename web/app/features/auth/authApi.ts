import { baseApi } from "../../shared/api/baseApi";
import { signedIn } from "./authSlice";

export interface Credentials {
  username: string;
  password: string;
}

export const { useLoginMutation } = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<{ accessToken: string }, Credentials>({
      query: (body) => ({ url: "auth/login", method: "POST", body }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          dispatch(signedIn((await queryFulfilled).data.accessToken));
        } catch {
          // the login form shows the error
        }
      },
    }),
  }),
});
