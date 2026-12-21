# QA E-Commerce Sandbox: Full-Stack App, Playwright TS & Multi-LLM CI/CD Showcase

A production-grade monorepo demonstrating a **multi-layered Playwright TypeScript test automation framework** (UI, API, and DB isolation) paired with a local **Next.js + Prisma (SQLite)** demo e-commerce application, **GitHub Actions CI/CD**, and **token-optimized multi-LLM workflows**.

---

## 1. Architecture Overview

```text
qa-ecommerce-sandbox/
├── apps/
│   └── web/                        # Local Demo E-Commerce App (Next.js App Router + Prisma SQLite)
│       ├── app/                    # Storefront (/products, /cart, /checkout, /orders) & /qa-playground
│       └── app/api/                # REST endpoints + QA hooks (/api/test/reset, /api/test/seed-cart)
├── packages/
│   └── playwright-ts/              # Playwright TypeScript Automation Framework
│       ├── config/env.ts           # Fail-fast Zod validation for .env variables
│       ├── fixtures/               # Isolated dbTest, apiTest, guestTest, and authTest fixtures
│       ├── pages/                  # Page Object Models (POM) using strict data-testid locators
│       ├── tests/
│       │   ├── auth.setup.ts       # API authentication setup saving .auth/user.json
│       │   ├── db/                 # Pure Prisma/SQLite database constraint & integrity tests
│       │   ├── api/                # Pure HTTP contract & auth tests (zero browser overhead)
│       │   └── ui/                 # Guest vs. Authenticated browser E2E showcase specs
│       └── playwright.config.ts    # 5-project orchestration + auto webServer lifecycle
└── .github/workflows/
    └── playwright.yml              # Two-stage CI pipeline (Fast API/DB gate -> Chromium UI tests)
```

---

## 2. Core Concepts & Learning Guide

### A. Multi-Layer Testing Pyramid (5 Playwright Projects)
Instead of running slow browser tests for everything, `playwright.config.ts` separates tests into **5 distinct projects**:

| Project Name | Folder | Browser Used? | Purpose & Benefit |
| :--- | :--- | :--- | :--- |
| **`setup`** | `tests/auth.setup.ts` | No (API) | Logs in once via `POST /api/auth/login` and saves cookies to `.auth/user.json`. |
| **`db`** | `tests/db/*.db.spec.ts` | No | Imports `@prisma/client` directly to verify database constraints and atomic stock guards. |
| **`api`** | `tests/api/*.api.spec.ts` | No | Uses `APIRequestContext` to validate HTTP status codes, JSON payloads, and Basic Auth in milliseconds. |
| **`ui-guest`** | `tests/ui/*.guest.spec.ts` | Chromium | Runs in a clean, unauthenticated browser context (`storageState: undefined`). |
| **`ui-auth`** | `tests/ui/*.auth.spec.ts` | Chromium | Depends on `setup`; injects `.auth/user.json` so tests skip the login UI completely. |

### B. Playwright Features Showcased
1. **Fail-Fast Environment Validation (`config/env.ts`):** Uses **Zod** (`envSchema.parse(process.env)`) so missing or invalid `.env` values throw a clear error before any browser launches.
2. **Custom Fixtures (`fixtures/ui.fixture.ts`):** Extends Playwright's `base.extend()` to auto-inject Page Objects (`loginPage`, `checkoutPage`, `playgroundPage`) and export both `guestTest` and `authTest`.
3. **Hard vs. Soft Assertions (`elements-assertions.auth.spec.ts`):**
   * **Hard (`await expect(...)`):** Stops test execution immediately on critical failures (e.g., page failed to load).
   * **Soft (`await expect.soft(...)`):** Collects multiple UI validation errors (labels, regex prices `/Order #\d+/i`, badges) and reports them all together at the end.
4. **Web Elements & Advanced Browser APIs (`advanced-browser.guest.spec.ts`):**
   * **Form Controls:** Text inputs, `<select>` dropdowns, range sliders, checkboxes, radio buttons, and file uploads (`setInputFiles`).
   * **Dialogs (`page.on('dialog')`):** Intercepts and asserts native browser `alert()`, `confirm()`, and `prompt()` popups.
   * **Iframes (`page.frameLocator()`):** Interacts with inputs and buttons inside `/embed/payment-widget`.
   * **Multi-Tab (`context.waitForEvent('page')`):** Captures a newly opened tab (`target="_blank"`) to verify `/invoice/preview`.
   * **HTTP Basic Auth (`httpCredentials`):** Authenticates against `/protected-admin` (`401 WWW-Authenticate: Basic`).
   * **Table Pagination:** Loops through `/orders` pages using Next/Prev controls and verifies row counts.
5. **Lifecycle Hooks & Reporting:** Uses `test.describe`, `beforeAll`, `beforeEach`, `afterEach`, `afterAll`, and `test.step()` for structured HTML trace reports, plus `retries` and `trace: 'on-first-retry'`.

### C. Token-Optimized Multi-LLM Strategy
When maintaining or expanding this repo with AI agents (e.g., Google Antigravity):
* **Enforce `data-testid="component-action"`:** Prevents agents from guessing brittle CSS/XPath selectors.
* **Layer-Scoped Context:** Only pass `schema.prisma` when writing DB tests, and only pass `pages/` when writing UI tests—never load the entire monorepo into one prompt.
* **Use `/compact` Between Tasks:** Clear conversational history after scaffolding each layer so input tokens stay low.

---

## 3. Quick Command Reference (Windows CMD)

| Action | Command |
| :--- | :--- |
| **Start Demo App Locally** | `npm run dev:web` (opens at `http://localhost:3000`) |
| **Reset & Re-seed Database** | `curl -X POST http://localhost:3000/api/test/reset` |
| **Run All 5 Test Projects** | `npm run test:e2e` |
| **Run Fast API + DB Gate Only** | `npm run test:api-db` |
| **Run UI Tests Only** | `npm run test:ui` |
| **Open Playwright UI Debugger** | `npm run test:e2e -- --ui` |
| **View Last HTML Report** | `npm --prefix packages/playwright-ts exec -- playwright show-report` |

---

## 4. 5-Minute Live Demo Walkthrough Script

Use this sequence when presenting your project to hiring managers, interviewers, or QA peers:

1. **Show the Monorepo & Zod Config (30 sec):**
   * Open `package.json` and `packages/playwright-ts/config/env.ts` to highlight workspace isolation and fail-fast environment validation.
2. **Tour the Demo E-Commerce App (1 min):**
   * Start `npm run dev:web` and open `http://localhost:3000/products`, `/orders` (paginated table), and `/qa-playground` (alerts, iframe, multi-tab invoice, Basic Auth).
   * Mention the `/api/test/reset` hook built specifically for deterministic test state.
3. **Run the Fast API & DB Gate (1 min):**
   * Run `npm run test:api-db` in the terminal. Point out how all DB constraint checks and API contract tests pass in **~1–2 seconds** with zero browser startup overhead.
4. **Demonstrate Playwright UI Mode & Trace Viewer (1.5 min):**
   * Run `npm run test:e2e -- --ui` and trigger `checkout.auth.spec.ts` vs. `checkout.guest.spec.ts`.
   * Highlight `test.step()` readability, `storageState` auth reuse, iframe locators, and DOM snapshots.
5. **Show GitHub Actions Two-Stage CI (1 min):**
   * Open `.github/workflows/playwright.yml` and your GitHub repository's **Actions** tab.
   * Explain how Job 1 (`API & DB Tests`) acts as a fast gate before Job 2 (`UI Tests`) installs Chromium and uploads the `playwright-report` artifact.
