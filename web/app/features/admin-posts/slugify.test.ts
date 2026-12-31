import { expect, test } from "vitest";
import { slugify } from "./slugify";

test.each([
  ["Why Spring? Part 2", "why-spring-part-2"],
  ["  Café -- notes ", "cafe-notes"],
  ["???", ""],
])("%s", (title, slug) => {
  expect(slugify(title)).toBe(slug);
});
