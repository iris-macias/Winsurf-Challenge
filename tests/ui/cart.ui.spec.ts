import { test, expect, request as playwrightRequest } from "@playwright/test";
import { HomePage } from "../../src/pages/home.page";
import { BookDetailPage } from "../../src/pages/book-detail.page";
import { CartPage } from "../../src/pages/cart.page";

test.describe.configure({ mode: "serial" });

test.describe("Cart - UI", () => {
  test("adding a book from its detail page updates the cart counter @critical @regression", async ({
    page,
  }) => {
    test.setTimeout(60000);

    const homePage = new HomePage(page);
    const detailPage = new BookDetailPage(page);
    const cartPage = new CartPage(page);

    await homePage.goto();
    await homePage.isLoaded();

    await homePage.clickFirstBook();
    await detailPage.isLoaded();

    const addToCartButton = page.getByText("ADD TO CART");
    await addToCartButton.waitFor({ state: "visible" });
    await addToCartButton.click();
    await page.getByText("Book added to cart!").waitFor({ state: "visible" });

    await expect(cartPage.cartNavLink).toContainText("(1)");
  });

  test("cart page shows the book that was added @critical @regression", async ({ page }) => {
    test.setTimeout(60000);

    const homePage = new HomePage(page);
    const detailPage = new BookDetailPage(page);
    const cartPage = new CartPage(page);

    await homePage.goto();
    await homePage.isLoaded();

    const bookTitle = await homePage.clickFirstBook();
    await detailPage.isLoaded();

    const addToCartButton = page.getByText("ADD TO CART");
    await addToCartButton.waitFor({ state: "visible" });
    await addToCartButton.click();
    await page.getByText("Book added to cart!").waitFor({ state: "visible" });

    await cartPage.cartNavLink.click();
    await cartPage.isLoaded();

    await expect(page).toHaveURL(/\/store\/cart\//);
    await expect(cartPage.heading).toHaveText("Your Cart");
    await expect(page.locator("table")).toContainText(bookTitle);
    await expect(cartPage.totalAmount).toBeVisible();
  });

  test("cart page shows purchase form when cart has items @critical @regression", async ({
    page,
  }) => {
    test.setTimeout(60000);

    const homePage = new HomePage(page);
    const detailPage = new BookDetailPage(page);
    const cartPage = new CartPage(page);

    await homePage.goto();
    await homePage.isLoaded();

    await homePage.clickFirstBook();
    await detailPage.isLoaded();
    const addToCartButton = page.getByText("ADD TO CART");
    await addToCartButton.waitFor({ state: "visible" });
    await addToCartButton.click();
    await page.getByText("Book added to cart!").waitFor({ state: "visible" });

    await cartPage.cartNavLink.click();
    await cartPage.isLoaded();

    await expect(cartPage.emailInput).toBeVisible();
    await expect(cartPage.addressInput).toBeVisible();
    await expect(cartPage.purchaseButton).toBeVisible();
  });

  test("adds the 3 cheapest books to the cart @regression", async ({ page }) => {
    const screenshotsDir = "docs/screenshots/cheapest-3-books";

    const apiCtx = await playwrightRequest.newContext({
      baseURL: process.env.API_BASE_URL?.replace(/\/?$/, "/"),
      httpCredentials: {
        username: process.env.ADMIN_USER ?? "",
        password: process.env.ADMIN_PASSWORD ?? "",
      },
    });

    const response = await apiCtx.get("books");
    expect(response.status()).toBe(200);

    const books: Array<{ id: number; title: string; price: number }> =
      await response.json();
    await apiCtx.dispose();

    const cheapest3 = [...books].sort((a, b) => a.price - b.price).slice(0, 3);

    const cartPage = new CartPage(page);

    await page.goto("/store/books");
    await page.screenshot({
      path: `${screenshotsDir}/01-book-listing.png`,
      fullPage: true,
    });

    for (let i = 0; i < cheapest3.length; i++) {
      const book = cheapest3[i];
      const step = i + 2;

      await page.goto(`/store/books/${book.id}`);
      await page.screenshot({
        path: `${screenshotsDir}/0${step}a-book-detail-${book.id}-price-$${book.price}.png`,
      });

      await page.getByText("ADD TO CART").click();
      await page.getByText("Book added to cart!").waitFor({ state: "visible" });

      await page.screenshot({
        path: `${screenshotsDir}/0${step}b-after-add-book-${book.id}-cart-counter.png`,
      });
    }

    await cartPage.cartNavLink.click();
    await cartPage.isLoaded();

    await expect(cartPage.cartRows).toHaveCount(3);
    for (const book of cheapest3) {
      await expect(page.locator("table")).toContainText(book.title);
    }

    await page.screenshot({
      path: `${screenshotsDir}/06-final-cart-3-cheapest-books.png`,
      fullPage: true,
    });
  });

  test("cart is empty on a fresh session @regression", async ({ page }) => {
    const cartPage = new CartPage(page);

    await cartPage.goto();
    await cartPage.isLoaded();

    await expect(cartPage.heading).toHaveText("Your Cart");
    await expect(cartPage.cartRows).toHaveCount(0);
    await expect(cartPage.cartNavLink).toContainText("(0)");
    await expect(cartPage.purchaseHeading).not.toBeVisible();
  });

  test("delete button removes the book from the cart @regression", async ({ page }) => {
    const cartPage = new CartPage(page);

    await page.goto("/store/books/1");
    await page.getByText("ADD TO CART").click();
    await page.getByText("Book added to cart!").waitFor({ state: "visible" });

    await cartPage.goto();
    await cartPage.isLoaded();
    await expect(cartPage.cartRows).toHaveCount(1);

    page.once("dialog", (dialog) => dialog.accept());
    await cartPage.deleteButtons.first().click();
    await page.waitForLoadState("networkidle");

    await expect(cartPage.cartRows).toHaveCount(0);
    await expect(cartPage.cartNavLink).toContainText("(0)");
  });

  test("cart returns to empty state after last item is removed @regression", async ({ page }) => {
    const cartPage = new CartPage(page);

    await page.goto("/store/books/2");
    await page.getByText("ADD TO CART").click();
    await page.getByText("Book added to cart!").waitFor({ state: "visible" });

    await cartPage.goto();
    await cartPage.isLoaded();

    page.once("dialog", (dialog) => dialog.accept());
    await cartPage.deleteButtons.first().click();
    await page.waitForLoadState("networkidle");

    await expect(cartPage.cartRows).toHaveCount(0);
    await expect(cartPage.purchaseHeading).not.toBeVisible();
  });

  test("delivery type dropdown has NORMAL and EXPEDITE options @regression", async ({ page }) => {
    const cartPage = new CartPage(page);

    await page.goto("/store/books/1");
    await page.getByText("ADD TO CART").click();
    await page.getByText("Book added to cart!").waitFor({ state: "visible" });

    await cartPage.goto();
    await cartPage.isLoaded();

    await expect(cartPage.deliveryTypeSelect).toBeVisible();
    await expect(cartPage.deliveryTypeSelect).toHaveValue("NORMAL");
    const options = await cartPage.deliveryTypeSelect.locator("option").allTextContents();
    expect(options).toEqual(["NORMAL", "EXPEDITE"]);
  });

  test("purchase button is present and clickable when cart has items @regression", async ({ page }) => {
    const cartPage = new CartPage(page);

    await page.goto("/store/books/1");
    await page.getByText("ADD TO CART").click();
    await page.getByText("Book added to cart!").waitFor({ state: "visible" });

    await cartPage.goto();
    await cartPage.isLoaded();

    await expect(cartPage.purchaseButton).toBeVisible();
    await expect(cartPage.purchaseButton).toBeEnabled();
    await cartPage.purchaseButton.click();
    await expect(page).not.toHaveURL(/error/);
  });
});
