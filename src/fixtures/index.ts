import { test as base } from "@playwright/test";
import { BookstoreApi } from "../api/bookstore.api";
import { HomePage } from "../pages/home.page";
import { CartPage } from "../pages/cart.page";

type Fixtures = {
  api: BookstoreApi;
  homePage: HomePage;
  cartPage: CartPage;
};

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new BookstoreApi(request));
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
});

export { expect } from "@playwright/test";
