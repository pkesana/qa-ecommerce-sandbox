import { request as playwrightRequest } from "@playwright/test";
import { env } from "../../config/env";
import { apiTest, expect } from "../../fixtures/api.fixture";

apiTest.describe("Cart & Protected Admin API", () => {
  apiTest("seeds cart via POST /api/test/seed-cart", async ({ request }) => {
    const testSessionId = `api-seed-test-${Date.now()}`;

    const seedRes = await request.post("/api/test/seed-cart", {
      data: {
        sessionId: testSessionId,
        clearExisting: true,
        items: [{ slug: "insulated-tumbler", quantity: 2 }],
      },
    });

    expect(seedRes.status()).toBe(200);
    const seedBody = (await seedRes.json()) as {
      ok: boolean;
      sessionId: string;
      count: number;
      items: Array<{ quantity: number; product: { slug: string } }>;
    };

    expect(seedBody.ok).toBe(true);
    expect(seedBody.sessionId).toBe(testSessionId);
    expect(seedBody.count).toBe(1);
    expect(seedBody.items[0]?.product.slug).toBe("insulated-tumbler");
    expect(seedBody.items[0]?.quantity).toBe(2);

    const cartRes = await request.get("/api/cart");
    expect(cartRes.status()).toBe(200);
    const cartBody = (await cartRes.json()) as {
      itemCount: number;
      items: Array<{ product: { slug: string } }>;
    };
    expect(cartBody.itemCount).toBeGreaterThanOrEqual(2);
    expect(
      cartBody.items.some((item) => item.product.slug === "insulated-tumbler")
    ).toBe(true);

    // Clean up seeded items for this session
    await request.delete("/api/cart");
  });

  apiTest(
    "rejects invalid login credentials with 401",
    async () => {
      const anonContext = await playwrightRequest.newContext({
        baseURL: env.BASE_URL,
      });

      try {
        const res = await anonContext.post("/api/auth/login", {
          data: {
            email: env.TEST_USER_EMAIL,
            password: "WrongPassword!",
          },
        });
        expect(res.status()).toBe(401);
        const body = (await res.json()) as { error: string };
        expect(body.error).toMatch(/invalid/i);
      } finally {
        await anonContext.dispose();
      }
    }
  );

  apiTest(
    "enforces HTTP Basic Auth on /protected-admin (401 without, 200 with)",
    async () => {
      const anonContext = await playwrightRequest.newContext({
        baseURL: env.BASE_URL,
      });

      try {
        const unauthRes = await anonContext.get("/protected-admin");
        expect(unauthRes.status()).toBe(401);
        expect(unauthRes.headers()["www-authenticate"]).toContain("Basic");
      } finally {
        await anonContext.dispose();
      }

      const authHeader =
        "Basic " +
        Buffer.from(`${env.BASIC_AUTH_USER}:${env.BASIC_AUTH_PASS}`).toString(
          "base64"
        );

      const authContext = await playwrightRequest.newContext({
        baseURL: env.BASE_URL,
        extraHTTPHeaders: {
          Authorization: authHeader,
        },
      });

      try {
        const authRes = await authContext.get("/protected-admin");
        expect(authRes.status()).toBe(200);
        const html = await authRes.text();
        expect(html).toContain("Protected Admin Console");
      } finally {
        await authContext.dispose();
      }
    }
  );
});
