import { resetAndSeedDatabase } from "../src/lib/seed-data";
import { prisma } from "../src/lib/prisma";

async function main() {
  const result = await resetAndSeedDatabase();
  console.log("Seeded database:", result);
}

main()
  .catch((err) => {
    console.error("Failed to seed database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
