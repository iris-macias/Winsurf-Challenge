import { test, expect } from "@playwright/test";

test.describe("Authors - UI", () => {
  test("authors page groups books by author with headings @regression", async ({
    page,
  }) => {
    await page.goto("/store/authors/");

    const headings = page.getByRole("heading", { level: 2 });
    const count = await headings.count();
    expect(count).toBeGreaterThanOrEqual(15);

    await expect(page.locator("ul li").first()).toBeVisible();
  });

  test("Brad Harris section shows his books @regression", async ({ page }) => {
    await page.goto("/store/authors/");

    await expect(
      page.getByRole("heading", { name: "Brad Harris", level: 2 })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Grow whom offer well/ }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Collection seat else/ }).first()).toBeVisible();
  });

  test("book link in author section navigates to detail page @regression", async ({
    page,
  }) => {
    await page.goto("/store/authors/");

    const firstBookLink = page.locator("div.book a").first();
    const title = await firstBookLink.innerText();
    await firstBookLink.click();

    await expect(page).toHaveURL(/\/store\/books\/\d+/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  });
});
