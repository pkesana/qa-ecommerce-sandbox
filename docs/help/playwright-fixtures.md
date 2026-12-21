# Playwright Fixtures + POM + storageState Guide (TypeScript)

## 1. What is `storageState`?
`storageState` captures the browser's **cookies and localStorage** into a JSON file (e.g., `playwright/.auth/user.json`). 
* **Why use it?** Logging in through the UI before every test is slow. With `storageState`, you log in **once**, save the session state to a file, and inject it into your fixtures so tests start already authenticated.

---

## 2. Recommended Folder Structure

```text
├── playwright/
│   └── .auth/               # Add this folder to your .gitignore!
│       └── user.json        # Auto-generated session file
├── pages/
│   ├── LoginPage.ts
│   └── DashboardPage.ts
├── fixtures/
│   └── base-fixtures.ts
└── tests/
    ├── auth.setup.ts        # Runs once to log in and save storageState
    └── dashboard.spec.ts    # Uses the saved session
```

---

## 3. Step-by-Step Implementation (TypeScript)

### Step A: Create Standard Page Objects (`pages/LoginPage.ts`)
Type your `Page` and `Locator` properties cleanly inside your Page Object classes.

```typescript
import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('#login-btn');
  }

  async goto(): Promise<void> {
    await this.page.goto('https://example.com');
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
```

### Step B: Create a Setup Script to Save `storageState` (`tests/auth.setup.ts`)
This runs once before your test suite, logs in via the UI, and saves the cookies/tokens to `user.json`.

```typescript
import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const authFile = 'playwright/.auth/user.json';

setup('authenticate user', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');

  // Wait until login succeeds and redirects
  await expect(page).toHaveURL(/.*dashboard/);

  // Save cookies & localStorage to the JSON file
  await page.context().storageState({ path: authFile });
});
```

### Step C: Configure `playwright.config.ts` to Run Setup First
Link the `setup` project so `user.json` is generated before your browser tests run.

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  projects: [
    // 1. Setup project runs first
    { name: 'setup', testMatch: /.*\.setup\.ts/ },

    // 2. Main tests depend on setup
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
  ],
});
```

### Step D: Register & Type POMs in Fixtures (`fixtures/base-fixtures.ts`)
Define a `type` or `interface` for your custom fixtures and pass it to `base.test.extend<MyFixtures>()` for full IDE autocomplete.

```typescript
import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

// 1. Define the TypeScript types for your custom fixtures
type MyFixtures = {
  loginPage: LoginPage;
  userDashboard: DashboardPage;
};

// 2. Extend base test with your custom fixture types
export const test = base.extend<MyFixtures>({
  // Standard POM Fixture (Starts logged out)
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  // Pre-Authenticated POM Fixture using storageState (Instant login!)
  userDashboard: async ({ browser }, use) => {
    // Create a brand new browser context with the saved session injected
    const context = await browser.newContext({
      storageState: 'playwright/.auth/user.json',
    });
    const page = await context.newPage();

    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();

    // Hand the already-logged-in Page Object to the test
    await use(dashboardPage);

    // Teardown: Close the custom context after the test finishes
    await context.close();
  },
});

export { expect } from '@playwright/test';
```

### Step E: Use Typed Fixtures in Your Tests (`tests/dashboard.spec.ts`)
Import `test` and `expect` from your fixture file. TypeScript will automatically infer the types of `userDashboard` and `loginPage`.

```typescript
// IMPORTANT: Import from your fixtures file, NOT '@playwright/test'
import { test, expect } from '../fixtures/base-fixtures';

test('logged-in user sees dashboard widgets instantly', async ({ userDashboard }) => {
  // Full TypeScript autocomplete works on userDashboard!
  await expect(userDashboard.welcomeBanner).toBeVisible();
});

test('guest user sees login form', async ({ loginPage }) => {
  await loginPage.goto();
  await expect(loginPage.loginButton).toBeVisible();
});
```

---

## 4. Quick Rules for TypeScript & `storageState`
* **Type Safety (`base.extend<MyFixtures>`):** Whenever you add a new Page Object to `base-fixtures.ts`, add its property name and class type to `type MyFixtures` first.
* **Worker-Scoped Fixtures:** If you need worker-scoped fixtures (e.g., a database connection), pass two type arguments: `base.extend<TestFixtures, WorkerFixtures>({ ... })`.
* **Security:** Always add `playwright/.auth/` to your `.gitignore` file so active session tokens are never committed to version control.
