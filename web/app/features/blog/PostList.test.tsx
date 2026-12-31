import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { afterEach, expect, test, vi } from "vitest";
import { makeStore } from "../../store";
import { PostList } from "./PostList";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const post = {
  slug: "first",
  title: "First post",
  topic: "Java",
  summary: "Short",
  publishedAt: "2026-12-30T09:00:00Z",
};
const page = (items: unknown[]) =>
  Response.json({ items, page: 0, totalPages: 1, totalItems: items.length });

function renderList() {
  render(
    <Provider store={makeStore()}>
      <MemoryRouter>
        <PostList />
      </MemoryRouter>
    </Provider>,
  );
}

test("links each post", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => page([post])));
  renderList();
  const link = await screen.findByRole("link", { name: "First post" });
  expect(link.getAttribute("href")).toBe("/blog/first");
});

test("says so when there are no posts", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => page([])));
  renderList();
  expect(await screen.findByText(/No posts yet/)).toBeTruthy();
});

test("recovers from a failed load", async () => {
  const fetch = vi.fn(async () => new Response(null, { status: 502 }));
  vi.stubGlobal("fetch", fetch);
  renderList();
  const retry = await screen.findByRole("button", { name: "Try again" });
  fetch.mockImplementation(async () => page([post]));
  fireEvent.click(retry);
  expect(await screen.findByText("First post")).toBeTruthy();
});
