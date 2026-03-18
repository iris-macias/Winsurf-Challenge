import { test, expect } from "@playwright/test";
import { HomePage } from "../../src/pages/home.page";

test("home page loads successfully @smoke", async ({ page }) => {
  const homePage = new HomePage(page);

  await homePage.goto();
  await homePage.isLoaded();

  await expect(page).toHaveURL(/127\.0\.0\.1:5000|localhost:5000/);
});