import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { afterEach, expect, test, vi } from "vitest";
import { makeStore } from "../../store";
import { StatusCard } from "./StatusCard";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderCard() {
  render(
    <Provider store={makeStore()}>
      <StatusCard />
    </Provider>,
  );
}

const up = () =>
  Response.json({ status: "UP", databaseTime: "2026-12-30T09:00:00Z" });

test("shows that the API and database are up", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => up()));
  renderCard();
  expect(await screen.findByText(/API and database are up/)).toBeTruthy();
});

test("shows a failure, and recovers when checked again", async () => {
  const fetch = vi.fn(async () => new Response(null, { status: 502 }));
  vi.stubGlobal("fetch", fetch);
  renderCard();
  expect(await screen.findByText(/not reachable/)).toBeTruthy();

  fetch.mockImplementation(async () => up());
  fireEvent.click(screen.getByRole("button", { name: "Check again" }));
  expect(await screen.findByText(/API and database are up/)).toBeTruthy();
});
