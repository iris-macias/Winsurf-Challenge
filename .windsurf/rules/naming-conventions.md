---
description: Naming conventions for files, classes, methods, tests, and tags
alwaysApply: true
---

## File Naming

| Type | Pattern | Example |
|---|---|---|
| Page Object | `kebab-case.page.ts` | `book-detail.page.ts` |
| API client | `kebab-case.api.ts` | `bookstore.api.ts` |
| UI spec | `kebab-case.ui.spec.ts` | `cart.ui.spec.ts` |
| API spec | `kebab-case.api.[type].spec.ts` | `books.api.smoke.spec.ts` |
| Fixture | `kebab-case.fixture.ts` | `auth.fixture.ts` |
| Test data | `kebab-case.data.ts` | `books.data.ts` |

---

## Classes, Properties and Methods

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

## Test Naming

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

## Test Tagging Conventions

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
