import { test, expect } from "@playwright/test";
import { CartPage } from "../../src/pages/cart.page";

test.describe("Categories - UI", () => {
  test("categories page shows multiple category headings with books @regression", async ({
    page,
  }) => {
    await page.goto("/store/categories/");

    for (const category of ["Walk", "Debate", "Congress", "Discussion", "Green"]) {
      await expect(
        page.getByRole("heading", { name: category, level: 2 })
      ).toBeVisible();
    }

    await expect(page.locator("ul li").first()).toBeVisible();
  });

  test("book link in category navigates to its detail page @regression", async ({
    page,
  }) => {
    await page.goto("/store/categories/");

    const firstBookLink = page.locator("div.book a").first();
    const title = await firstBookLink.innerText();
    await firstBookLink.click();

    await expect(page).toHaveURL(/\/store\/books\/\d+/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  });

  test("add to cart from categories page updates cart counter @regression", async ({
    page,
  }) => {
    const cartPage = new CartPage(page);
    await page.goto("/store/categories/");

    await page.locator(".add-to-cart").first().click();
    await page.getByText("Book added to cart!").waitFor({ state: "visible" });

    await expect(cartPage.cartNavLink).toContainText("(1)");
  });
});
