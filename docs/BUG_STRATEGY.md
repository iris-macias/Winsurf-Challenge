# Bug Testing Strategy

This document defines how bug-related testing is organized in this framework. It covers three distinct types of testing — regression, known-bug, and bug-hunting — and explains when to use each, how to tag them, and how to route a discovered bug through the system correctly.

---

## Table of Contents

1. [The Three Testing Layers](#1-the-three-testing-layers)
2. [Folder Structure](#2-folder-structure)
3. [The Bug Pipeline — From Discovery to Documentation](#3-the-bug-pipeline--from-discovery-to-documentation)
4. [Playwright Markers — test.fail() vs test.fixme()](#4-playwright-markers--testfail-vs-testfixme)
5. [Playwright Tagging](#5-playwright-tagging)
6. [The Four Known Bugs — UI vs API Assignment](#6-the-four-known-bugs--ui-vs-api-assignment)
7. [Rules for Keeping the Strategy Clean](#7-rules-for-keeping-the-strategy-clean)

---

## 1. The Three Testing Layers

The bug testing strategy is built on three layers. Each one answers a different question.

---

### Layer 1 — Regression Testing

**Question answered:** Does the application still do what it is supposed to do?

**Purpose:** Verify correct, expected behaviour. These tests represent the "happy path" and the most important functional scenarios. They should pass on every run, in every environment.

**Location:** `tests/api/regression/`, `tests/ui/` (general spec files)

**Characteristics:**
- Tests are expected to pass at all times
- No `test.fail()` or `test.fixme()` — these tests represent working features
- When a regression test fails in CI, it means something broke that used to work
- The first place to look after a deployment or code change

**Example:** `tests/api/regression/books.api.regression.spec.ts` — verifies that `GET /books` returns a non-empty list and that `GET /books/:id` returns a book with the expected fields.

---

### Layer 2 — Known-Bug Testing

**Question answered:** Is this confirmed bug still present?

**Purpose:** Track bugs that have been identified and confirmed but not yet fixed. These tests run on every CI execution and act as a live registry of open bugs. They are expected to fail — that is intentional.

**Location:** `tests/api/known-bugs/`, `tests/ui/known-bugs/` (create if needed)

**Characteristics:**
- Every test uses `test.fail()` — not `test.skip()`
- Test names always start with a bug identifier: `"BUG-XXX: <description>"`
- The assertion inside the test reflects the **correct expected behaviour**, not the buggy actual behaviour
- When the bug is fixed, removing `test.fail()` makes the test pass → it gets moved to regression

**Example:** `tests/api/known-bugs/books.api.known-bugs.spec.ts`

---

### Layer 3 — Bug Hunting

**Question answered:** Are there bugs we haven't found yet?

**Purpose:** Actively probe the application with edge cases, boundary values, and invalid inputs to surface defects before they reach users. These are exploratory tests — not every run is expected to find a bug.

**Location:** `tests/api/bug-hunting/`, `tests/ui/bug-hunting/` (create if needed)

**Characteristics:**
- Tests probe unexpected inputs: empty strings, very large numbers, missing fields, invalid formats
- Tests that reveal a real bug get marked with `test.fixme()` temporarily until the bug is confirmed and moved to `known-bugs/`
- Tests are NOT expected to fail — if one fails, it is a signal to investigate
- These tests are run deliberately (not necessarily on every CI push)

**Example:** `tests/api/bug-hunting/books.api.bug-hunting.spec.ts` — probes `GET /books` with non-existent IDs, invalid ID types, and `POST /books` with missing or empty fields.

---

## 2. Folder Structure

```
tests/
├── ui/
│   ├── *.ui.spec.ts              ← regression / functional UI tests
│   ├── known-bugs/
│   │   └── *.ui.known-bugs.spec.ts
│   └── bug-hunting/
│       └── *.ui.bug-hunting.spec.ts
│
└── api/
    ├── books.api.smoke.spec.ts   ← smoke: is the API reachable?
    ├── regression/
    │   └── books.api.regression.spec.ts
    ├── known-bugs/
    │   └── books.api.known-bugs.spec.ts
    └── bug-hunting/
        └── books.api.bug-hunting.spec.ts
```

**Naming convention:**

```
<resource>.<layer>.<category>.spec.ts
```

| Example | Meaning |
|---|---|
| `books.api.smoke.spec.ts` | API smoke test for the books resource |
| `books.api.regression.spec.ts` | API regression tests for books |
| `books.api.known-bugs.spec.ts` | Known bug tests for the books API |
| `books.api.bug-hunting.spec.ts` | Bug hunting tests for the books API |
| `cart.ui.known-bugs.spec.ts` | Known bug tests for the cart UI |

---

## 3. The Bug Pipeline — From Discovery to Documentation

Every bug follows the same path through the framework. This keeps the test suite organized and prevents bugs from getting lost.

```
DISCOVERY                CONFIRMATION              DOCUMENTATION
─────────────────────────────────────────────────────────────────

Bug found in           Manually reproduced?       test.fail()
bug-hunting test  →    Confirmed in spec?      →  added to
(test.fixme())         Yes → it's a real bug      known-bugs/
                       No  → investigate more
                                                     │
                                                     │ Bug fixed?
                                                     ↓
                                              Remove test.fail()
                                              Move test to
                                              regression/
```

### Step-by-step

**Step 1 — Write a bug-hunting test.** Probe an edge case. If the application behaves unexpectedly, the test will fail.

**Step 2 — Confirm the bug manually.** Reproduce the failure outside of automation (browser or Postman). Check `specs/bookstore-app.md` to confirm the actual behaviour is wrong.

**Step 3 — Mark the bug-hunting test with `test.fixme()`.** This temporarily disables the test while the bug is being processed. Add a comment explaining the expected vs. actual behaviour.

**Step 4 — Create a `test.fail()` entry in the known-bugs file.** Assign it a `BUG-XXX` identifier. The test runs on every CI execution and passes (because it is expected to fail), proving the bug is tracked.

**Step 5 — When the bug is fixed.** Remove `test.fail()`. Move the test body to the appropriate regression spec. The test now passes normally.

---

## 4. Playwright Markers — test.fail() vs test.fixme()

These two markers are often confused. Here is the exact difference:

| Marker | Runs? | Purpose | When to use |
|---|---|---|---|
| `test.fail()` | Yes | The test is expected to fail. If it passes, Playwright reports an error ("unexpectedly passed"). | A confirmed, tracked bug in `known-bugs/` |
| `test.fixme()` | No (skipped) | The test is incomplete or known broken. It will not run until fixed. | A newly discovered bug in `bug-hunting/`, before it is moved to `known-bugs/` |
| `test.skip()` | No (skipped) | The test is deliberately excluded from this run. | Never for bugs — only for environment-specific exclusions |

### test.fail() — example

```typescript
// tests/api/known-bugs/books.api.known-bugs.spec.ts

test.fail("BUG-001: POST /books with missing fields returns 500 instead of 400", async ({ request }) => {
  const api = new BookstoreApi(request);

  const response = await api.createBook({});

  // Expected: 400 Bad Request (input validation)
  // Actual: 500 Internal Server Error (unhandled crash)
  expect(response.status()).toBe(400);
});
```

### test.fixme() — example

```typescript
// tests/api/bug-hunting/books.api.bug-hunting.spec.ts

test.fixme("POST create book with empty string title - returns 400", async ({ request }) => {
  const api = new BookstoreApi(request);

  // APP BUG: Server accepts empty string as a valid title and returns 201.
  // Expected: 400 Bad Request.
  // Actual:   201 Created with empty title persisted.
  const response = await api.createBook({ title: "" });

  expect(response.status()).toBe(400);
});
```

### The rule

> Use `test.fail()` when the bug has a `BUG-XXX` ID and lives in `known-bugs/`.  
> Use `test.fixme()` when the bug was just discovered in `bug-hunting/` and has not been formally registered yet.  
> Never use `test.skip()` for bugs.

---

## 5. Playwright Tagging

Tags allow you to run specific subsets of tests without changing the folder structure. Use tags to filter by purpose, priority, or bug ID.

### Tagging convention

Add tags inside the test title string, prefixed with `@`:

```typescript
test("BUG-002: cart shows wrong stock after purchase @bug @stock @ui", async ({ page }) => {
  // ...
});
```

### Recommended tags

| Tag | When to use |
|---|---|
| `@bug` | Any test in `known-bugs/` |
| `@hunting` | Any test in `bug-hunting/` |
| `@smoke` | Smoke-level coverage only |
| `@regression` | Full regression suite |
| `@ui` | UI-layer test |
| `@api` | API-layer test |
| `@stock` | Bug related to stock/inventory |
| `@validation` | Bug related to field validation |
| `@cart` | Bug related to cart or purchase flow |

### Running filtered subsets

```bash
# Run only known-bug tests
npx playwright test --grep "@bug"

# Run only API bug hunting
npx playwright test --grep "@hunting" --project=api

# Run all validation-related tests
npx playwright test --grep "@validation"

# Run a specific bug by ID
npx playwright test --grep "BUG-002"
```

---

## 6. The Four Known Bugs — UI vs API Assignment

The application README documents four known bugs. This section defines how each should be automated, which layer is the most appropriate, and which test category to use.

---

### Bug 1 — Book stock is not updated after purchase

**Description:** After completing a purchase through the cart, the stock count for the purchased book does not decrease.

**Recommended layer:** UI

**Reason:** This bug lives in the purchase flow — a full user journey that involves adding a book to cart, filling the purchase form, and submitting. The stock state is only visible through the UI (or possibly through a `GET /books/:id` API call after purchase). The end-to-end nature of this bug makes it best suited for a UI test.

**Test category:** `tests/ui/known-bugs/`

**Suggested test name:**
```
BUG-XXX: stock count does not decrease after completing a purchase @bug @stock @ui
```

**Rough test structure:**
1. Call `GET /books/:id` via API to capture the stock value before purchase
2. Add the book to the cart via UI
3. Complete the purchase form
4. Call `GET /books/:id` again and assert the stock decreased by 1

---

### Bug 2 — Only some fields have format validation

**Description:** The purchase form (cart page) accepts invalid input in most fields without returning any validation error. For example, entering letters in a credit card number field or an invalid email format is accepted.

**Recommended layer:** Both UI and API

**Reason:**
- **UI side:** The cart purchase form (`/store/cart/`) does not validate field formats before submitting. This is best tested in `tests/ui/bug-hunting/` by submitting the form with invalid values and observing the response.
- **API side:** The books creation endpoint (`POST /books`) does not validate field formats. This is already partially documented in `tests/api/bug-hunting/books.api.bug-hunting.spec.ts`. Systematic field-by-field testing belongs in the API layer.

**Test categories:**
- `tests/ui/bug-hunting/cart.ui.bug-hunting.spec.ts`
- `tests/api/known-bugs/books.api.known-bugs.spec.ts`

**Suggested API test names:**
```
BUG-XXX: POST /books with empty title accepts and creates the book @bug @validation @api
BUG-XXX: POST /books with missing required fields returns 500 instead of 400 @bug @validation @api
```

---

### Bug 3 — Purchasing multiple copies of the same book shows one item in purchase details

**Description:** When the same book is added to the cart multiple times (increasing its quantity), the purchase confirmation page only shows one item rather than reflecting the correct quantity.

**Recommended layer:** UI

**Reason:** This is a visual display bug in the purchase confirmation flow. It can only be observed through the rendered UI after a purchase is completed. There is no API endpoint that returns purchase details to verify this independently.

**Test category:** `tests/ui/known-bugs/`

**Suggested test name:**
```
BUG-XXX: purchase details show one item when multiple copies of the same book were purchased @bug @cart @ui
```

**Rough test structure:**
1. Navigate to a book detail page
2. Add the same book to cart twice (or set quantity to 2)
3. Complete the purchase
4. Assert that the purchase details show the correct quantity (2), not 1

---

### Bug 4 — REST API does not validate authors/category fields for books

**Description:** `POST /books` and `PUT /books/:id` accept invalid, missing, or malformed values for the `authors` and `category` fields without returning a validation error.

**Recommended layer:** API

**Reason:** This is a pure API validation bug. The invalid inputs can be sent directly through `BookstoreApi` without needing a browser. Testing it at the API level is faster, more reliable, and more systematic.

**Test category:** `tests/api/known-bugs/books.api.known-bugs.spec.ts`

**Suggested test names:**
```
BUG-XXX: POST /books with invalid authors field is accepted instead of returning 400 @bug @validation @api
BUG-XXX: POST /books with missing category field is accepted instead of returning 400 @bug @validation @api
BUG-XXX: PUT /books/:id with null authors field is accepted instead of returning 400 @bug @validation @api
```

---

### Summary table

| Bug | Layer | Category | File |
|---|---|---|---|
| Stock not updated after purchase | UI | `known-bugs` | `tests/ui/known-bugs/cart.ui.known-bugs.spec.ts` |
| Only some fields have format validation (UI) | UI | `bug-hunting` | `tests/ui/bug-hunting/cart.ui.bug-hunting.spec.ts` |
| Only some fields have format validation (API) | API | `known-bugs` | `tests/api/known-bugs/books.api.known-bugs.spec.ts` |
| Multiple copies shows one in purchase details | UI | `known-bugs` | `tests/ui/known-bugs/cart.ui.known-bugs.spec.ts` |
| API does not validate authors/category | API | `known-bugs` | `tests/api/known-bugs/books.api.known-bugs.spec.ts` |

---

## 7. Rules for Keeping the Strategy Clean

These rules prevent the bug testing strategy from becoming a mess as the test suite grows.

**Rule 1 — One bug, one test.**
Each `BUG-XXX` identifier maps to exactly one `test.fail()` test. Do not combine multiple bugs into a single test. If two bugs are related but distinct, they each get their own ID and their own test.

**Rule 2 — Bug-hunting tests should never pile up.**
When a bug-hunting test reveals a real bug, it gets promoted to `known-bugs/` within the same session. If a `test.fixme()` remains in `bug-hunting/` for more than a few days without a corresponding `BUG-XXX` entry, it is a sign the pipeline is not being followed.

**Rule 3 — Regression tests never use test.fail() or test.fixme().**
If a regression test starts failing because of an application bug, do not add `test.fail()` to it. Instead, create a new `BUG-XXX` test in `known-bugs/` that documents the issue, and investigate whether the regression test itself needs to be updated or temporarily removed.

**Rule 4 — Don't duplicate coverage.**
If a bug is already documented in the API layer, do not create a duplicate UI test for the same root cause unless the UI exposes a separate symptom. For example, Bug 4 (API validation) belongs in the API layer — adding a UI test to also assert that the form rejects bad input is acceptable, but only if the UI form is a separate surface with separate behaviour.

**Rule 5 — Known-bug tests are documentation.**
The comment inside a `test.fail()` test is just as important as the assertion. Always include:
- What the **expected** behaviour is
- What the **actual** behaviour is
- What steps reproduce it

This makes the test readable without needing to run it.

---

*Last updated: March 2026*
