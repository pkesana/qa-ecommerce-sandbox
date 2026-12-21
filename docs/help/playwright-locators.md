# Playwright Built-in Locators Reference

A quick-reference guide to Playwright's built-in locator methods, filtering/chaining helpers, and options—aligned with `@playwright/test` **1.66.1** used in this repository.

> **Official docs:** [Locators](https://playwright.dev/docs/locators) · [Locator API](https://playwright.dev/docs/api/class-locator)

---

## 1. Built-in `getBy*` Locators

Available on `Page`, `Frame`, `FrameLocator`, and `Locator` (except `getByRef`, which is on `Page` only).

| Method | Signature | Matches By | Default Matching |
| --- | --- | --- | --- |
| `getByRole` | `getByRole(role, options?)` | ARIA role, ARIA attributes, and accessible name | Case-insensitive substring for `name`/`description` |
| `getByText` | `getByText(text, options?)` | Element text content (or `value` for `<input type="button\|submit">`) | Case-insensitive substring |
| `getByLabel` | `getByLabel(text, options?)` | Associated `<label>`, `aria-labelledby`, or `aria-label` | Case-insensitive substring |
| `getByPlaceholder` | `getByPlaceholder(text, options?)` | `placeholder` attribute on input elements | Case-insensitive substring |
| `getByAltText` | `getByAltText(text, options?)` | `alt` attribute (typically `<img>` and `<area>`) | Case-insensitive substring |
| `getByTitle` | `getByTitle(text, options?)` | `title` attribute | Case-insensitive substring |
| `getByTestId` | `getByTestId(testId)` | Test ID attribute (`data-testid` by default; configurable) | Exact string or `RegExp` |
| `getByRef` *(Page)* | `getByRef(ref)` | ARIA snapshot ref (e.g., `'e2'`, `'f1e3'`) | Exact ref string |

### Recommended Locator Priority

1. **`getByRole`** — Closest to how users and assistive tech perceive the page.
2. **`getByLabel` / `getByPlaceholder` / `getByText`** — Great for form inputs and visible copy.
3. **`getByAltText` / `getByTitle`** — Useful for images, icons, and tooltip-labeled controls.
4. **`getByTestId`** — Resilient contract when no semantic role/label exists.
5. **`locator(cssOrXPath)`** — Escape hatch for attributes such as `[data-test="..."]` or structural selectors.

> **Tip for this repo:** SauceDemo uses `data-test="..."` rather than `data-testid="..."`. You can configure `testIdAttribute: 'data-test'` under `use` in `playwright.config.ts` to use `page.getByTestId('error')` instead of `page.locator('[data-test="error"]')`.

### `getByRole` Options

```ts
page.getByRole(role, {
  name?: string | RegExp,        // Accessible name
  description?: string | RegExp, // Accessible description
  exact?: boolean,               // Case-sensitive full-string match (default: false)
  checked?: boolean,             // aria-checked or input checked state
  disabled?: boolean,            // aria-disabled or disabled (inherited)
  expanded?: boolean,            // aria-expanded state
  includeHidden?: boolean,       // Match aria-hidden/excluded elements (default: false)
  level?: number,                // Heading/listitem/row/treeitem aria-level (e.g. h1-h6)
  pressed?: boolean,             // aria-pressed state
  selected?: boolean,            // aria-selected state
});
```

### Common Text Options (`getByText`, `getByLabel`, `getByPlaceholder`, `getByAltText`, `getByTitle`)

```ts
{ exact?: boolean } // true = case-sensitive whole-string match (whitespace trimmed); ignored for RegExp
```

---

## 2. General & Frame Locators

| Method | Signature | Description |
| --- | --- | --- |
| `locator` | `locator(selector, options?)` | Locate by CSS, XPath, Playwright selector engine, or relative `Locator` |
| `frameLocator` | `frameLocator(selector)` | Create a `FrameLocator` to query elements inside an `<iframe>` |
| `contentFrame` | `locator.contentFrame()` | Convert an iframe `Locator` into a `FrameLocator` |

`locator()` accepts `{ has?: Locator, hasNot?: Locator, hasText?: string | RegExp, hasNotText?: string | RegExp }` options.

---

## 3. Filtering, Combining & Narrowing Methods

All methods below return a `Locator` and can be chained.

| Method | Signature | Description |
| --- | --- | --- |
| `filter` | `locator.filter(options?)` | Narrow matches using `has`, `hasNot`, `hasText`, `hasNotText`, or `visible` |
| `and` | `locator.and(other)` | Match elements satisfying **both** locators |
| `or` | `locator.or(other)` | Match elements satisfying **either** locator |
| `first` | `locator.first()` | Match the first element in the list |
| `last` | `locator.last()` | Match the last element in the list |
| `nth` | `locator.nth(index)` | Match element by 0-based index (or negative from the end, e.g. `-1`) |
| `visible` | `locator.visible()` | Shortcut for `.filter({ visible: true })` |
| `describe` | `locator.describe(description)` | Attach a human-readable label for trace/report logs |

### `filter()` Options

```ts
locator.filter({
  has?: Locator,                // Must contain descendant matching relative locator
  hasNot?: Locator,             // Must NOT contain descendant matching relative locator
  hasText?: string | RegExp,    // Must contain text somewhere inside
  hasNotText?: string | RegExp, // Must NOT contain text somewhere inside
  visible?: boolean,            // true = visible only, false = hidden only
});
```

---

## 4. Examples from This Framework

From [`src/pages/login.page.ts`](../src/pages/login.page.ts):

```ts
this.usernameInput = page.getByPlaceholder('Username');
this.passwordInput = page.getByPlaceholder('Password');
this.loginButton = page.getByRole('button', { name: 'Login' });
this.errorMessage = page.locator('[data-test="error"]');
```

From [`src/pages/inventory.page.ts`](../src/pages/inventory.page.ts):

```ts
getProductCard(productName: string): Locator {
  return this.inventoryItems.filter({ hasText: productName });
}

async addItemToCart(productName: string): Promise<void> {
  await this.getProductCard(productName)
    .getByRole('button', { name: 'Add to cart' })
    .click();
}
```

### More Common Usage Patterns

```ts
// Role + accessible name with regex
await page.getByRole('button', { name: /checkout/i }).click();

// Exact text match
await expect(page.getByText('Products', { exact: true })).toBeVisible();

// Chained form label and image alt text
await page.getByLabel('Email address').fill('user@example.com');
await expect(page.getByAltText('Sauce Labs Backpack')).toBeVisible();

// Combining locators
const submitOrContinue = page
  .getByRole('button', { name: 'Submit' })
  .or(page.getByRole('button', { name: 'Continue' }));

// Working inside an iframe
await page.frameLocator('iframe#payment').getByLabel('Card number').fill('4242...');
```

---

## 5. Related Locator Utility Methods

These methods inspect or extract data from a `Locator` immediately (**not** auto-retrying assertions—prefer web-first `expect(locator).*` assertions when verifying state):

| Category | Methods |
| --- | --- |
| **List & Count** | `all()`, `count()`, `allInnerTexts()`, `allTextContents()` |
| **DOM & Values** | `textContent()`, `innerText()`, `innerHTML()`, `inputValue()`, `getAttribute(name)`, `boundingBox()`, `ariaSnapshot()`, `ariaSnapshotJSON()` |
| **Immediate State Checks** | `isVisible()`, `isHidden()`, `isEnabled()`, `isDisabled()`, `isEditable()`, `isChecked()` |
| **Actions** | `click()`, `dblclick()`, `fill()`, `clear()`, `press()`, `pressSequentially()`, `check()`, `uncheck()`, `setChecked()`, `selectOption()`, `setInputFiles()`, `hover()`, `focus()`, `blur()`, `tap()`, `dragTo()`, `drop()`, `scrollIntoViewIfNeeded()`, `dispatchEvent()`, `selectText()` |
| **Debug & Metadata** | `highlight()`, `hideHighlight()`, `description()`, `normalize()`, `page()` |

---

## 6. Best Practices & Strict Mode

- **Strict mode:** Actions and single-element assertions fail if a locator matches more than one element. Narrow with `filter()`, `getByRole(..., { name })`, or `.first()` / `.nth(i)` intentionally.
- **Keep locators lazy:** Define `Locator` properties in Page Object constructors (as done in `src/pages/*.ts`); Playwright re-queries the DOM on every action or assertion.
- **Avoid brittle CSS/XPath chains:** Prefer semantic roles, labels, and explicit test IDs over deep class or `nth-child` selectors.
