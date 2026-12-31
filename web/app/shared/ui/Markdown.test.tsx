import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { Markdown } from "./Markdown";

afterEach(cleanup);

test("renders Markdown", () => {
  const { container } = render(<Markdown>{"## Title\n\n| a |\n| - |\n| b |"}</Markdown>);
  expect(container.querySelector("h2")?.textContent).toBe("Title");
  expect(container.querySelector("table")).toBeTruthy();
});

test("drops scripts, event handlers and unsafe links", () => {
  const { container } = render(
    <Markdown>
      {'<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">\n\n[click](javascript:alert(1))'}
    </Markdown>,
  );
  expect(container.querySelector("script, img, [onerror]")).toBeNull();
  expect(container.querySelector("a")?.getAttribute("href")).toBe("");
});
