import type { Locator, Page } from "@playwright/test";

export interface CheckoutDetails {
  name: string;
  email: string;
  address: string;
  mode?: "guest" | "account";
}

export class CheckoutPage {
  readonly page: Page;
  readonly backToCartLink: Locator;
  readonly emptyState: Locator;
  readonly browseProductsLink: Locator;
  readonly guestModeRadio: Locator;
  readonly accountModeRadio: Locator;
  readonly loginLink: Locator;
  readonly errorMessage: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly addressInput: Locator;
  readonly submitButton: Locator;
  readonly total: Locator;
  readonly confirmationCard: Locator;
  readonly viewOrdersLink: Locator;
  readonly shopMoreLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.backToCartLink = page.getByTestId("checkout-back-cart-link");
    this.emptyState = page.getByTestId("checkout-empty-state");
    this.browseProductsLink = page.getByTestId("checkout-browse-products-link");
    this.guestModeRadio = page.getByTestId("checkout-mode-guest-radio");
    this.accountModeRadio = page.getByTestId("checkout-mode-account-radio");
    this.loginLink = page.getByTestId("checkout-login-link");
    this.errorMessage = page.getByTestId("checkout-error-message");
    this.nameInput = page.getByTestId("checkout-name-input");
    this.emailInput = page.getByTestId("checkout-email-input");
    this.addressInput = page.getByTestId("checkout-address-input");
    this.submitButton = page.getByTestId("checkout-submit-button");
    this.total = page.getByTestId("checkout-total");
    this.confirmationCard = page.getByTestId("checkout-confirmation-card");
    this.viewOrdersLink = page.getByTestId("checkout-view-orders-link");
    this.shopMoreLink = page.getByTestId("checkout-shop-more-link");
  }

  async goto(): Promise<void> {
    await this.page.goto("/checkout");
  }

  async fillDetails(details: CheckoutDetails): Promise<void> {
    if (details.mode === "guest") {
      await this.guestModeRadio.check();
    } else if (details.mode === "account") {
      await this.accountModeRadio.check();
    }
    await this.nameInput.fill(details.name);
    await this.emailInput.fill(details.email);
    await this.addressInput.fill(details.address);
  }

  async placeOrder(details: CheckoutDetails): Promise<void> {
    await this.fillDetails(details);
    await this.submitButton.click();
  }
}
