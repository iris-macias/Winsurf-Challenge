# Engineering Rules — Bookstore Automation Framework

This document defines the engineering rules for working in this framework. It establishes consistency, maintainability, and quality standards for a Playwright + TypeScript automation project that supports both UI and API testing.

**Audience:** Manual QA engineers transitioning into automation.

---

## 1. Folder Structure

Every file must live in the correct folder. Do not place test logic in `src/` or source helpers inside `tests/`.

```
bookstore-automation-framework-macias/
├── src/
│   ├── api/          ← API client classes (BaseApi, BookstoreApi)
│   ├── data/         ← Reusable test data (static payloads, constants)
│   ├── fixtures/     ← Playwright custom fixtures
│   ├── pages/        ← Page Object classes (one file per page)
│   └── utils/        ← Generic helper functions
├── tests/
│   ├── ui/           ← UI spec files (*.ui.spec.ts)
│   └── api/
│       ├── *.api.smoke.spec.ts   ← Smoke: API is reachable
│       ├── regression/           ← Expected behaviour regression tests
│       ├── known-bugs/           ← Documented bugs (test.fail())
│       └── bug-hunting/          ← Active investigation of unexpected behaviour
├── specs/            ← Business specifications (Markdown, not test code)
├── docs/             ← Project documentation
├── .env              ← Local environment variables (never commit secrets)
├── .env.example      ← Template with all required variables (safe to commit)
└── playwright.config.ts  ← Global configuration, reporters, projects
```

**Rules:**
- One Page Object file per application page — no shared "mega" page files
- One spec file per feature or concern — keep specs focused
- Data used by multiple specs goes into `src/data/`, not duplicated in spec files
- Never import from `tests/` inside `src/` — the dependency direction is `tests → src`, never the reverse

---

## 2. Naming Conventions

### Files

| Type | Pattern | Example |
|---|---|---|
| Page Object | `kebab-case.page.ts` | `book-detail.page.ts` |
| API client | `kebab-case.api.ts` | `bookstore.api.ts` |
| UI spec | `kebab-case.ui.spec.ts` | `cart.ui.spec.ts` |
| API spec | `kebab-case.api.[type].spec.ts` | `books.api.smoke.spec.ts` |
| Fixture | `kebab-case.fixture.ts` | `auth.fixture.ts` |
| Test data | `kebab-case.data.ts` | `books.data.ts` |

### Classes

- **PascalCase** for all classes
- Page Objects: page name + `Page` suffix → `HomePage`, `CartPage`, `BookDetailPage`
- API clients: domain name + `Api` suffix → `BookstoreApi`

### Properties and methods

- **camelCase** for all properties and methods
- Locator properties: noun describing the element → `cartNavLink`, `addToCartButton`
- Methods: verb + noun → `clickFirstBook()`, `addToCart()`, `fillCheckoutForm()`
- State checks: `isLoaded()`, `isVisible()`
- Navigation: always `goto()`

---

## 3. Test Naming Conventions

### `test.describe` blocks

Format: `"Entity - Context"` — entity first, then the context or type of tests.

```ts
// ✅ Correct
test.describe("Books API - Smoke", () => { ... });
test.describe("Cart - UI", () => { ... });
test.describe("Books API - Regression", () => { ... });

// ❌ Incorrect
test.describe("smoke tests", () => { ... });
test.describe("Test cart", () => { ... });
```

### `test()` names

Write the test name as a sentence describing the expected behaviour — what the system **should** do, not what you are clicking.

```ts
// ✅ Correct
test("GET /books - returns 200 and a non-empty list", async () => { ... });
test("adding a book from its detail page updates the cart counter", async () => { ... });
test("cart page shows the book that was added", async () => { ... });

// ❌ Incorrect
test("test books", async () => { ... });
test("click add to cart button", async () => { ... });
test("check 200", async () => { ... });
```

---

## 4. Page Object Naming and Responsibilities

### Naming

