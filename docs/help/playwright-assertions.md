# Playwright Built-in Assertions Reference

A quick-reference guide to Playwright's built-in `expect` assertions, modifiers, asymmetric matchers, and options—aligned with `@playwright/test` **1.66.1** used in this repository.

> **Official docs:** [Assertions](https://playwright.dev/docs/test-assertions) · [LocatorAssertions](https://playwright.dev/docs/api/class-locatorassertions) · [PageAssertions](https://playwright.dev/docs/api/class-pageassertions) · [APIResponseAssertions](https://playwright.dev/docs/api/class-apiresponseassertions)

---

## 1. Web-First Auto-Retrying Locator Assertions (`expect(locator)`)

All `LocatorAssertions` methods are **async** (must be awaited) and automatically retry until the condition passes or `timeout` expires. All accept optional `{ timeout?: number, signal?: AbortSignal }`.

| Method | Signature | Description | Key Extra Options |
| --- | --- | --- | --- |
| `toBeAttached` | `toBeAttached(options?)` | Element is attached to the DOM | `attached?: boolean` |
| `toBeChecked` | `toBeChecked(options?)` | Checkbox/radio is checked | `checked?: boolean`, `indeterminate?: boolean` |
| `toBeDisabled` | `toBeDisabled(options?)` | Element is disabled (`disabled` or `aria-disabled`) | — |
| `toBeEditable` | `toBeEditable(options?)` | Element is editable | `editable?: boolean` |
| `toBeEmpty` | `toBeEmpty(options?)` | Input has empty value or element has no text | — |
| `toBeEnabled` | `toBeEnabled(options?)` | Element is enabled | `enabled?: boolean` |
| `toBeFocused` | `toBeFocused(options?)` | Element currently has focus | — |
| `toBeHidden` | `toBeHidden(options?)` | Element is not attached or not visible | — |
| `toBeInViewport` | `toBeInViewport(options?)` | Element intersects the viewport | `ratio?: number` (0 to 1) |
| `toBeVisible` | `toBeVisible(options?)` | Element is attached and visible | `visible?: boolean` |
| `toContainClass` | `toContainClass(expected, options?)` | Element has all specified CSS class name(s) (`string \| string[]`) | — |
| `toContainText` | `toContainText(expected, options?)` | Text contains substring/regex (or array subset in order) | `ignoreCase?: boolean`, `useInnerText?: boolean` |
| `toHaveAccessibleDescription` | `toHaveAccessibleDescription(desc, options?)` | Element matches accessible description (`string \| RegExp`) | `ignoreCase?: boolean` |
| `toHaveAccessibleErrorMessage` | `toHaveAccessibleErrorMessage(msg, options?)` | Element matches accessible error message (`string \| RegExp`) | `ignoreCase?: boolean` |
| `toHaveAccessibleName` | `toHaveAccessibleName(name, options?)` | Element matches accessible name (`string \| RegExp`) | `ignoreCase?: boolean` |
| `toHaveAttribute` | `toHaveAttribute(name, value?, options?)` | Attribute exists (and optionally matches `string \| RegExp`) | `ignoreCase?: boolean` |
| `toHaveClass` | `toHaveClass(expected, options?)` | Full `class` attribute matches `string \| RegExp` (or array) | — |
| `toHaveCount` | `toHaveCount(count, options?)` | Locator resolves to exact number of elements | — |
| `toHaveCSS` | `toHaveCSS(name, value, options?)` | Computed CSS property matches `string \| RegExp` | — |
| `toHaveId` | `toHaveId(id, options?)` | Element `id` matches `string \| RegExp` | — |
| `toHaveJSProperty` | `toHaveJSProperty(name, value, options?)` | DOM JS property equals `value` | — |
| `toHaveRole` | `toHaveRole(role, options?)` | Element has the given ARIA role | — |
| `toHaveScreenshot` | `toHaveScreenshot(name?, options?)` | Element screenshot matches baseline | `animations`, `caret`, `mask`, `maxDiffPixels`, `maxDiffPixelRatio`, `threshold` |
| `toHaveText` | `toHaveText(expected, options?)` | Full text equals `string \| RegExp` (or exact array) | `ignoreCase?: boolean`, `useInnerText?: boolean` |
| `toHaveValue` | `toHaveValue(value, options?)` | Input/select value matches `string \| RegExp` | — |
| `toHaveValues` | `toHaveValues(values, options?)` | Multi-select `<select multiple>` matches array | — |
| `toMatchAriaSnapshot` | `toMatchAriaSnapshot(expected?, options?)` | Element matches YAML ARIA snapshot | `name?: string` |

---

## 2. Web-First Auto-Retrying Page Assertions (`expect(page)`)

All `PageAssertions` methods are **async** and accept `{ timeout?: number, signal?: AbortSignal }`.

| Method | Signature | Description | Key Extra Options |
| --- | --- | --- | --- |
| `toHaveTitle` | `toHaveTitle(titleOrRegExp, options?)` | Document `<title>` matches `string \| RegExp` | — |
| `toHaveURL` | `toHaveURL(url, options?)` | Page URL matches `string \| RegExp \| URLPattern \| ((url: URL) => boolean)` | `ignoreCase?: boolean` |
| `toHaveScreenshot` | `toHaveScreenshot(name?, options?)` | Page screenshot matches baseline | `animations`, `caret`, `fullPage`, `mask`, `maxDiffPixels`, `maxDiffPixelRatio`, `threshold` |
| `toMatchAriaSnapshot` | `toMatchAriaSnapshot(expected?, options?)` | Page body matches YAML ARIA snapshot | `name?: string` |

---

## 3. API Response Assertions (`expect(response)`)

| Method | Signature | Description |
| --- | --- | --- |
| `toBeOK` | `toBeOK()` | Async assertion that an `APIResponse` has a status code in `200..299` |

---

## 4. Snapshot Assertion

| Method | Signature | Description |
| --- | --- | --- |
| `toMatchSnapshot` | `expect(value).toMatchSnapshot(name?, options?)` | Compares a `Buffer` or `string` against a stored snapshot (`maxDiffPixels`, `maxDiffPixelRatio`, `threshold`, `name`) |

---

## 5. Non-Retrying Generic Assertions (`expect(value)`)

Synchronous assertions for values, arrays, objects, numbers, strings, and errors.

| Method | Signature | Description |
| --- | --- | --- |
| `toBe` | `toBe(expected)` | Strict equality (`Object.is`) |
| `toBeCloseTo` | `toBeCloseTo(expected, numDigits?)` | Floating-point equality within precision |
| `toBeDefined` | `toBeDefined()` | Value is not `undefined` |
| `toBeFalsy` | `toBeFalsy()` | Value is falsy in a boolean context |
| `toBeGreaterThan` | `toBeGreaterThan(expected)` | `actual > expected` (`number \| bigint`) |
| `toBeGreaterThanOrEqual` | `toBeGreaterThanOrEqual(expected)` | `actual >= expected` (`number \| bigint`) |
| `toBeInstanceOf` | `toBeInstanceOf(expected)` | Value is an instance of class/constructor |
| `toBeLessThan` | `toBeLessThan(expected)` | `actual < expected` (`number \| bigint`) |
| `toBeLessThanOrEqual` | `toBeLessThanOrEqual(expected)` | `actual <= expected` (`number \| bigint`) |
| `toBeNaN` | `toBeNaN()` | Value is `NaN` |
| `toBeNull` | `toBeNull()` | Value is `null` |
| `toBeTruthy` | `toBeTruthy()` | Value is truthy in a boolean context |
| `toBeUndefined` | `toBeUndefined()` | Value is `undefined` |
| `toContain` | `toContain(expected)` | String contains substring or array contains item |
| `toContainEqual` | `toContainEqual(expected)` | Array contains an item deeply equal to `expected` |
| `toEqual` | `toEqual(expected)` | Deep equality check |
| `toHaveLength` | `toHaveLength(expected)` | String/array has given `.length` |
| `toHaveProperty` | `toHaveProperty(keyPath, value?)` | Object has nested property (and optional value) |
| `toMatch` | `toMatch(expected)` | String matches `RegExp \| string` |
| `toMatchObject` | `toMatchObject(expected)` | Object/array matches a subset of properties |
| `toStrictEqual` | `toStrictEqual(expected)` | Strict deep equality (checks `undefined`, types, sparsity) |
| `toThrow` | `toThrow(error?)` | Function throws an error (optional message/regex/class) |
| `toThrowError` | `toThrowError(error?)` | Alias of `toThrow` |

---

## 6. Asymmetric Matchers

Usable inside `toEqual`, `toMatchObject`, `toHaveProperty`, `toContainEqual`, etc. (negate with `expect.not.*`, except `any` and `anything`):

| Matcher | Description |
| --- | --- |
| `expect.any(constructor)` | Matches any instance of the given constructor/type |
| `expect.anything()` | Matches any value except `null` and `undefined` |
| `expect.arrayContaining(array)` | Matches an array containing all listed elements |
| `expect.arrayOf(sample)` | Matches an array where every element matches `sample` |
| `expect.closeTo(number, precision?)` | Matches a number close to `number` |
| `expect.objectContaining(object)` | Matches an object containing the specified subset |
| `expect.stringContaining(string)` | Matches a string containing the substring |
| `expect.stringMatching(string \| RegExp)` | Matches a string matching the pattern |

---

## 7. Modifiers, Polling & Configuration

| Feature | Example | Description |
| --- | --- | --- |
| Negation (`.not`) | `await expect(locator).not.toBeVisible()` | Inverts any assertion |
| Soft assertions (`expect.soft`) | `await expect.soft(locator).toHaveText('Hi')` | Records failure without stopping the test |
| Polling (`expect.poll`) | `await expect.poll(async () => api.status()).toBe(200)` | Retries a callback until its return value passes |
| Retrying block (`toPass`) | `await expect(async () => { ... }).toPass({ timeout: 10000 })` | Retries an entire block of assertions until it passes |
| Custom message | `await expect(locator, 'Badge should show 1').toHaveText('1')` | Improves failure output readability |
| Custom instance (`expect.configure`) | `const slowExpect = expect.configure({ timeout: 10000, soft: true })` | Creates a pre-configured `expect` helper |
| Custom matchers (`expect.extend`) | `expect.extend({ toBeSorted(received) { ... } })` | Registers domain-specific assertions |

---

## 8. Examples from This Framework

From [`tests/auth/login.spec.ts`](../tests/auth/login.spec.ts):

```ts
await expect(page).toHaveURL(/\/inventory\.html$/);
await expect(inventoryPage.pageTitle).toHaveText('Products');
await expect(inventoryPage.inventoryItems).toHaveCount(6);
await expect(loginPage.errorMessage).toBeVisible();
```

From [`tests/e2e/checkout.spec.ts`](../tests/e2e/checkout.spec.ts):

```ts
await expect(checkoutPage.totalLabel).toContainText('Total:');
await expect(cartPage.getCartItem(primaryProduct)).toBeHidden();

// Non-retrying generic assertions for transformed arrays
expect(prices.length).toBeGreaterThan(1);
expect(prices).toEqual(sortedPrices);
```

---

## 9. Best Practices

- **Prefer web-first assertions** (`await expect(locator).toBeVisible()`) over manual checks (`expect(await locator.isVisible()).toBe(true)`) so Playwright auto-retries instead of racing the DOM.
- **Always `await` async assertions:** Forgetting `await` on `LocatorAssertions`, `PageAssertions`, `APIResponseAssertions`, `expect.poll`, or `toPass` causes silent passes or unhandled rejections.
- **Use `.not.toBeVisible()` / `.toBeHidden()` carefully:** Confirm the page has settled on the expected state so a slow render doesn't falsely pass a negative check.
- **Skip `waitForTimeout`:** Rely on built-in assertion retries and configure timeouts via `expect: { timeout: 5000 }` in `playwright.config.ts` or per assertion with `{ timeout }`.
