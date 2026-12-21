import { test as base, expect } from "@playwright/test";
import { CheckoutPage } from "../pages/CheckoutPage";
import { LoginPage } from "../pages/LoginPage";
import { OrdersPage } from "../pages/OrdersPage";
import { PlaygroundPage } from "../pages/PlaygroundPage";
import { ProductsPage } from "../pages/ProductsPage";
import { AUTH_FILE } from "../playwright.config";

export interface PageObjectFixtures {
  loginPage: LoginPage;
  productsPage: ProductsPage;
  checkoutPage: CheckoutPage;
  ordersPage: OrdersPage;
  playgroundPage: PlaygroundPage;
}

const pageObjectFixtures = {
  loginPage: async (
    { page }: { page: import("@playwright/test").Page },
    use: (r: LoginPage) => Promise<void>
  ) => {
    await use(new LoginPage(page));
  },
  productsPage: async (
    { page }: { page: import("@playwright/test").Page },
    use: (r: ProductsPage) => Promise<void>
  ) => {
    await use(new ProductsPage(page));
  },
  checkoutPage: async (
    { page }: { page: import("@playwright/test").Page },
    use: (r: CheckoutPage) => Promise<void>
  ) => {
    await use(new CheckoutPage(page));
  },
  ordersPage: async (
    { page }: { page: import("@playwright/test").Page },
    use: (r: OrdersPage) => Promise<void>
  ) => {
    await use(new OrdersPage(page));
  },
  playgroundPage: async (
    { page }: { page: import("@playwright/test").Page },
    use: (r: PlaygroundPage) => Promise<void>
  ) => {
    await use(new PlaygroundPage(page));
  },
};

export const guestTest = base
  .extend<PageObjectFixtures>(pageObjectFixtures)
  .extend({
    storageState: { cookies: [], origins: [] },
  });

export const authTest = base
  .extend<PageObjectFixtures>(pageObjectFixtures)
  .extend({
    storageState: AUTH_FILE,
  });

export { expect };
