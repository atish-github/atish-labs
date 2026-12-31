import { expect, test } from "@playwright/test";
import { expectSoundPage } from "./helpers";

for (const [path, heading] of [
  ["/", /I build web applications/],
  ["/about", "About me"],
  ["/blog", "Blog"],
  ["/labs", "Labs"],
  ["/contact", "Contact"],
  ["/admin/login", "Log in"],
] as const) {
  test(`${path} is sound`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(page.getByText("Loading posts…")).toHaveCount(0);
    await expectSoundPage(page);
    expect(errors).toEqual([]);
  });
}

test("the navigation works", async ({ page, viewport }) => {
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  if (viewport!.width < 700) await menu.click();
  else await expect(menu).toBeHidden();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "About me" })).toBeVisible();
});

test("a new site already has its first post", async ({ page }) => {
  await page.goto("/blog/underscore-in-spring-data-jpa-method-names");
  await expect(page.getByRole("heading", { level: 2, name: "The three tables" })).toBeVisible();
  await expectSoundPage(page);
});

test("the footer counts a visitor once", async ({ page }) => {
  const count = page.getByText(/^Visitors: \d+ total, \d+ today$/);
  await page.goto("/");
  const first = await count.textContent();
  await page.reload();
  await expect(count).toHaveText(first!);
  await expectSoundPage(page);
});

test("an unknown post says so", async ({ page }) => {
  await page.goto("/blog/no-such-post");
  await expect(page.getByRole("heading", { level: 1, name: "Post not found" })).toBeVisible();
});

test("the admin area sends visitors to the login page", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("the theme button switches the theme and remembers it", async ({ page, colorScheme }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const light = "rgb(247, 247, 245)";
  const dark = "rgb(38, 38, 36)";
  const [system, other, otherName, systemName] =
    colorScheme === "dark" ? [dark, light, "light", "dark"] : [light, dark, "dark", "light"];

  await page.goto("/");
  expect(await background()).toBe(system);
  await page.getByRole("button", { name: `Switch to ${otherName} theme` }).click();
  expect(await background()).toBe(other);
  await expectSoundPage(page);

  await page.goto("/about");
  expect(await background()).toBe(other);
  await page.getByRole("button", { name: `Switch to ${systemName} theme` }).click();
  expect(await background()).toBe(system);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();
  expect(errors).toEqual([]);
});
