---
description: Convert a confirmed application bug into a tracked known-bug test
---

1. Confirm it is a real application bug (not a test issue):
   - Reproduce manually in the browser or via Postman
   - Verify the behaviour contradicts `specs/bookstore-app.md`

2. Assign the next available `BUG-XXX` identifier by checking existing tests in `tests/api/known-bugs/` and `tests/ui/known-bugs/`.

3. Open the appropriate known-bugs spec file:
   - API bug → `tests/api/known-bugs/books.api.known-bugs.spec.ts`
   - UI bug → `tests/ui/known-bugs/` (create if needed)

4. Add a `test.fail()` test using this pattern:
   ```typescript
   test.fail("BUG-XXX: <short description of the incorrect behaviour>", async ({ request }) => {
     const api = new BookstoreApi(request);
     // ... reproduction steps ...
     // Expected: <correct behaviour>
     // Actual: <buggy behaviour>
     expect(response.status()).toBe(<correct expected value>);
   });
   ```
   Rules:
   - Name MUST start with `"BUG-XXX: "`
   - Use `test.fail()`, never `test.skip()`
   - The assertion reflects the CORRECT expected behaviour, not the bug
   - Add a comment explaining expected vs. actual

5. Run the known-bugs suite to confirm the test is tracked correctly (it should pass because `test.fail()` expects failure):
   ```
   npx playwright test tests/api/known-bugs/ --project=api
   ```

6. If the bug was first discovered in `bug-hunting/` with `test.fixme()`, remove that placeholder once the `BUG-XXX` test is created.

7. When the bug is fixed: remove `test.fail()` from the test and move it to `tests/api/regression/`.
