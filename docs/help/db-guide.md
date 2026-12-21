# SQLite & Prisma Database Access Guide (`qa-ecommerce-sandbox`)

A complete reference covering all ways to **access, inspect, edit, reset, and query** your local SQLite database (`dev.db`).

---

## 1. Quick Comparison Table

| Method | Best For | Command / Action |
| :--- | :--- | :--- |
| **1. Prisma Studio** | Visual spreadsheet editing & browsing relations in your browser | `npx prisma studio --schema=apps/web/prisma/schema.prisma` |
| **2. IDE Extension** | Quick read-only inspection & running raw SQL inside Antigravity | Install **SQLite Viewer** extension and click `dev.db` |
| **3. Reset / Seed API** | Wiping dirty test data and restoring 25 sample orders & 6 products | `curl -X POST http://localhost:3000/api/test/reset` |
| **4. Node / Prisma CLI** | Running quick terminal queries without opening a UI | `node -e "..."` one-liner using `@prisma/client` |
| **5. Playwright `dbTest`** | Automated database assertions inside your test suite | Use the `{ db }` fixture inside `tests/db/*.db.spec.ts` |
| **6. DB Browser for SQLite** | Standalone desktop SQL tool (exporting CSV, inspecting indexes) | Open `dev.db` in the free desktop app |

---

## 2. Step-by-Step Access Methods

### Method 1: Prisma Studio (Browser GUI — Best for Live Demos)
Prisma Studio launches a local web UI at **`http://localhost:5555`** where you can click through tables, filter rows, and edit fields live.

1. Run this in **Windows CMD** from your root `qa-ecommerce-sandbox` folder:
   ```cmd
   npx prisma studio --schema=apps/web/prisma/schema.prisma
   ```
2. Open **`http://localhost:5555`** in your browser.
3. **Demo Ideas:**
   * Click **Product** and set a product's `stock` to `0` to manually test out-of-stock UI behavior.
   * Click **Order** after running a Playwright checkout test to show the newly inserted database row in real time.

---

### Method 2: Inside Antigravity IDE (SQLite Viewer Extension)
If you want to inspect tables directly inside your editor without running a terminal server:

1. Press `Ctrl + Shift + X` in Antigravity IDE to open Extensions.
2. Search for **SQLite Viewer** (by Florian Klampfer) and click **Install**.
3. In the left File Explorer, locate `apps/web/prisma/dev.db` (or `apps/web/dev.db`) and click it to open a searchable table tab.

---

### Method 3: Test Control API (`POST /api/test/reset`)
Whenever you want to wipe test orders and restore the clean seed data (`test@example.com`, 6 products, 25 orders):

1. Ensure the Next.js server is running (`npm run dev:web`).
2. In a second terminal, run:
   ```cmd
   curl -X POST http://localhost:3000/api/test/reset
   ```

---

### Method 4: Quick Terminal Queries via Node One-Liners
Query Prisma directly from **Windows CMD** without writing a script file:

* **List all products and current stock counts:**
  ```cmd
  node -e "const { PrismaClient } = require('./apps/web/node_modules/@prisma/client'); const p = new PrismaClient(); p.product.findMany({ select: { id: true, name: true, stock: true, price: true } }).then(console.table).finally(() => p.$disconnect());"
  ```
* **Check the 5 most recent orders:**
  ```cmd
  node -e "const { PrismaClient } = require('./apps/web/node_modules/@prisma/client'); const p = new PrismaClient(); p.order.findMany({ take: 5, orderBy: { createdAt: 'desc' } }).then(console.table).finally(() => p.$disconnect());"
  ```
* **Push schema changes if you ever edit `schema.prisma`:**
  ```cmd
  npx prisma db push --schema=apps/web/prisma/schema.prisma
  ```

---

### Method 5: Inside Playwright Tests (`db` Fixture)
In `packages/playwright-ts`, you have direct database access via the **`db` fixture** without needing HTTP calls:

* **Pure DB Test (`tests/db/*.db.spec.ts`):**
  ```typescript
  import { test, expect } from '../../fixtures/db.fixture';

  test('verify seeded product count', async ({ db }) => {
    const count = await db.product.count();
    expect(count).toBeGreaterThanOrEqual(6);
  });
  ```
* **Hybrid UI + DB Verification (checking DB state after a UI action):**
  ```typescript
  const latestOrder = await db.order.findFirst({
    orderBy: { createdAt: 'desc' },
  });
  expect(latestOrder?.status).toBe('CONFIRMED');
  ```

---

### Method 6: External Desktop App (DB Browser for SQLite)
For inspecting raw SQL schemas, triggers, or exporting tables to `.csv`:

1. Download **DB Browser for SQLite** (`https://sqlitebrowser.org`).
2. Click **Open Database** and select `qa-ecommerce-sandbox\apps\web\prisma\dev.db`.
3. Use **Browse Data** to view rows or **Execute SQL** to run `SELECT * FROM "Order";`.
