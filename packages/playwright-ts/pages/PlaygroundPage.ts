import type { FrameLocator, Locator, Page } from "@playwright/test";

export class PlaygroundPage {
  readonly page: Page;
  readonly alertButton: Locator;
  readonly confirmButton: Locator;
  readonly promptButton: Locator;
  readonly dialogResult: Locator;
  readonly invoiceNewTabLink: Locator;
  readonly protectedAdminLink: Locator;
  readonly iframeStatus: Locator;
  readonly paymentIframe: FrameLocator;
  readonly iframeCardInput: Locator;
  readonly iframeSubmitButton: Locator;
  readonly iframePaymentStatus: Locator;
  readonly iframePaymentError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.alertButton = page.getByTestId("playground-alert-button");
    this.confirmButton = page.getByTestId("playground-confirm-button");
    this.promptButton = page.getByTestId("playground-prompt-button");
    this.dialogResult = page.getByTestId("playground-dialog-result");
    this.invoiceNewTabLink = page.getByTestId("playground-invoice-newtab-link");
    this.protectedAdminLink = page.getByTestId("playground-protected-admin-link");
    this.iframeStatus = page.getByTestId("playground-iframe-status");

    this.paymentIframe = page.frameLocator(
      '[data-testid="playground-payment-iframe"]'
    );
    this.iframeCardInput = this.paymentIframe.getByTestId(
      "payment-widget-card-input"
    );
    this.iframeSubmitButton = this.paymentIframe.getByTestId(
      "payment-widget-submit-button"
    );
    this.iframePaymentStatus = this.paymentIframe.getByTestId(
      "payment-widget-status"
    );
    this.iframePaymentError = this.paymentIframe.getByTestId(
      "payment-widget-error"
    );
  }

  async goto(): Promise<void> {
    await this.page.goto("/qa-playground");
  }

  async submitPaymentCard(cardNumber: string): Promise<void> {
    await this.iframeCardInput.fill(cardNumber);
    await this.iframeSubmitButton.click();
  }
}
