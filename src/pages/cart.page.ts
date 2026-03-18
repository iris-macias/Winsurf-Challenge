import { Page, Locator } from "@playwright/test";

export class CartPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly cartNavLink: Locator;
  readonly cartRows: Locator;
  readonly totalAmount: Locator;
  readonly emailInput: Locator;
  readonly addressInput: Locator;
  readonly creditCardInput: Locator;
  readonly expirationInput: Locator;
  readonly securityCodeInput: Locator;
  readonly deliveryTypeSelect: Locator;
  readonly purchaseHeading: Locator;
  readonly purchaseButton: Locator;
  readonly deleteButtons: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.locator("h2");
    this.cartNavLink = page.getByTestId("cart-menu");
    this.cartRows = page.locator("table tbody tr");
    this.totalAmount = page.locator("table tfoot strong").last();
    this.emailInput = page.getByRole("textbox", { name: "Email:" });
    this.addressInput = page.getByRole("textbox", { name: "Address:" });
    this.creditCardInput = page.getByRole("textbox", { name: "Credit Card Number:" });
    this.expirationInput = page.getByPlaceholder("MM/YY");
    this.securityCodeInput = page.getByRole("textbox", { name: "Card Security Code:" });
    this.deliveryTypeSelect = page.getByRole("combobox", { name: "Delivery Type:" });
    this.purchaseHeading = page.getByRole("heading", { name: "Purchase" });
    this.purchaseButton = page.getByRole("button", { name: "Purchase" });
    this.deleteButtons = page.locator("table tbody tr td:last-child button");
  }

  async goto() {
    await this.page.goto("/store/cart/");
  }

  async isLoaded() {
    await this.heading.waitFor({ state: "visible" });
  }

  async getCartCount(): Promise<string> {
    return (await this.cartNavLink.innerText()).replace(/[^0-9]/g, "");
  }

  async getRowCount(): Promise<number> {
    return this.cartRows.count();
  }

  async getTotalText(): Promise<string> {
    return this.totalAmount.innerText();
  }
}
