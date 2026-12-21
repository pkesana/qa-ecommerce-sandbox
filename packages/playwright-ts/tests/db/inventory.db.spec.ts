import { Prisma } from "@prisma/client";
import { env } from "../../config/env";
import { dbTest, expect } from "../../fixtures/db.fixture";

dbTest.describe("Inventory & Database Constraints", () => {
  dbTest("verifies seeded products and orders exist", async ({ prisma }) => {
    const products = await prisma.product.findMany({
      orderBy: { slug: "asc" },
    });

    expect(products.length).toBeGreaterThanOrEqual(6);

    const outOfStockProduct = products.find(
      (p) => p.slug === "ceramic-pour-over"
    );
    expect(outOfStockProduct).toBeDefined();
    expect(outOfStockProduct?.stock).toBe(0);

    const ordersCount = await prisma.order.count();
    expect(ordersCount).toBeGreaterThanOrEqual(25);

    const demoUser = await prisma.user.findUnique({
      where: { email: env.TEST_USER_EMAIL },
    });
    expect(demoUser).not.toBeNull();
  });

  dbTest("rejects duplicate user email constraint", async ({ prisma }) => {
    let error: unknown;

    try {
      await prisma.user.create({
        data: {
          email: env.TEST_USER_EMAIL,
          name: "Duplicate User",
          passwordHash: "not-a-real-hash",
          role: "customer",
        },
      });
    } catch (err) {
      error = err;
    }

    expect(error).toBeInstanceOf(Prisma.PrismaClientKnownRequestError);
    expect((error as Prisma.PrismaClientKnownRequestError).code).toBe("P2002");
  });

  dbTest("rejects duplicate product slug constraint", async ({ prisma }) => {
    let error: unknown;

    try {
      await prisma.product.create({
        data: {
          slug: "wireless-headphones",
          name: "Duplicate Headphones",
          description: "Should fail unique slug constraint",
          category: "Electronics",
          priceCents: 9999,
          stock: 5,
        },
      });
    } catch (err) {
      error = err;
    }

    expect(error).toBeInstanceOf(Prisma.PrismaClientKnownRequestError);
    expect((error as Prisma.PrismaClientKnownRequestError).code).toBe("P2002");
  });

  dbTest(
    "prevents decrementing product stock below zero atomically",
    async ({ prisma }) => {
      const uniqueSlug = `constraint-test-${Date.now()}`;
      const product = await prisma.product.create({
        data: {
          slug: uniqueSlug,
          name: "Temp Stock Test Item",
          description: "Created to verify stock decrement guard",
          category: "Workspace",
          priceCents: 1500,
          stock: 2,
        },
      });

      try {
        const result = await prisma.product.updateMany({
          where: {
            id: product.id,
            stock: { gte: 5 },
          },
          data: {
            stock: { decrement: 5 },
          },
        });

        expect(result.count).toBe(0);

        const refreshed = await prisma.product.findUnique({
          where: { id: product.id },
        });
        expect(refreshed?.stock).toBe(2);
      } finally {
        await prisma.product.delete({ where: { id: product.id } });
      }
    }
  );
});
