import { test, expect } from "@playwright/test";
import { CartPage } from "../../src/pages/cart.page";

test.describe("Navigation - UI", () => {
  test("all nav links navigate to the correct pages @regression", async ({ page }) => {
    await page.goto("/store/books/1");

    const nav = page.locator("nav");

    await nav.getByRole("link", { name: "Books" }).click();
    await expect(page).toHaveURL(/\/store\/books$/);
    await expect(page.getByRole("heading", { name: "All Books" })).toBeVisible();

    await nav.getByRole("link", { name: "Categories" }).click();
    await expect(page).toHaveURL(/\/store\/categories/);
    await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();

    await nav.getByRole("link", { name: "Authors" }).click();
    await expect(page).toHaveURL(/\/store\/authors/);
    await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();

    await page.getByTestId("cart-menu").click();
    await expect(page).toHaveURL(/\/store\/cart/);
    await expect(page.getByRole("heading", { name: "Your Cart" })).toBeVisible();
  });

  test("cart counter is visible and consistent across pages @regression", async ({
    page,
  }) => {
    const cartPage = new CartPage(page);

    await page.goto("/store/books");
    await expect(cartPage.cartNavLink).toContainText("(0)");

    await page.locator(".add-to-cart").first().click();
    await page.getByText("Book added to cart!").waitFor({ state: "visible" });

    await expect(cartPage.cartNavLink).toContainText("(1)");

    await page.goto("/store/books/1");
    await expect(cartPage.cartNavLink).toContainText("(1)");

    await page.goto("/store/categories/");
    await expect(cartPage.cartNavLink).toContainText("(1)");
  });
});
