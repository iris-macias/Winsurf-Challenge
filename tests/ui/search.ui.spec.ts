import { test, expect } from "@playwright/test";

test.describe("Search - UI", () => {
  test("search returns filtered results and navigates to /store/search @regression", async ({
    page,
  }) => {
    await page.goto("/store/books");
    await page.getByRole("textbox", { name: "Search books..." }).fill("population");
    await page.getByRole("button", { name: "Search" }).click();
    await page.waitForURL(/\/store\/search/);

    await expect(
      page.getByRole("heading", { name: /Search Results for/i })
    ).toBeVisible();
    const count = await page.locator("div.book").count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(50);
  });

  test("search is case-insensitive @regression", async ({ page }) => {
    await page.goto("/store/books");
    await page.getByRole("textbox", { name: "Search books..." }).fill("POPULATION");
    await page.getByRole("button", { name: "Search" }).click();
    await page.waitForURL(/\/store\/search/);

    const countUpper = await page.locator("div.book").count();

    await page.goto("/store/books");
    await page.getByRole("textbox", { name: "Search books..." }).fill("population");
    await page.getByRole("button", { name: "Search" }).click();
    await page.waitForURL(/\/store\/search/);

    const countLower = await page.locator("div.book").count();
    expect(countUpper).toBe(countLower);
  });

  test("search with no matching term shows empty results message @regression", async ({
    page,
  }) => {
    await page.goto("/store/books");
    await page.getByRole("textbox", { name: "Search books..." }).fill("xyznotexistent99");
    await page.getByRole("button", { name: "Search" }).click();
    await page.waitForURL(/\/store\/search/);

    await expect(page.locator("div.book")).toHaveCount(0);
    await expect(
      page.getByText("No books found matching your query.")
    ).toBeVisible();
  });

  test("empty search query shows no results message @regression", async ({ page }) => {
    await page.goto("/store/search?q=");

    await expect(
      page.getByText("No books found matching your query.")
    ).toBeVisible();
    await expect(page.locator("div.book")).toHaveCount(0);
  });
});
