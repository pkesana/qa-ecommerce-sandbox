import { dbTest as test, expect } from '../../fixtures/db.fixture';

test.describe('Database Verification - Raw SQL Queries', () => {
    test('verifies total order revenue and count using raw SQL aggregation', async ({ prisma }) => {
        // Prisma's $queryRaw automatically parameterizes inputs to prevent SQL injection
        const result = await prisma.$queryRaw<Array<{ totalOrders: bigint; totalRevenue: number }>>`
      SELECT 
        COUNT(*) as totalOrders, 
        COALESCE(SUM(totalCents), 0) as totalRevenue 
      FROM "Order"
    `;

        expect(Number(result[0].totalOrders)).toBeGreaterThanOrEqual(25);
        expect(Number(result[0].totalRevenue)).toBeGreaterThan(0);
    });

    test('verifies relational integrity between Order and User via INNER JOIN', async ({ prisma }) => {
        const userOrders = await prisma.$queryRaw<Array<{ orderId: string; email: string }>>`
      SELECT o.id as orderId, u.email as email
      FROM "Order" o
      INNER JOIN "User" u ON o.userId = u.id
      LIMIT 5
    `;

        expect(userOrders.length).toBeGreaterThan(0);
        expect(userOrders[0].email).toContain('@');
    });

    test('verifies SQLite schema tables exist in sqlite_master', async ({ prisma }) => {
        const tables = await prisma.$queryRaw<Array<{ name: string }>>`
      SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('User', 'Product', 'Order', 'CartItem')
    `;

        expect(tables.map((t) => t.name).sort()).toEqual(['CartItem', 'Order', 'Product', 'User']);
    });
});
