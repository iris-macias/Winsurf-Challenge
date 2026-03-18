# Skills

This document defines a set of reusable AI-assisted skills for this framework. Each skill is a structured template — a repeatable task that you can delegate to an AI assistant (such as Windsurf / Cascade) to produce consistent, framework-compliant code without having to write everything from scratch.

Using these skills saves time, reduces mistakes, and ensures every new piece of code follows the same patterns the rest of the framework already uses.

---

## Table of Contents

1. [Create a Page Object](#1-create-a-page-object)
2. [Create a UI Smoke Test](#2-create-a-ui-smoke-test)
3. [Create an API Smoke Test](#3-create-an-api-smoke-test)
4. [Convert a Bug Description into an Automated Test](#4-convert-a-bug-description-into-an-automated-test)
5. [Refactor Duplicated Framework Logic](#5-refactor-duplicated-framework-logic)

---

## How to Use These Skills

Each skill has a **prompt template** — a ready-to-use text block you can paste directly into Windsurf (or any AI assistant) to generate the output. Fill in the `[PLACEHOLDER]` values before sending.

The AI will use the prompt context + the existing codebase to produce code that fits the framework. Always review the generated output before committing it.

---

## 1. Create a Page Object

### Objective
Generate a fully structured Page Object class for a new page in the bookstore UI, following the same conventions as `HomePage`, `BookDetailPage`, and `CartPage`.

### When to use it
- A new page exists in the application that does not yet have a Page Object in `src/pages/`
- You need to add locators and methods for a page you will cover with UI tests

### Required inputs

| Input | Description | Example |
|---|---|---|
| Page name | The page to be modelled | Cart, Checkout, Search |
| Page URL path | The route of the page | `/store/cart/`, `/search` |
| Elements to locate | List of visible elements to interact with or assert on | heading, submit button, price label |
| Actions to automate | What a user does on this page | click submit, fill form, read total |

### Expected output
- A new file at `src/pages/<page-name>.page.ts`
- A TypeScript class with:
  - `readonly page: Page` and one `readonly` locator per element
  - All locators defined in the `constructor`
  - A `goto()` method if the page has a direct URL
  - An `isLoaded()` method that waits for the most stable element
  - One action method per user interaction, using action verbs
  - No `expect()` assertions anywhere in the file

### Prompt template

```
Using the Page Object pattern from this framework (see src/pages/cart.page.ts as reference),
create a new Page Object for the [PAGE NAME] page.

- File location: src/pages/[page-name].page.ts
- Page URL: [URL PATH]
- Locators needed: [LIST OF ELEMENTS AND THEIR SELECTORS OR DESCRIPTIONS]
- Action methods needed: [LIST OF USER ACTIONS]

Follow the same structure as CartPage:
- Constructor declares all locators as readonly Locator properties
- goto() navigates to the page URL
- isLoaded() waits for the heading or primary element to be visible
- Action methods use action verbs and return values where appropriate
- No expect() assertions inside the class
```

### Example — this project

**Input:**
- Page: Search Results
- URL: `/search`
- Elements: search input, results list, result item titles
- Actions: fill search term, read first result title

**Expected output excerpt:**

```typescript
// src/pages/search.page.ts
import { Page, Locator } from "@playwright/test";

export class SearchPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly resultItems: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.locator('[data-testid="search-input"]');
    this.resultItems = page.locator('[data-testid="result-item"]');
  }

  async goto() {
    await this.page.goto("/search");
  }

  async isLoaded() {
    await this.searchInput.waitFor({ state: "visible" });
  }

  async fillSearch(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchInput.press("Enter");
  }

  async getFirstResultTitle(): Promise<string> {
    return this.resultItems.first().locator("h3").innerText();
  }
}
```

---

## 2. Create a UI Smoke Test

### Objective
Generate a minimal UI smoke test that verifies a page loads correctly and its primary elements are visible. Smoke tests confirm the application is alive — they do not test detailed behaviour.

### When to use it
- A new page or feature has been added to the application
- You want quick confidence that the UI renders without errors before writing deeper tests

### Required inputs

| Input | Description | Example |
|---|---|---|
| Page name | The page to test | Home, Cart, Book Detail |
| Page Object class | The existing Page Object to use | `CartPage`, `HomePage` |
| Import path | Relative path to the Page Object | `../../src/pages/cart.page` |
| Elements to assert | Which locators should be visible on load | `heading`, `purchaseButton` |

### Expected output
- A new test file at `tests/ui/<feature>.ui.spec.ts` (or a new `test` block in an existing file)
- A `test.describe` block with a single smoke test
- Uses the Page Object — no direct `page.locator()` calls in the spec
- Calls `goto()` and `isLoaded()` before any assertions
- Asserts visibility of primary elements only

### Prompt template

```
Using the UI test pattern from this framework (see tests/ui/book-details.ui.spec.ts as reference),
create a UI smoke test for the [PAGE NAME] page.

- Test file: tests/ui/[feature].ui.spec.ts
- Page Object to use: [PAGE OBJECT CLASS] (import from [IMPORT PATH])
- Test description: "[PAGE NAME] - UI"
- Test name: "[PAGE NAME] loads and primary elements are visible"
- Elements to assert as visible: [LIST OF LOCATOR PROPERTY NAMES]

Follow the same pattern:
1. Instantiate the Page Object
2. Call goto() then isLoaded()
3. Use expect(...).toBeVisible() for each primary element
No direct page.locator() calls in the spec.
```

### Example — this project

**Input:**
- Page: Cart
- Page Object: `CartPage` from `../../src/pages/cart.page`
- Assert visible: `heading`, `purchaseButton`

**Expected output:**

```typescript
// tests/ui/cart.smoke.ui.spec.ts
import { test, expect } from "@playwright/test";
import { CartPage } from "../../src/pages/cart.page";

test.describe("Cart Page - UI", () => {
  test("cart page loads and primary elements are visible", async ({ page }) => {
    const cartPage = new CartPage(page);

    await cartPage.goto();
    await cartPage.isLoaded();

    await expect(cartPage.heading).toBeVisible();
    await expect(cartPage.purchaseButton).toBeVisible();
  });
});
```

---

## 3. Create an API Smoke Test

### Objective
Generate a minimal API smoke test that verifies a specific endpoint is reachable and returns the expected HTTP status code. Mirrors the UI smoke test purpose but for the API layer.

### When to use it
- A new API endpoint has been added and needs basic reachability coverage
- You want a quick health check test for an existing endpoint

### Required inputs

| Input | Description | Example |
|---|---|---|
| Endpoint description | Human-readable name of the endpoint | `GET /books`, `POST /books` |
| HTTP method | The method used | GET, POST, PUT, DELETE |
| `BookstoreApi` method | The method to call on the API wrapper | `getBooks()`, `createBook(payload)` |
| Expected status code | The success status code | 200, 201, 204 |
| Payload (if needed) | Request body for POST/PUT | `{ title: "Test", author: "QA" }` |

### Expected output
- A new `test` block inside `tests/api/books.api.smoke.spec.ts` (or a new smoke file)
- Uses `BookstoreApi` — never calls `request.get()` / `request.post()` directly
- Asserts only the status code — smoke tests do not inspect the body
- Follows the `test.describe` / `test` structure

### Prompt template

```
Using the API smoke test pattern from this framework (see tests/api/books.api.smoke.spec.ts as reference),
create an API smoke test for the [ENDPOINT DESCRIPTION] endpoint.

- Add to file: tests/api/books.api.smoke.spec.ts (or create tests/api/<resource>.api.smoke.spec.ts)
- API wrapper method to call: api.[METHOD NAME]([ARGUMENTS IF ANY])
- Expected HTTP status: [STATUS CODE]
- Test name: "[HTTP METHOD] [PATH] - [short description]"

Follow the same pattern:
1. Instantiate BookstoreApi with the request fixture
2. Call the relevant method
3. Assert only response.status() equals the expected code
No request.get() or request.post() calls directly in the spec.
```

### Example — this project

**Input:**
- Endpoint: `POST /books`
- Method: `createBook(payload)`
- Expected status: 201
- Payload: `{ title: "Smoke Test Book", author: "QA Tester", pages: 100 }`

**Expected output:**

```typescript
// addition to tests/api/books.api.smoke.spec.ts
test("POST /books - creates a book and returns 201", async ({ request }) => {
  const api = new BookstoreApi(request);

  const response = await api.createBook({
    title: "Smoke Test Book",
    author: "QA Tester",
    pages: 100,
  });

  expect(response.status()).toBe(201);
});
```

---

## 4. Convert a Bug Description into an Automated Test

### Objective
Transform a plain-language bug description into a `test.fail()` known-bug test, correctly placed in `tests/api/known-bugs/` or a UI equivalent, following the `BUG-XXX` naming convention.

### When to use it
- You identified a bug manually and want to automate its reproduction
- A bug was reported and you need to document it as a tracked, automated test
- After debugging a failing test, you confirmed it is an application issue, not a test issue

### Required inputs

| Input | Description | Example |
|---|---|---|
| Bug ID | Sequential identifier | `BUG-003` |
| Short description | One-line summary of the bug | `DELETE /books/:id returns 200 instead of 204` |
| Steps to reproduce | What actions trigger the bug | Call `deleteBook(1)`, check status |
| Expected behaviour | What should happen | Response status is `204` |
| Actual behaviour | What currently happens | Response status is `200` |
| Layer | UI or API | API |

### Expected output
- A new `test.fail()` block added to the appropriate known-bugs spec:
  - API: `tests/api/known-bugs/books.api.known-bugs.spec.ts`
  - UI: `tests/ui/known-bugs/` (create if needed)
- Test name starts with `"BUG-XXX: <short description>"`
- The assertion reflects the **correct expected behaviour**, not the buggy actual result
- A comment explains expected vs. actual behaviour
- No `test.skip()` — always `test.fail()`

### Prompt template

```
Using the known-bug test pattern from this framework
(see tests/api/known-bugs/books.api.known-bugs.spec.ts as reference),
convert the following bug description into a test.fail() test.

Bug ID: [BUG-XXX]
Description: [SHORT DESCRIPTION]
Steps to reproduce: [REPRODUCTION STEPS]
Expected behaviour: [WHAT SHOULD HAPPEN]
Actual behaviour: [WHAT CURRENTLY HAPPENS]
Layer: [API or UI]

Rules:
- Test name must be: "BUG-XXX: <short description>"
- Use test.fail() — never test.skip()
- The assertion inside the test reflects the CORRECT expected behaviour
- Add a comment block explaining expected vs. actual behaviour
- Place the test in the correct known-bugs spec file
```

### Example — this project

**Input:**
- Bug ID: `BUG-002`
- Description: `DELETE /books/:id returns 200 instead of 204`
- Reproduce: call `deleteBook()` on an existing book ID
- Expected: status `204`
- Actual: status `200`

**Expected output:**

```typescript
// tests/api/known-bugs/books.api.known-bugs.spec.ts
test.fail("BUG-002: DELETE /books/:id returns 200 instead of 204", async ({ request }) => {
  const api = new BookstoreApi(request);

  // Get a valid book ID to delete
  const listResponse = await api.getBooks();
  const books = await listResponse.json();
  const bookId: number = books[0].id;

  const response = await api.deleteBook(bookId);

  // Expected: 204 No Content (correct REST behaviour for DELETE)
  // Actual: 200 OK — the application returns the wrong status code
  expect(response.status()).toBe(204);
});
```

---

## 5. Refactor Duplicated Framework Logic

### Objective
Identify and consolidate repeated setup code across spec files into a shared utility, fixture, or helper — without changing test behaviour.

### When to use it
- The same setup block (e.g. creating a book, navigating to a page) appears in three or more tests
- You notice copy-pasted code across multiple spec files that would break in multiple places if the API or UI changes
- You want to reduce maintenance cost as the test suite grows

### Required inputs

| Input | Description | Example |
|---|---|---|
| Duplicated code block | The repeated logic to consolidate | `api.getBooks()` + parse first ID, repeated in 4 tests |
| Files affected | Where the duplication currently exists | `regression.spec.ts`, `known-bugs.spec.ts` |
| Desired output location | Where the shared logic should live | `src/data/`, `src/fixtures/`, or a helper method |
| Output type | What kind of abstraction fits best | A helper function, a fixture, or a data factory |

### When NOT to use this skill
- The duplication is only in 2 tests — premature abstraction adds complexity without clear benefit
- The tests are in different layers (UI vs. API) — do not share logic across layers
- The shared logic involves `expect()` assertions — assertions must stay in spec files

### Expected output
Depends on what is being refactored:

| What is duplicated | Where to put it | Example |
|---|---|---|
| Repeated test data / payloads | `src/data/` | `src/data/books.data.ts` — exported constants |
| Repeated API setup steps | `src/fixtures/` | A custom Playwright fixture |
| Repeated Page Object wiring | Already handled by PO pattern | No change needed |

The refactored specs should be shorter and still pass identically after the change.

### Prompt template

```
The following code is duplicated across multiple spec files in this framework:

[PASTE THE DUPLICATED CODE BLOCK]

It appears in:
- [FILE 1]
- [FILE 2]
- [FILE 3]

Please refactor it following the framework conventions:
- If it is test data (payloads, IDs, strings): extract to src/data/
- If it is reusable API or page setup: extract to src/fixtures/
- Do not add expect() assertions outside of spec files
- Do not change any test logic or assertions — only move the setup

Show the refactored version of the shared code and the updated spec files.
```

### Example — this project

**Duplication found:** Three regression tests each call `api.getBooks()` then parse `books[0].id` to get a valid book ID.

**Before (repeated in each test):**

```typescript
const listResponse = await api.getBooks();
const books = await listResponse.json();
const firstBookId: number = books[0].id;
```

**After — extracted to `src/data/books.data.ts`:**

```typescript
// src/data/books.data.ts
import { BookstoreApi } from "../api/bookstore.api";
import { APIRequestContext } from "@playwright/test";

export async function getFirstBookId(request: APIRequestContext): Promise<number> {
  const api = new BookstoreApi(request);
  const response = await api.getBooks();
  const books = await response.json();
  return books[0].id;
}
```

**Updated spec:**

```typescript
import { getFirstBookId } from "../../src/data/books.data";

test("GET book by id - returns expected fields", async ({ request }) => {
  const api = new BookstoreApi(request);
  const bookId = await getFirstBookId(request);

  const response = await api.getBook(bookId);
  const book = await response.json();

  expect(response.status()).toBe(200);
  expect(book).toHaveProperty("title");
});
```

---

## Quick Reference

| Skill | Trigger | Output location | Key rule |
|---|---|---|---|
| Create a Page Object | New page to automate | `src/pages/` | No `expect()` inside the class |
| Create a UI Smoke Test | New UI feature | `tests/ui/` | Use PO only — no direct locators in spec |
| Create an API Smoke Test | New API endpoint | `tests/api/` (root) | Assert status only — use `BookstoreApi` |
| Convert Bug to Test | Confirmed application bug | `tests/api/known-bugs/` | `test.fail()` + `BUG-XXX:` prefix |
| Refactor Duplicated Logic | 3+ identical code blocks | `src/data/` or `src/fixtures/` | Never move `expect()` out of specs |

---

*Last updated: March 2026*
