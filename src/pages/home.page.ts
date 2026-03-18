import { Page, Locator } from "@playwright/test";

export class HomePage {
  readonly page: Page;
  readonly body: Locator;
  readonly firstBookLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.body = page.locator("body");
    this.firstBookLink = page.locator("div.book a").first();
  }

  async goto() {
    await this.page.goto("/");
  }

  async isLoaded() {
    await this.body.waitFor({ state: "visible" });
  }

  async clickFirstBook(): Promise<string> {
    const title = await this.firstBookLink.locator("div.title").innerText();
    await this.firstBookLink.click();
    return title;
  }
}