---
description: Debug a failing Playwright test in the bookstore framework
---

1. Run the failing test in isolation to get a clean error message:
   ```
   npx playwright test <path/to/file.spec.ts> --project=<ui|api>
   ```

2. Read the error output carefully. Note: which assertion failed, the expected vs. received values, and the line number.

3. Open the HTML report and check the attached screenshot and trace:
   ```
   npx playwright show-report
   ```

4. Open the Trace Viewer from the report (click the test → Trace tab) to replay every step.

5. If the UI is involved, re-run in headed mode to watch the browser:
   ```
   npx playwright test <file> --project=ui --headed
   ```

6. Identify the root cause using this decision table:
   - Wrong selector → fix the locator in the Page Object (`src/pages/`)
   - Missing wait → add `waitFor()` to `isLoaded()` or the relevant PO method
   - Wrong endpoint or payload → fix in `src/api/bookstore.api.ts`
   - Wrong assertion → fix in the spec file
   - Environment not running → verify `.env` values and start the Flask app
   - URL resolution issue → verify `API_BASE_URL` has no leading slash in endpoint paths

7. Fix at the correct layer, re-run, and confirm the test passes.

8. If the failure is a confirmed application bug (not a test issue), follow the `document-known-bug` workflow instead of fixing the test.
