import path from "path";
import { authTest, expect } from "../../fixtures/ui.fixture";

const SAMPLE_FILE = path.resolve(
  __dirname,
  "../../fixtures/sample-engraving.txt"
);

authTest.describe("Elements & Assertions Showcase", () => {
  authTest(
    "exercises search, select, checkbox, radio, file upload, and soft/hard assertions",
    async ({ productsPage, ordersPage }) => {
      await productsPage.goto();
      await expect(productsPage.productsGrid).toBeVisible();

      // Search input + hard assertion
      await productsPage.search("Headphones");
      await expect(productsPage.productCard("wireless-headphones")).toBeVisible();
      await expect(
        productsPage.productCard("insulated-tumbler")
      ).not.toBeVisible();

      // Reset filters
      await productsPage.resetFiltersButton.click();
      await expect(productsPage.productsGrid).toBeVisible();

      // <select> dropdown filter
      await productsPage.selectCategory("Lifestyle");
      await expect(productsPage.productCard("insulated-tumbler")).toBeVisible();
      await expect(productsPage.productCard("ceramic-pour-over")).toBeVisible();

      // Checkbox: hide out-of-stock ceramic pour-over
      await productsPage.setInStockOnly(true);
      await expect(productsPage.inStockCheckbox).toBeChecked();
      await expect(
        productsPage.productCard("ceramic-pour-over")
      ).not.toBeVisible();
      await expect(productsPage.productCard("insulated-tumbler")).toBeVisible();

      // Radio button: sort products
      await productsPage.selectCategory("All");
      await productsPage.selectSort("price-asc");
      await expect(productsPage.sortRadio("price-asc")).toBeChecked();

      // File upload via setInputFiles
      await productsPage.uploadEngravingFile(SAMPLE_FILE);
      await expect(productsPage.engravingFilename).toContainText(
        "sample-engraving.txt"
      );

      // Soft assertions across non-blocking visual/metadata checks
      await expect.soft(productsPage.viewCartLink).toBeVisible();
      await expect.soft(productsPage.priceValue).toHaveText(/\$\d+/);

      // Regex matching on /orders
      await ordersPage.goto();
      await expect(ordersPage.table).toBeVisible();
      await expect(ordersPage.table.locator("thead")).toContainText(
        /Order #/i
      );
      await expect(ordersPage.tableRows.first()).toContainText(/ORD-\d+/i);
      await expect(ordersPage.pageIndicator).toHaveText(/Page \d+ of \d+/i);
    }
  );
});
