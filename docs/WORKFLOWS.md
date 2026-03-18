# Workflows

This document defines the repeatable, step-by-step workflows for using and extending the bookstore automation framework. Follow these workflows every time you perform the corresponding task to keep the framework ordered, scalable, and easy to maintain.

---

## Table of Contents

1. [Creating a New UI Test](#1-creating-a-new-ui-test)
2. [Creating a New API Test](#2-creating-a-new-api-test)
3. [Updating a Page Object](#3-updating-a-page-object)
4. [Debugging a Failing Test](#4-debugging-a-failing-test)
5. [Reproducing a Known Bug](#5-reproducing-a-known-bug)
6. [Adding Challenge Evidence to docs/](#6-adding-challenge-evidence-to-docs)
7. [Setting Up the Local Environment](#7-setting-up-the-local-environment)

---

## 1. Creating a New UI Test

Use this workflow every time you need to automate a new UI scenario.

### When to use this workflow
- You have a new user-facing behaviour to verify (navigation, form interaction, page state, etc.)
- The scenario involves a browser and real page elements

### Steps

**Step 1 — Identify the page(s) involved**

Decide which page(s) the test will interact with. Check `src/pages/` to see if a Page Object already exists for those pages.

```
src/pages/
  home.page.ts          ← already exists
  book-detail.page.ts   ← already exists
  cart.page.ts          ← already exists
```

If a Page Object for the page does not exist, follow [Workflow 3](#3-updating-a-page-object) first to create it.

---

**Step 2 — Identify or create the spec file**

Locate the relevant spec file in `tests/ui/`. If one already covers the same page or feature, add your test there. If not, create a new file using this naming convention:

```
tests/ui/<feature>.ui.spec.ts
```

Examples:
- `tests/ui/book-details.ui.spec.ts`
- `tests/ui/cart.ui.spec.ts`

---

**Step 3 — Write the test**

Structure every UI test using this pattern:

```typescript
import { test, expect } from "@playwright/test";
import { HomePage } from "../../src/pages/home.page";
import { BookDetailPage } from "../../src/pages/book-detail.page";

test.describe("Book Detail Page - UI", () => {
  test("clicking a book on the home page navigates to its detail page", async ({ page }) => {
    // 1. Instantiate Page Objects
    const homePage = new HomePage(page);
    const detailPage = new BookDetailPage(page);

    // 2. Navigate and wait for page to load
    await homePage.goto();
    await homePage.isLoaded();

    // 3. Perform actions using Page Object methods
    const bookTitle = await homePage.clickFirstBook();

    // 4. Wait for the resulting page to load
    await detailPage.isLoaded();

    // 5. Assert the expected outcome
    await expect(page).toHaveURL(/\/store\/books\/\d+/);
    await expect(detailPage.heading).toHaveText(bookTitle);
  });
});
```

Key rules:
- **Never** call `page.locator()` directly inside a spec file — always use Page Object methods and locators
- **Never** put `expect()` assertions inside a Page Object — assertions belong in the spec
- Use `isLoaded()` after every navigation before asserting

---

**Step 4 — Run the test locally**

```bash
npx playwright test --project=ui
```

To run only your new file:

```bash
npx playwright test tests/ui/<your-file>.ui.spec.ts --project=ui
```

---

**Step 5 — Verify it passes**

Open the HTML report to confirm the test status, screenshots, and traces:

```bash
npx playwright show-report
```

---

## 2. Creating a New API Test

Use this workflow every time you need to automate a new API scenario.

### When to use this workflow
- You need to verify an API endpoint's response status, body, or error handling
- You are adding regression coverage, exploring undocumented behaviour, or documenting a bug

### Steps

**Step 1 — Decide which category the test belongs to**

| Category | Folder | Purpose |
|---|---|---|
| Smoke | `tests/api/` (root) | Confirm the API is reachable |
| Regression | `tests/api/regression/` | Verify correct, expected behaviour |
| Known Bug | `tests/api/known-bugs/` | Document a confirmed bug with `test.fail()` |
| Bug Hunting | `tests/api/bug-hunting/` | Exploratory tests to find new bugs |

---

**Step 2 — Identify or create the spec file**

Each category has one spec file per feature area. Use existing files where appropriate, or create a new one:

```
tests/api/regression/books.api.regression.spec.ts   ← already exists
tests/api/known-bugs/books.api.known-bugs.spec.ts   ← already exists
```

Naming convention:

```
tests/api/<category>/<resource>.api.<category>.spec.ts
```

---

**Step 3 — Write the test**

Always use `BookstoreApi` — never call `request.get()` or `request.post()` directly in a spec.

```typescript
import { test, expect } from "@playwright/test";
import { BookstoreApi } from "../../src/api/bookstore.api";

test.describe("Books API - Regression", () => {
  test("GET /books - returns an array of books", async ({ request }) => {
    // 1. Instantiate the API wrapper
    const api = new BookstoreApi(request);

    // 2. Call the relevant method
    const response = await api.getBooks();

    // 3. Parse the response body if needed
    const body = await response.json();

    // 4. Assert the expected outcome
    expect(response.status()).toBe(200);
    expect(Array.isArray(body)).toBeTruthy();
  });
});
```

---

**Step 4 — Run the test locally**

```bash
npx playwright test --project=api
```

To run only your new file:

```bash
npx playwright test tests/api/<subfolder>/<your-file>.spec.ts --project=api
```

---

**Step 5 — Verify it passes**

```bash
npx playwright show-report
```

---

## 3. Updating a Page Object

Use this workflow every time you need to add a new locator or action method to an existing Page Object, or create a new Page Object for a page that doesn't have one yet.

### When to use this workflow
- A test needs to interact with an element that doesn't have a locator yet
- A test needs to perform an action not yet covered by a Page Object method
- You are automating a completely new page

### Steps

**Step 1 — Locate or create the Page Object file**

All Page Objects live in `src/pages/` with the suffix `.page.ts`:

```
src/pages/home.page.ts
src/pages/book-detail.page.ts
src/pages/cart.page.ts
```

To create a new Page Object, add a file:

```
src/pages/<page-name>.page.ts
```

---

**Step 2 — Add new locators in the constructor**

Declare every locator as a `readonly Locator` property. Always define locators in the `constructor`, not inside methods:

```typescript
import { Page, Locator } from "@playwright/test";

export class CheckoutPage {
  readonly page: Page;
  readonly confirmButton: Locator;   // ← add new locators here
  readonly totalPrice: Locator;

  constructor(page: Page) {
    this.page = page;
    this.confirmButton = page.locator('[data-testid="confirm-order"]');
    this.totalPrice = page.locator('[data-testid="total-price"]');
  }
  // ...
}
```

Prefer `data-testid` attributes where available. Use CSS selectors or roles as fallback.

---

**Step 3 — Add new action methods**

Place action methods below the constructor. Methods should describe what a user does, using action verbs:

```typescript
  async confirmOrder(): Promise<void> {
    await this.confirmButton.click();
  }

  async getTotalPrice(): Promise<string> {
    return this.totalPrice.innerText();
  }
```

Rules:
- **Never** put `expect()` inside a Page Object method
- Methods that return a value should declare the return type explicitly
- Keep methods focused — one user action per method

---

**Step 4 — Add or update `goto()` and `isLoaded()` if needed**

Every Page Object that can be navigated to directly should have these two methods:

```typescript
  async goto() {
    await this.page.goto("/checkout");
  }

  async isLoaded() {
    await this.confirmButton.waitFor({ state: "visible" });
  }
```

`isLoaded()` should wait for the most stable, consistently present element on the page.

---

**Step 5 — Update any affected spec files**

If you renamed or removed a method or locator, find all specs that use it and update those references. Run the affected tests to confirm nothing is broken:

```bash
npx playwright test --project=ui
```

---

## 4. Debugging a Failing Test

Use this workflow every time a test fails unexpectedly.

### Steps

**Step 1 — Read the failure message carefully**

Run the failing test in isolation first:

```bash
npx playwright test tests/ui/<file>.spec.ts --project=ui
# or
npx playwright test tests/api/<file>.spec.ts --project=api
```

Read the error output. Note:
- Which assertion failed
- The expected vs. received values
- The line number in the spec

---

**Step 2 — Open the HTML report**

```bash
npx playwright show-report
```

From the report you can:
- View the **screenshot** taken at the moment of failure (UI tests)
- Open the **trace viewer** to replay every step of the test
- Check **network requests** (API tests)

---

**Step 3 — Open the trace viewer**

Trace files are saved automatically on first retry (`trace: "on-first-retry"` in `playwright.config.ts`). In the HTML report, click the test → click the **Trace** tab.

The trace shows:
- Each action and its timing
- DOM state before and after each step
- Console logs and network calls

---

**Step 4 — Identify the root cause**

Ask the following questions in order:

1. Did the page / API change? (new selector, new URL, different response structure)
2. Did the test data change? (a book was deleted, prices changed)
3. Is the environment running? (check `.env`, confirm `UI_BASE_URL` and `API_BASE_URL` are correct)
4. Is this a timing issue? (element not yet visible when the assertion ran)

---

**Step 5 — Fix at the right level**

| Root cause | Where to fix |
|---|---|
| Wrong selector | Page Object locator in `src/pages/` |
| Missing wait | Add `waitFor()` to the Page Object's `isLoaded()` or the relevant method |
| Wrong endpoint or payload | `src/api/bookstore.api.ts` |
| Wrong assertion | The spec file |
| Environment not running | `.env` file or start the application |

---

**Step 6 — Re-run and confirm**

After fixing, run the test again to confirm it passes:

```bash
npx playwright test tests/ui/<file>.spec.ts --project=ui
npx playwright show-report
```

---

**Step 7 — If the failure is a confirmed application bug**

Do not delete or skip the test. Follow [Workflow 5](#5-reproducing-a-known-bug) to convert it into a known-bug test.

---

## 5. Reproducing a Known Bug

Use this workflow when a test exposes a real application bug that has not been fixed yet. The goal is to document the bug as an automated test so it is tracked and cannot be silently overlooked.

### Steps

**Step 1 — Confirm it is a real bug, not a test issue**

Before classifying something as a bug:
- Re-run the test at least once to rule out flakiness
- Verify the application behaviour manually in the browser or via a tool like Postman
- Confirm the behaviour is wrong according to the specification (`specs/bookstore-app.md`)

---

**Step 2 — Assign a bug identifier**

Use the format `BUG-XXX` where `XXX` is a sequential number:

```
BUG-001, BUG-002, BUG-003, ...
```

Check the existing known-bug files to find the next available number.

---

**Step 3 — Add the test to the known-bugs spec**

Open the appropriate known-bugs file:

```
tests/api/known-bugs/books.api.known-bugs.spec.ts
```

Add a new test using `test.fail()`:

```typescript
test.fail("BUG-002: DELETE /books/:id returns 200 instead of 204", async ({ request }) => {
  const api = new BookstoreApi(request);

  const response = await api.deleteBook(1);

  // Expected: 204 No Content
  // Actual: 200 OK — this assertion documents the correct expected behaviour
  expect(response.status()).toBe(204);
});
```

Rules:
- The test name **must** start with the bug identifier: `"BUG-XXX: <short description>"`
- The assertion inside the test should reflect the **correct expected behaviour**, not the buggy one
- **Never** use `test.skip()` for bugs — always use `test.fail()`
- Add a comment explaining the expected vs. actual behaviour

---

**Step 4 — Run the known-bugs suite to confirm it fails as expected**

```bash
npx playwright test tests/api/known-bugs/ --project=api
```

`test.fail()` marks the test as **passed** when it fails, and **failed** when it unexpectedly passes. This is intentional — it means the bug is still present and being tracked.

---

**Step 5 — When the bug is fixed**

Once the development team fixes the bug:

1. Remove `test.fail()` from the test — keep the test itself
2. Move the test to `tests/api/regression/` with the appropriate spec file
3. Re-run to confirm the test now passes normally

---

## 6. Adding Challenge Evidence to docs/

Use this workflow to document test execution results, screenshots, and findings inside the `docs/` folder.

### When to use this workflow
- You completed a challenge or task and need to preserve proof
- You captured screenshots of test results
- You want to share findings or execution logs with the team

### Steps

**Step 1 — Choose the right location**

| Content | Location |
|---|---|
| Test execution screenshots | `docs/screenshots/<feature-name>/` |
| Written findings or reports | `docs/<TOPIC>.md` |
| Bug investigation notes | `docs/CART_TEST_ISSUES.md` or a new `.md` |

---

**Step 2 — Save screenshots to the correct subfolder**

Create a subfolder per feature or challenge:

```
docs/screenshots/cheapest-3-books/
docs/screenshots/cart-flow/
docs/screenshots/api-regression/
```

Use descriptive file names that indicate what is shown:

```
docs/screenshots/cheapest-3-books/test-results-passing.png
docs/screenshots/cheapest-3-books/playwright-report.png
```

---

**Step 3 — Write an evidence document if needed**

For significant findings, create a new `.md` file in `docs/`:

```
docs/TEST_EXECUTION_EVIDENCE.md
```

Include the following sections:

```markdown
# Evidence: <Feature or Challenge Name>

## Date
YYYY-MM-DD

## Tests Run
- Brief description of what was executed

## Results
- Pass / Fail counts
- Any notable findings

## Screenshots
![Description](screenshots/<folder>/<file>.png)
```

---

**Step 4 — Reference screenshots using relative paths**

Inside any `docs/*.md` file, reference images using a path relative to the `docs/` folder:

```markdown
![Test passing](screenshots/cheapest-3-books/test-results-passing.png)
```

---

**Step 5 — Commit the evidence**

Add and commit all new files under `docs/`:

```bash
git add docs/
git commit -m "docs: add evidence for <feature or challenge name>"
```

Use the `docs:` commit prefix to keep the git history clean and searchable.

---

## 7. Setting Up the Local Environment

Use this workflow the first time you work with this framework, or whenever you set it up on a new machine.

### When to use this workflow
- You cloned the repository and have not run any tests yet
- You are setting up the framework on a new computer
- You reinstalled Node.js or cleared your dependencies and need to start fresh

### Steps

**Step 1 — Clone the repository**

```bash
git clone <repository-url>
```

Navigate into the framework folder (not the root of the monorepo):

```bash
cd automation-test-app/bookstore-automation-framework-macias
```

---

**Step 2 — Install Node.js dependencies**

```bash
npm install
```

This installs Playwright, TypeScript, Allure, dotenv, and all other required packages.

---

**Step 3 — Install Playwright browsers**

```bash
npx playwright install
```

This downloads the browser binaries (Chromium and others) that Playwright needs to run UI tests. You only need to do this once per machine.

---

**Step 4 — Create your `.env` file**

Copy the example file to create your local environment configuration:

```bash
copy .env.example .env
```

Open `.env` and verify the values match your local setup:

```env
UI_BASE_URL=http://127.0.0.1:5000
API_BASE_URL=http://127.0.0.1:5000/api
ADMIN_USER=admin
ADMIN_PASSWORD=password
```

> Never commit the `.env` file — it is listed in `.gitignore`. Only `.env.example` is committed.

---

**Step 5 — Start the Flask Bookstore application**

The tests require the application to be running locally. In a separate terminal, navigate to the application folder and start it:

```bash
cd ../automation-test-app
python app.py
```

Confirm the app is running by opening `http://127.0.0.1:5000` in your browser. You should see the bookstore home page.

---

**Step 6 — Seed the database**

The application needs test data before UI tests can run. Execute the seed script:

```bash
npx playwright test tests/ui/seed.spec.ts --project=ui
```

This populates the database with the 50 books the UI tests depend on.

---

**Step 7 — Run the smoke tests to verify the setup**

Run both smoke tests to confirm the environment is healthy:

```bash
npm run test:smoke
```

Expected output:
```
2 passed
```

If both smoke tests pass, the framework is correctly set up and ready to use.

---

**Step 8 — Open the HTML report (optional)**

```bash
npm run report
```

This opens the Playwright HTML report in your browser where you can see test results, screenshots, and traces.

---

### Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| API test returns `401 Unauthorized` | `ADMIN_USER` or `ADMIN_PASSWORD` is wrong in `.env` | Verify credentials match the running app |
| API test returns `404 Not Found` | `API_BASE_URL` has wrong path | Confirm value is `http://127.0.0.1:5000/api` (no trailing slash needed — config adds it) |
| UI test fails immediately | Flask app is not running | Start `python app.py` first |
| UI test finds no books | Database is not seeded | Run `npx playwright test tests/ui/seed.spec.ts --project=ui` |
| `Cannot find module` TypeScript error | Dependencies not installed | Run `npm install` again |

---

*Last updated: March 2026*
