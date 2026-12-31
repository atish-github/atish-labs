import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  /** Kept in memory only, never in localStorage, so injected scripts find nothing stored. */
  accessToken: string | null;
  /** "unknown" until the refresh cookie has been tried once after a page load. */
  status: "unknown" | "signedIn" | "signedOut";
}

const initialState: AuthState = { accessToken: null, status: "unknown" };

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    signedIn: (_, { payload }: PayloadAction<string>): AuthState => ({
      accessToken: payload,
      status: "signedIn",
    }),
    signedOut: (): AuthState => ({ accessToken: null, status: "signedOut" }),
  },
});

export const { signedIn, signedOut } = authSlice.actions;
