import { expect, test } from "@playwright/test";
import { expectSoundPage } from "./helpers";

// One long test: each login counts towards the rate limit
test("a message is read, and a post goes live and is deleted", async ({ page }, info) => {
  const id = `${info.project.name}-${Date.now()}`;
  const message = `Please write about filters ${id}`;

  await test.step("a visitor sends a message", async () => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText("Write a message")).toBeVisible();
    await page.getByLabel("Type").selectOption({ label: "Content request" });
    await page.getByLabel("Message", { exact: true }).fill(message);
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText("Your message has been sent")).toBeVisible();
  });

  await test.step("the admin logs in and stays logged in after a reload", async () => {
    await page.goto("/admin");
    await page.getByLabel("User name").fill("admin");
    await page.getByLabel("Password").fill("e2e-only-password");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Posts" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Posts" })).toBeVisible();
  });

  await test.step("opening the message marks it read", async () => {
    await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: /Inbox/ }).click();
    await page.getByRole("navigation", { name: "Filter" }).getByRole("link", { name: "Unread" }).click();
    await expect(page).toHaveURL(/show=unread/);
    const item = page.getByRole("listitem").filter({ hasText: message });
    await expect(item.getByText("New", { exact: true })).toBeVisible();
    await expectSoundPage(page);
    await item.locator("summary").click();
    await expect(item.getByText("New", { exact: true })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox" })).toBeVisible();
    await expect(page.getByText("Loading messages…")).toHaveCount(0);
    await expect(page.getByText(message)).toHaveCount(0);
  });

  await test.step("a draft is saved, then published", async () => {
    await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Posts" }).click();
    await page.getByRole("link", { name: "New post" }).click();
    await page.getByLabel("Title").fill(`Post ${id}`);
    await expect(page.getByLabel("Address")).toHaveValue(`post-${id}`);
    await page.getByLabel("Topic").fill("Testing");
    await page.getByLabel("Summary").fill("A short summary");
    await page.getByLabel("Text (Markdown)").fill("## Part one\n\nHello **there**.");
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Edit post" })).toBeVisible();
    await expectSoundPage(page);
    await page.getByRole("button", { name: "Publish" }).click();
    await expect(page.getByText("Published.")).toBeVisible();
  });

  await test.step("visitors see it at once", async () => {
    await page.getByRole("link", { name: "View post" }).click();
    await expect(page.getByRole("heading", { level: 1, name: `Post ${id}` })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Part one" })).toBeVisible();
    await expect(page).toHaveTitle(`Post ${id} | Atish Labs`);
    await expectSoundPage(page);
    await page.getByRole("link", { name: "All posts" }).click();
    await expect(page.getByRole("link", { name: `Post ${id}` })).toBeVisible();
    await expectSoundPage(page);
  });

  await test.step("the post is deleted", async () => {
    await page.goto("/admin");
    await expect(page.getByRole("link", { name: `Post ${id}` })).toBeVisible();
    await expectSoundPage(page);
    await page.getByRole("link", { name: `Post ${id}` }).click();
    await page.getByRole("button", { name: "Delete" }).click();
    await expectSoundPage(page);
    await page.getByRole("button", { name: "Delete post" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Posts" })).toBeVisible();
    await expect(page.getByRole("link", { name: `Post ${id}` })).toHaveCount(0);
  });

  await test.step("logging out closes the admin area", async () => {
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});
