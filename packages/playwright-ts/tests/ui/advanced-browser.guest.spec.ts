import { env } from "../../config/env";
import { expect, guestTest } from "../../fixtures/ui.fixture";

guestTest.describe("Advanced Browser Interactions", () => {
  guestTest(
    "handles HTTP Basic Auth via httpCredentials",
    async ({ browser }) => {
      const context = await browser.newContext({
        baseURL: env.BASE_URL,
        httpCredentials: {
          username: env.BASIC_AUTH_USER,
          password: env.BASIC_AUTH_PASS,
        },
      });

      try {
        const page = await context.newPage();
        await page.goto("/protected-admin");
        await expect(page.getByTestId("protected-admin-card")).toBeVisible();
        await expect(page.getByRole("heading", { level: 1 })).toContainText(
          "Protected Admin Console"
        );
      } finally {
        await context.close();
      }
    }
  );

  guestTest(
    "handles native alert, confirm, and prompt dialogs",
    async ({ page, playgroundPage }) => {
      await playgroundPage.goto();

      // Alert
      page.once("dialog", async (dialog) => {
        expect(dialog.type()).toBe("alert");
        expect(dialog.message()).toContain("Hello from QA Playground alert!");
        await dialog.accept();
      });
      await playgroundPage.alertButton.click();
      await expect(playgroundPage.dialogResult).toHaveText(
        "Alert acknowledged"
      );

      // Confirm (accept)
      page.once("dialog", async (dialog) => {
        expect(dialog.type()).toBe("confirm");
        await dialog.accept();
      });
      await playgroundPage.confirmButton.click();
      await expect(playgroundPage.dialogResult).toHaveText("Confirm accepted");

      // Prompt (custom text)
      page.once("dialog", async (dialog) => {
        expect(dialog.type()).toBe("prompt");
        await dialog.accept("custom-qa-token");
      });
      await playgroundPage.promptButton.click();
      await expect(playgroundPage.dialogResult).toHaveText(
        "Prompt value: custom-qa-token"
      );
    }
  );

  guestTest(
    "interacts with embedded iframe payment widget",
    async ({ playgroundPage }) => {
      await playgroundPage.goto();

      await playgroundPage.submitPaymentCard("4242424242424242");

      await expect(playgroundPage.iframePaymentStatus).toBeVisible();
      await expect(playgroundPage.iframeStatus).toContainText("4242");
    }
  );

  guestTest(
    "verifies new tab opened via target=_blank",
    async ({ context, playgroundPage }) => {
      await playgroundPage.goto();

      const [newTab] = await Promise.all([
        context.waitForEvent("page"),
        playgroundPage.invoiceNewTabLink.click(),
      ]);

      await newTab.waitForLoadState();
      await expect(newTab).toHaveURL(/\/invoice\/preview/);
      await expect(newTab.getByTestId("invoice-preview-card")).toBeVisible();
      await expect(newTab.getByTestId("invoice-items-table")).toContainText(
        "Aero Wireless Headphones"
      );
      await newTab.close();
    }
  );

  guestTest(
    "loops across paginated table pages on /orders",
    async ({ ordersPage }) => {
      await ordersPage.goto();
      await expect(ordersPage.table).toBeVisible();

      let totalRowsSeen = 0;
      let pagesVisited = 0;

      while (true) {
        await expect(ordersPage.table).not.toContainText("Loading orders...");
        await expect(ordersPage.pageIndicator).toHaveText(/Page \d+ of \d+/i);
        const rowCount = await ordersPage.tableRows.count();
        expect(rowCount).toBeGreaterThan(0);
        totalRowsSeen += rowCount;
        pagesVisited += 1;

        const isNextDisabled = await ordersPage.nextButton.isDisabled();
        if (isNextDisabled) break;

        const currentIndicator = await ordersPage.pageIndicator.innerText();
        await ordersPage.goToNextPage();
        await expect(ordersPage.pageIndicator).not.toHaveText(currentIndicator);
      }

      expect(pagesVisited).toBeGreaterThanOrEqual(3);
      expect(totalRowsSeen).toBeGreaterThanOrEqual(25);
    }
  );
});
