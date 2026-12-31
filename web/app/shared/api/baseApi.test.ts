import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { signedIn } from "../../features/auth/authSlice";
import { makeStore } from "../../store";
import { baseApi } from "./baseApi";

const api = baseApi.injectEndpoints({
  endpoints: (build) => ({ probe: build.query<{ ok: boolean }, number>({ query: (n) => `probe/${n}` }) }),
});

let refreshes: number;
let refreshWorks: boolean;

beforeEach(() => {
  refreshes = 0;
  refreshWorks = true;
  document.cookie = "XSRF-TOKEN=csrf";
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = new Request(input, init);
      if (request.url.endsWith("/api/auth/refresh")) {
        refreshes++;
        expect(request.headers.get("X-XSRF-TOKEN")).toBe("csrf");
        return refreshWorks
          ? Response.json({ accessToken: "fresh" })
          : new Response(null, { status: 401 });
      }
      return request.headers.get("Authorization") === "Bearer fresh"
        ? Response.json({ ok: true })
        : new Response(null, { status: 401 });
    }),
  );
});

afterEach(() => vi.unstubAllGlobals());

test("requests that expire together share one refresh", async () => {
  const store = makeStore();
  store.dispatch(signedIn("expired"));
  const results = await Promise.all(
    [1, 2, 3].map((n) => store.dispatch(api.endpoints.probe.initiate(n))),
  );
  expect(results.map((r) => r.data?.ok)).toEqual([true, true, true]);
  expect(refreshes).toBe(1);
  expect(store.getState().auth.accessToken).toBe("fresh");
});

test("a failed refresh signs out", async () => {
  refreshWorks = false;
  const store = makeStore();
  store.dispatch(signedIn("expired"));
  await store.dispatch(api.endpoints.probe.initiate(1));
  expect(store.getState().auth).toEqual({ accessToken: null, status: "signedOut" });
});

test("visitors never trigger a refresh", async () => {
  await makeStore().dispatch(api.endpoints.probe.initiate(1));
  expect(refreshes).toBe(0);
});