- Class name = page name + `Page` → `HomePage`, `BookDetailPage`, `CartPage`
- File name = kebab-case equivalent → `home.page.ts`, `book-detail.page.ts`, `cart.page.ts`

### Responsibilities

A Page Object **should**:
- Declare all locators for that page as `readonly` properties in the constructor
- Expose action methods that represent user interactions (`goto()`, `clickFirstBook()`, `addToCart()`)
- Expose a state method `isLoaded()` that waits for the page to be ready
- Return values when needed (e.g., `clickFirstBook()` returns the book title)

A Page Object **should NOT**:
- Contain `expect()` assertions — assertions belong in the spec
- Contain business logic or test data
- Navigate to pages other than its own

```ts
// ✅ Correct structure
export class HomePage {
  readonly page: Page;
  readonly firstBookLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstBookLink = page.locator("div.book a").first();
  }

  async goto() { await this.page.goto("/"); }
  async isLoaded() { await this.page.locator("body").waitFor({ state: "visible" }); }
  async clickFirstBook(): Promise<string> {
    const title = await this.firstBookLink.locator("div.title").innerText();
    await this.firstBookLink.click();
    return title;
  }
}
```

---

## 5. API Client Responsibilities

### Structure

- `src/api/base.api.ts` → `BaseApi`: wraps `APIRequestContext` with protected methods (`get`, `post`, `put`, `patch`, `delete`)
- `src/api/bookstore.api.ts` → `BookstoreApi extends BaseApi`: exposes one method per API endpoint

### Rules

- Every API endpoint the tests consume must have a dedicated method in `BookstoreApi`
- Specs **never** call `request.get()`, `request.post()`, etc. directly — always use the API client
- API client methods return `Promise<APIResponse>` — no parsing or assertions inside the client
- New endpoints follow the existing pattern: one method, named after the HTTP action + resource

```ts
// ✅ In spec — correct
const api = new BookstoreApi(request);
const response = await api.getBook(1);
expect(response.status()).toBe(200);

// ❌ In spec — incorrect
const response = await request.get("books/1");
```

---

## 6. Locator Strategy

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

## 7. Avoiding Flaky Tests

Flaky tests undermine trust in the suite. Follow these rules to prevent them:

- **Always wait for the application state** before interacting — use `waitFor({ state: "visible" })` or Playwright's auto-waiting locators
- **Wait for network responses** when an action triggers an API call: `page.waitForResponse(/pattern/)`
- **Never rely on `test.describe.configure({ mode: "serial" })`** to share state between tests — use it only when a sequential flow is genuinely necessary (e.g., cart flow) and document why
- **Do not assert on timing** — assert on application state (element visible, text present, URL changed)
- **Avoid assertions on animated or transitioning elements** — wait for the animation to settle first
- **Use Playwright's `expect()` with built-in retry** — never extract values and compare with plain JS (`===`)

---

## 8. No Hardcoded Waits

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

## 9. Environment Variable Usage

- All URLs, credentials, and environment-specific values must come from environment variables via `.env`
- **Never hardcode** base URLs, usernames, passwords, or API keys in source code or test files
- Access variables through `process.env.VARIABLE_NAME` — always provide a fallback with `??` for non-critical values
- The `.env` file is gitignored — use `.env.example` to document required variables without values
- The `playwright.config.ts` distributes env vars to the correct projects — do not replicate this configuration in individual specs

```ts
// ✅ Correct
baseURL: process.env.API_BASE_URL?.replace(/\/?$/, "/"),
username: process.env.ADMIN_USER ?? "",

// ❌ Incorrect
baseURL: "http://localhost:8000/api/",
username: "admin",
```

---

## 10. Test Independence

Every test must be able to run in isolation, in any order, without depending on state from another test.

**Rules:**
- Do not share mutable state (variables, page state, API-created records) across tests at the describe-block level
- If a test creates data (e.g., a book via API), it must also clean it up — or use a fixture that handles setup/teardown
- Do not use `test.describe.configure({ mode: "serial" })` as a shortcut to avoid proper setup — only use it when the feature itself is inherently sequential (e.g., a multi-step cart flow)
- Do not use `test.only` in committed code — it silently skips all other tests in CI

