import fs from "fs";
import path from "path";
import { test as setup, expect } from "@playwright/test";
import { env } from "../config/env";
import { AUTH_FILE } from "../playwright.config";

setup("authenticate as demo user via API", async ({ request }) => {
  fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });

  const response = await request.post("/api/auth/login", {
    data: {
      email: env.TEST_USER_EMAIL,
      password: env.TEST_USER_PASSWORD,
    },
  });

  expect(response.ok()).toBeTruthy();

  const data = (await response.json()) as {
    user: { id: string; email: string; name: string };
  };
  expect(data.user.email).toBe(env.TEST_USER_EMAIL);

  await request.storageState({ path: AUTH_FILE });
});
