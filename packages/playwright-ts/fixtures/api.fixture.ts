import {
  test as base,
  expect,
  request as playwrightRequest,
} from "@playwright/test";
import { env } from "../config/env";

export const apiTest = base.extend({
  request: async ({}, use) => {
    const context = await playwrightRequest.newContext({
      baseURL: env.BASE_URL,
      extraHTTPHeaders: {
        "Content-Type": "application/json",
      },
    });

    const loginRes = await context.post("/api/auth/login", {
      data: {
        email: env.TEST_USER_EMAIL,
        password: env.TEST_USER_PASSWORD,
      },
    });

    if (!loginRes.ok()) {
      const body = await loginRes.text();
      await context.dispose();
      throw new Error(
        `API fixture login failed (${loginRes.status()}): ${body}`
      );
    }

    try {
      await use(context);
    } finally {
      await context.dispose();
    }
  },
});

export { expect };