**If tests need shared setup:** use `test.beforeEach()` or a Playwright fixture in `src/fixtures/` — not a module-level variable.

---

## 11. Debugging Practices

When a test fails, use these tools in order before modifying the test:

1. **Read the error message and stack trace** — Playwright errors are descriptive; the element and action that failed are shown
2. **Check the HTML report** (`npm run report`) — includes screenshots and traces attached on failure
3. **Run in headed mode** to watch the browser: `npx playwright test --headed`
4. **Run in debug mode** for step-by-step execution: `npx playwright test --debug`
5. **Open the Trace Viewer** for a recorded test run: `npx playwright show-trace trace.zip`
6. **Use `page.pause()`** temporarily in the test to freeze execution at a specific point (remove before committing)

```ts
// Temporary debug breakpoint — remove before committing
await page.pause();
```

**When adding logs:** use `console.log()` sparingly for values, remove before committing. Do not leave debug logs in the codebase.

---

## 12. Test Tagging Conventions

Tags allow running subsets of the test suite. Use Playwright's built-in tagging with `@` prefix in the test title.

### Available tags

| Tag | When to use |
|---|---|
| `@smoke` | Fast, high-level tests that verify core functionality is working |
| `@regression` | Tests that verify a previously working behaviour has not broken |
| `@critical` | Tests covering flows that directly impact the business (checkout, auth) |
| `@bug-hunting` | Exploratory tests investigating unexpected behaviour |

### How to add tags

```ts
test("GET /books - API is reachable and returns 200 @smoke", async () => { ... });
test("checkout completes successfully with valid data @critical @regression", async () => { ... });
```

### How to run by tag

```bash
npx playwright test --grep "@smoke"
npx playwright test --grep "@critical"
```

**Rules:**
- Every test must have at least one tag
- Do not create new tags without team agreement — reuse existing ones
- `@smoke` tests must run in under 10 seconds each — keep them minimal

---

## 13. Handling Known Bugs with `test.fail()`

When a bug is identified but not yet fixed, document it with a test rather than deleting or skipping it.

### Rules

- Use `test.fail()` to mark tests that are expected to fail due to a confirmed bug — **never use `test.skip()`** for bugs (skip hides the problem)
- The test name must follow the pattern `"BUG-XXX: short description of the incorrect behaviour"`
- Place all known-bug tests in `tests/api/known-bugs/` or the equivalent UI folder
- When the bug is fixed: remove `test.fail()` and the test should pass normally — do not delete the test

### Example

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

- If the test fails (as expected due to the bug): it passes in the CI report — the bug is tracked
- If the test passes (bug was fixed but `test.fail()` was not removed): it fails in CI — reminder to clean up

---

## 14. Rules Maintenance

This document (`docs/RULES.md`) is the **canonical source of truth** for all engineering rules. It has a machine-consumable counterpart in `.windsurf/rules/` used by the Windsurf AI assistant.

### The two artifacts

| Artifact | Audience | Location |
|---|---|---|
| `docs/RULES.md` | Human readers — QA engineers, reviewers | This file |
| `.windsurf/rules/*.md` | Windsurf AI — guides code generation | `.windsurf/rules/` |

### When a rule changes

1. Update **this file** (`docs/RULES.md`) first — it is the source of truth
2. Update the corresponding `.windsurf/rules/` file to keep the AI in sync

### Section-to-file mapping

| Sections in this file | `.windsurf/rules/` file |
|---|---|
| 1 (Folder Structure), 2 (Page Objects), 3 (API Clients), 4 (Env Config) | `stack-and-architecture.md` |
| 5 (File Naming), 6 (Classes), 7 (Test Naming), 8 (Tagging) | `naming-conventions.md` |
| 9 (Locators), 10 (Flaky Tests), 11 (Test Independence), 13 (Known Bugs) | `testing-conventions.md` |
| 12 (Debugging) | `debugging.md` |
