import { env } from "../../config/env";
import { authTest, expect } from "../../fixtures/ui.fixture";

authTest.describe("Authenticated Checkout Flow", () => {
  authTest.beforeAll(async () => {
    console.log("[auth-checkout] Suite starting");
  });

  authTest.beforeEach(async ({ productsPage }) => {
    await productsPage.goto();
    await expect(productsPage.productsGrid).toBeVisible();
  });

  authTest.afterEach(async ({ page }) => {
    await page.request.delete("/api/cart");
  });

  authTest.afterAll(async () => {
    console.log("[auth-checkout] Suite finished");
  });

  authTest(
    "completes checkout using pre-authenticated account state",
    async ({ productsPage, checkoutPage }) => {
      await authTest.step("Add desk mat to cart", async () => {
        await productsPage.addToCart("leather-desk-mat");
        await expect(productsPage.feedbackBanner).toContainText(
          "Minimalist Leather Desk Mat"
        );
      });

      await authTest.step("Verify account checkout is pre-selected", async () => {
        await checkoutPage.goto();
        await expect(checkoutPage.accountModeRadio).toBeEnabled();
        await expect(checkoutPage.accountModeRadio).toBeChecked();
        await expect(checkoutPage.emailInput).toHaveValue(env.TEST_USER_EMAIL);
      });

      await authTest.step("Place order with shipping address", async () => {
        await checkoutPage.addressInput.fill(
          "100 Market Street, San Francisco, CA 94105"
        );
        await checkoutPage.submitButton.click();
      });

      await authTest.step("Verify account order confirmation", async () => {
        await expect(checkoutPage.confirmationCard).toBeVisible();
        await expect(checkoutPage.confirmationCard).toContainText(
          /ORD-\d+/i
        );
        await expect(checkoutPage.confirmationCard).toContainText(
          "Account Checkout"
        );
        await expect(checkoutPage.confirmationCard).toContainText(
          env.TEST_USER_EMAIL
        );
      });
    }
  );
});
