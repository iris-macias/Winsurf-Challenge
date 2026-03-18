---
description: Locator strategy, flaky test prevention, hardcoded waits, test independence, and known bugs
alwaysApply: true
---

## Locator Strategy

Use locators in this priority order. Start from the top and only go lower if the previous option is unavailable.

| Priority | Method | When to use |
|---|---|---|
| 1 | `getByRole()` | Buttons, links, headings, inputs — semantic and accessible |
| 2 | `getByLabel()` | Form fields with associated labels |
| 3 | `getByText()` | Visible text that uniquely identifies the element |
| 4 | `getByPlaceholder()` | Inputs identified by placeholder text |
| 5 | `data-testid` | `page.locator('[data-testid="..."]')` — when semantic locators don't apply |
| 6 | CSS selector | Last resort only — must be accompanied by a comment explaining why |

**Additional rules:**
- Declare locators in the Page Object constructor as `readonly` properties — never build them inline in action methods
- Do not use XPath
- Do not use index-based locators (`.nth(0)`) unless the element is genuinely a list and order is meaningful

---

## Avoiding Flaky Tests

Flaky tests undermine trust in the suite. Follow these rules to prevent them:

- **Always wait for the application state** before interacting — use `waitFor({ state: "visible" })` or Playwright's auto-waiting locators
- **Wait for network responses** when an action triggers an API call: `page.waitForResponse(/pattern/)`
- **Never rely on `test.describe.configure({ mode: "serial" })`** to share state between tests — use it only when a sequential flow is genuinely necessary (e.g., cart flow) and document why
- **Do not assert on timing** — assert on application state (element visible, text present, URL changed)
- **Avoid assertions on animated or transitioning elements** — wait for the animation to settle first
- **Use Playwright's `expect()` with built-in retry** — never extract values and compare with plain JS (`===`)

---

## No Hardcoded Waits

`page.waitForTimeout()` and any form of `sleep()` are **banned** from this codebase.

```ts
// ❌ Never do this
await page.waitForTimeout(2000);
await new Promise(resolve => setTimeout(resolve, 1000));

// ✅ Do this instead — wait for a specific condition
await page.locator("div.book").waitFor({ state: "visible" });
await page.waitForResponse(/add_to_cart/);
await expect(page.locator(".cart-count")).toContainText("(1)");
```

**Why:** Hardcoded waits make tests slow in normal conditions and still flaky under load. Playwright's waiting mechanisms are condition-based and far more reliable.

---

## Test Independence

Every test must be able to run in isolation, in any order, without depending on state from another test.

- Do not share mutable state (variables, page state, API-created records) across tests at the describe-block level
- If a test creates data (e.g., a book via API), it must also clean it up — or use a fixture that handles setup/teardown
- Do not use `test.describe.configure({ mode: "serial" })` as a shortcut to avoid proper setup — only use it when the feature itself is inherently sequential (e.g., a multi-step cart flow)
- Do not use `test.only` in committed code — it silently skips all other tests in CI

**If tests need shared setup:** use `test.beforeEach()` or a Playwright fixture in `src/fixtures/` — not a module-level variable.

---

## Handling Known Bugs with `test.fail()`

When a bug is identified but not yet fixed, document it with a test rather than deleting or skipping it.

- Use `test.fail()` to mark tests expected to fail due to a confirmed bug — **never use `test.skip()`** for bugs (skip hides the problem)
- The test name must follow the pattern `"BUG-XXX: short description of the incorrect behaviour"`
- Place all known-bug tests in `tests/api/known-bugs/` or the equivalent UI folder
- When the bug is fixed: remove `test.fail()` and the test should pass normally — do not delete the test

```ts
test.describe("Books API - Known Bugs", () => {
  test.fail(
    "BUG-001: POST /books accepts negative price values without validation error",
    async ({ request }) => {
      const api = new BookstoreApi(request);
      const response = await api.createBook({ title: "Test", price: -5.00 });

      // Expected: 400 Bad Request
      // Actual: 201 Created (bug — server accepts invalid data)
      expect(response.status()).toBe(400);
    }
  );
});
```

### What `test.fail()` does

- If the test fails (as expected — bug still present): it **passes** in the CI report — the bug is tracked
- If the test passes (bug was fixed but `test.fail()` was not removed): it **fails** in CI — reminder to clean up
