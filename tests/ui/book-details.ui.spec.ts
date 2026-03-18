import { test, expect } from "@playwright/test";
import { HomePage } from "../../src/pages/home.page";
import { BookDetailPage } from "../../src/pages/book-detail.page";

test.describe("Book Detail Page - UI", () => {
  test("clicking a book on the home page navigates to its detail page @regression", async ({
    page,
  }) => {
    const homePage = new HomePage(page);
    const detailPage = new BookDetailPage(page);

    await homePage.goto();
    await homePage.isLoaded();

    const bookTitle = await homePage.clickFirstBook();

    await detailPage.isLoaded();

    await expect(page).toHaveURL(/\/store\/books\/\d+/);
    await expect(detailPage.heading).toHaveText(bookTitle);
    await expect(detailPage.summary).toBeVisible();
    await expect(detailPage.authors).toBeVisible();
    await expect(detailPage.pages).toBeVisible();
  });

  test("back to books link returns to the listing page @regression", async ({ page }) => {
    const detailPage = new BookDetailPage(page);

    await page.goto("/store/books/5");
    await detailPage.isLoaded();

    await detailPage.backLink.click();

    await expect(page).toHaveURL(/\/store\/books$/);
    await expect(page.getByRole("heading", { name: "All Books" })).toBeVisible();
  });
});
