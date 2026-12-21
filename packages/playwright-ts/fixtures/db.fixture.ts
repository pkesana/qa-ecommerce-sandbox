import path from "path";
import { test as base, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

export interface DbFixtures {
  prisma: PrismaClient;
}

const defaultDbPath = path.resolve(
  __dirname,
  "../../../apps/web/prisma/dev.db"
);
const databaseUrl =
  process.env.DATABASE_URL ?? `file:${defaultDbPath.replace(/\\/g, "/")}`;

export const dbTest = base.extend<DbFixtures>({
  prisma: async ({}, use) => {
    const client = new PrismaClient({
      datasources: {
        db: { url: databaseUrl },
      },
    });
    await client.$connect();
    try {
      await use(client);
    } finally {
      await client.$disconnect();
    }
  },
});

export { expect };
