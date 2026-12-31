import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { VisitorCount } from "./VisitorCount";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("records the visit and shows the counts", async () => {
  const fetch = vi.fn(async () => Response.json({ total: 1234, today: 5 }));
  vi.stubGlobal("fetch", fetch);
  render(<VisitorCount />);
  expect(await screen.findByText("Visitors: 1,234 total, 5 today")).toBeTruthy();
  expect(fetch).toHaveBeenCalledExactlyOnceWith("/api/visits", { method: "POST" });
});

test("shows nothing when the count is unavailable", async () => {
  const fetch = vi.fn(async () => new Response(null, { status: 500 }));
  vi.stubGlobal("fetch", fetch);
  const { container } = render(<VisitorCount />);
  await waitFor(() => expect(fetch).toHaveBeenCalled());
  await new Promise((resolve) => setTimeout(resolve));
  expect(container.textContent).toBe("");
});
