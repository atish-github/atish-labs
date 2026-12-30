import { expect, test } from "@playwright/test";
import { expectSoundPage } from "./helpers";

for (const [path, heading] of [
  ["/", /I build web applications/],
  ["/about", "About me"],
  ["/blog", "Blog"],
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
  if (viewport!.width < 600) await menu.click();
  else await expect(menu).toBeHidden();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "About me" })).toBeVisible();
});

test("an unknown post says so", async ({ page }) => {
  await page.goto("/blog/no-such-post");
  await expect(page.getByRole("heading", { level: 1, name: "Post not found" })).toBeVisible();
});

test("the admin area sends visitors to the login page", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});
