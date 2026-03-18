---
description: Create a new UI test for the bookstore framework
---

1. Identify the page(s) involved and check if a Page Object exists in `src/pages/`. If not, create one first using the Page Object pattern (see `src/pages/cart.page.ts` as reference).

2. Identify or create the spec file in `tests/ui/`. Use naming convention: `<feature>.ui.spec.ts`.

3. Write the test following this structure:
   - Import `test` and `expect` from `@playwright/test`
   - Import only the Page Object classes needed
   - Use `test.describe("Entity - UI", ...)` block
   - Name the test as a sentence describing expected behaviour, ending with the appropriate tag (e.g. `@regression`)
   - Inside the test: instantiate Page Objects, call `goto()`, call `isLoaded()`, perform actions via PO methods, then assert
   - Never call `page.locator()` directly in the spec — use Page Object locators and methods only
   - Never put `expect()` inside a Page Object

4. Run the test to confirm it passes:
   ```
   npx playwright test tests/ui/<file>.ui.spec.ts --project=ui
   ```

5. Open the HTML report to review screenshots and traces:
   ```
   npx playwright show-report
   ```
