import type { Locator, Page } from "@playwright/test";

export class OrdersPage {
  readonly page: Page;
  readonly table: Locator;
  readonly tableRows: Locator;
  readonly prevButton: Locator;
  readonly nextButton: Locator;
  readonly pageIndicator: Locator;

  constructor(page: Page) {
    this.page = page;
    this.table = page.getByTestId("orders-table");
    this.tableRows = this.table.locator("tbody tr");
    this.prevButton = page.getByTestId("orders-prev-button");
    this.nextButton = page.getByTestId("orders-next-button");
    this.pageIndicator = page.getByTestId("orders-page-indicator");
  }

  async goto(): Promise<void> {
    await this.page.goto("/orders");
  }

  orderRow(orderNumber: string): Locator {
    return this.page.getByTestId(`orders-row-${orderNumber}`);
  }

  async goToNextPage(): Promise<void> {
    await this.nextButton.click();
  }

  async goToPrevPage(): Promise<void> {
    await this.prevButton.click();
  }
}
