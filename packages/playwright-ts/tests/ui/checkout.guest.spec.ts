import { expect, guestTest } from "../../fixtures/ui.fixture";

guestTest.describe("Guest Checkout Flow", () => {
  guestTest.beforeAll(async () => {
    console.log("[guest-checkout] Suite starting");
  });

  guestTest.beforeEach(async ({ productsPage }) => {
    await productsPage.goto();
    await expect(productsPage.productsGrid).toBeVisible();
  });

  guestTest.afterEach(async ({ page }) => {
    await page.request.delete("/api/cart");
  });

  guestTest.afterAll(async () => {
    console.log("[guest-checkout] Suite finished");
  });

  guestTest(
    "completes checkout as a guest without signing in",
    async ({ productsPage, checkoutPage }) => {
      await guestTest.step("Add insulated tumbler to cart", async () => {
        await productsPage.addToCart("insulated-tumbler");
        await expect(productsPage.feedbackBanner).toContainText(
          "Alpine Insulated Tumbler"
        );
      });

      await guestTest.step("Navigate to checkout as guest", async () => {
        await checkoutPage.goto();
        await expect(checkoutPage.guestModeRadio).toBeChecked();
        await expect(checkoutPage.accountModeRadio).toBeDisabled();
        await expect(checkoutPage.loginLink).toBeVisible();
      });

      await guestTest.step("Submit guest shipping details", async () => {
        await checkoutPage.placeOrder({
          name: "Guest Shopper",
          email: "guest.buyer@example.com",
          address: "742 Evergreen Terrace, Springfield, IL 62704",
          mode: "guest",
        });
      });

      await guestTest.step("Verify guest order confirmation", async () => {
        await expect(checkoutPage.confirmationCard).toBeVisible();
        await expect(checkoutPage.confirmationCard).toContainText(
          /ORD-\d+/i
        );
        await expect(checkoutPage.confirmationCard).toContainText(
          "Guest Checkout"
        );
        await expect(checkoutPage.confirmationCard).toContainText(
          "guest.buyer@example.com"
        );
      });
    }
  );
});
