---
description: Create a new API test for the bookstore framework
---

1. Decide which category the test belongs to:
   - Smoke → `tests/api/` (root) — API is reachable
   - Regression → `tests/api/regression/` — expected correct behaviour
   - Known Bug → `tests/api/known-bugs/` — confirmed bug with `test.fail()`
   - Bug Hunting → `tests/api/bug-hunting/` — edge case exploration

2. Identify or create the spec file. Use naming convention: `<resource>.api.<category>.spec.ts`.

3. Write the test following this structure:
   - Import `test` and `expect` from `@playwright/test`
   - Import `BookstoreApi` from `../../src/api/bookstore.api`
   - Use `test.describe("Resource - Category", ...)` block
   - Name the test as a sentence describing the expected behaviour, ending with the appropriate tag (e.g. `@regression`, `@smoke`, `@bug-hunting`)
   - Inside the test: instantiate `new BookstoreApi(request)`, call the relevant method, assert on `response.status()` and optionally `response.json()`
   - Never call `request.get()` or `request.post()` directly — always use `BookstoreApi`

4. Run the test to confirm it behaves as expected:
   ```
   npx playwright test tests/api/<path>/<file>.spec.ts --project=api
   ```

5. Open the HTML report:
   ```
   npx playwright show-report
   ```
