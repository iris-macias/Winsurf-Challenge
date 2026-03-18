import { Page, Locator } from "@playwright/test";

export class BookDetailPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly summary: Locator;
  readonly authors: Locator;
  readonly pages: Locator;
  readonly backLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.locator("h1");
    this.summary = page.locator('[data-testid="summary"]');
    this.authors = page.locator('[data-testid="authors"]');
    this.pages = page.locator('[data-testid="pages"]');
    this.backLink = page.getByRole("link", { name: "< Back to Books" });
  }

  async isLoaded() {
    await this.heading.waitFor({ state: "visible" });
  }
}
